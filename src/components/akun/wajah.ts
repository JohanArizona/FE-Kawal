"use client";

/**
 * Pengenalan wajah di peramban dengan @vladmandic/face-api (fork face-api.js yang masih dirawat).
 * Library dan model dimuat dinamis hanya di layar KTP-el dan swafoto, jadi halaman lain tidak terbebani.
 * Model disimpan di public/models/wajah (disalin dari node_modules/@vladmandic/face-api/model).
 * Foto dan video tidak pernah dikirim. Yang dikirim ke server hanya deskriptor 128 angka.
 */

type FaceApi = typeof import("@vladmandic/face-api");

const URL_MODEL = "/models/wajah";
let muat: Promise<FaceApi> | null = null;

export function muatFaceApi(): Promise<FaceApi> {
  muat ??= (async () => {
    const faceapi = await import("@vladmandic/face-api");
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(URL_MODEL),
      faceapi.nets.faceLandmark68Net.loadFromUri(URL_MODEL),
      faceapi.nets.faceRecognitionNet.loadFromUri(URL_MODEL),
    ]);
    return faceapi;
  })().catch((e) => {
    muat = null; // izinkan coba lagi bila jaringan sempat putus
    throw e;
  });
  return muat;
}

export const opsiDeteksi = (faceapi: FaceApi, inputSize = 416) =>
  new faceapi.TinyFaceDetectorOptions({ inputSize, scoreThreshold: 0.5 });

/** Deskriptor 128 angka dari satu wajah di gambar, atau null bila tidak ada wajah. */
export async function deskriptorDari(input: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement) {
  const faceapi = await muatFaceApi();
  const hasil = await faceapi
    .detectSingleFace(input, opsiDeteksi(faceapi, 512))
    .withFaceLandmarks()
    .withFaceDescriptor();
  return hasil ? Array.from(hasil.descriptor) : null;
}

/** Potong bagian gambar (dalam pecahan 0..1) lalu perbesar sampai sisi terpanjang `sisi` piksel. */
function potong(img: HTMLImageElement, x: number, y: number, l: number, t: number, sisi = 1024) {
  const sw = img.naturalWidth * l;
  const sh = img.naturalHeight * t;
  const skala = sisi / Math.max(sw, sh);
  const kanvas = document.createElement("canvas");
  kanvas.width = Math.round(sw * skala);
  kanvas.height = Math.round(sh * skala);
  const ctx = kanvas.getContext("2d");
  if (ctx) {
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      img,
      img.naturalWidth * x,
      img.naturalHeight * y,
      sw,
      sh,
      0,
      0,
      kanvas.width,
      kanvas.height,
    );
  }
  return kanvas;
}

/**
 * Deskriptor wajah dari foto KTP-el. Di foto ponsel, pas foto KTP-el hanya sebagian kecil gambar
 * sehingga sering tidak terdeteksi bila seluruh foto diperkecil untuk detektor. Dicoba bertahap:
 * foto penuh (resolusi detektor lebih tinggi, ambang lebih longgar), lalu potongan area tempat
 * pas foto biasa berada (kanan dan tengah) yang diperbesar.
 */
export async function deskriptorKtp(img: HTMLImageElement) {
  const faceapi = await muatFaceApi();
  const percobaan: [HTMLImageElement | HTMLCanvasElement, number, number][] = [
    [img, 512, 0.5],
    [img, 608, 0.35],
    [potong(img, 0.5, 0, 0.5, 1), 416, 0.35],
    [potong(img, 0.15, 0.15, 0.7, 0.7), 512, 0.35],
    [potong(img, 0.55, 0.2, 0.35, 0.6), 320, 0.3],
  ];
  // Cadangan terakhir untuk kartu yang difoto dari jauh: pindai area tengah dalam 3x3 potongan
  // yang saling tumpang tindih, masing-masing diperbesar.
  for (let y = 0; y < 3; y++)
    for (let x = 0; x < 3; x++)
      percobaan.push([potong(img, 0.15 + x * 0.2, 0.15 + y * 0.2, 0.3, 0.3, 768), 416, 0.3]);
  for (const [input, inputSize, scoreThreshold] of percobaan) {
    const hasil = await faceapi
      .detectSingleFace(input, new faceapi.TinyFaceDetectorOptions({ inputSize, scoreThreshold }))
      .withFaceLandmarks()
      .withFaceDescriptor();
    if (hasil) return Array.from(hasil.descriptor);
  }
  return null;
}

