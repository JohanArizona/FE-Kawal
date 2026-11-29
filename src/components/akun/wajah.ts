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