type Titik = { x: number; y: number };
const jarak = (a: Titik, b: Titik) => Math.hypot(a.x - b.x, a.y - b.y);

/** Eye Aspect Ratio rata-rata kedua mata (titik 36-41 dan 42-47). Turun tajam saat berkedip. */
export function rasioMata(p: Titik[]) {
  const ear = (i: number) =>
    (jarak(p[i + 1], p[i + 5]) + jarak(p[i + 2], p[i + 4])) / (2 * jarak(p[i], p[i + 3]));
  return (ear(36) + ear(42)) / 2;
}

/**
 * Arah kepala kiri-kanan: posisi ujung hidung (titik 30) terhadap tengah rahang (0 dan 16),
 * dibagi lebar rahang. Sekitar 0 saat menghadap lurus, positif atau negatif saat menoleh.
 */
export function arahKepala(p: Titik[]) {
  const kiri = p[0];
  const kanan = p[16];
  const lebar = kanan.x - kiri.x || 1;
  return (p[30].x - (kiri.x + kanan.x) / 2) / lebar;
}

/** Keadaan tantangan liveness: 0 berkedip, 1 menoleh ke satu sisi, 2 menoleh ke sisi sebaliknya, 3 selesai. */
export type KeadaanLiveness = {
  tahap: number;
  /** Rasio mata terbuka tertinggi belakangan ini (menurun pelan supaya mengikuti jarak wajah). */
  mataMaks: number;
  mataTertutup: boolean;
  arahPertama: number;
  /** Arah kepala saat menghadap kamera (dirata-rata di tahap berkedip), acuan untuk menoleh. */
  arahDasar: number | null;
};

export const awalLiveness = (): KeadaanLiveness => ({
  tahap: 0,
  mataMaks: 0,
  mataTertutup: false,
  arahPertama: 0,
  arahDasar: null,
});

/** Ambang tantangan, dipisah supaya mudah disetel. */
export const AMBANG_LIVENESS = { tutup: 0.75, buka: 0.85, toleh: 0.12 };

/**
 * Majukan tantangan liveness dengan satu bingkai video.
 * Berkedip: rasio mata turun di bawah 75% dari puncaknya lalu naik lagi di atas 85%.
 * Menoleh: arah kepala bergeser lebih dari 0,12 dari posisi saat menghadap kamera ke satu sisi,
 * lalu ke sisi sebaliknya. Diukur relatif supaya kamera yang terpasang agak menyamping tidak
 * membuat getaran kecil terhitung sebagai menoleh.
 */
export function majukanLiveness(k: KeadaanLiveness, mata: number, arah: number): KeadaanLiveness {
  const n = { ...k };
  const toleh = arah - (n.arahDasar ?? 0);
  if (n.tahap === 0) {
    n.arahDasar = n.arahDasar === null ? arah : n.arahDasar * 0.9 + arah * 0.1;
    n.mataMaks = Math.max(n.mataMaks * 0.995, mata);
    if (mata < n.mataMaks * AMBANG_LIVENESS.tutup) n.mataTertutup = true;
    else if (n.mataTertutup && mata > n.mataMaks * AMBANG_LIVENESS.buka) {
      n.tahap = 1;
      n.mataTertutup = false;
    }
  } else if (n.tahap === 1) {
    if (Math.abs(toleh) > AMBANG_LIVENESS.toleh) {
      n.arahPertama = Math.sign(toleh);
      n.tahap = 2;
    }
  } else if (n.tahap === 2 && toleh * n.arahPertama < -AMBANG_LIVENESS.toleh) {
    n.tahap = 3;
  }
  return n;
}
