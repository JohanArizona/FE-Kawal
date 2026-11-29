import Link from "next/link";
import { cache, Suspense } from "react";
import { Bell, Inbox, Users } from "lucide-react";
import type { components } from "@/lib/api/schema";
import type { Profil } from "@/lib/auth";
import { ApiError, unwrap } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { formatAngka } from "@/lib/format";
import { Button, GalatMuat, Progress, Skeleton, StatusTag } from "@/components/ui";
import { ambilBeranda } from "../data";
import { BannerBeranda, type SlideBanner } from "./BannerBeranda";
import { KerangkaKiriman } from "./KirimanLinimasa";
import { KolomKiri } from "./KolomKiri";
import type { FilterLinimasa } from "./filter";
import { ChipLinimasa, Linimasa } from "./Linimasa";
import { TulisPetisi } from "./TulisPetisi";

type PetisiSaya = components["schemas"]["PetisiSayaDto"];

/** Jumlah pendukung awal yang dibutuhkan draf sebelum diperiksa Admin, dan masa berlaku draf. */
const PENDUKUNG_AWAL = 5;
const MASA_DRAF_HARI = 30;

/**
 * SCR-W00 Beranda Warga. Web tiga kolom (menu, linimasa, ringkasan), seluler satu kolom
 * dengan ringkasan tiga angka dan pengingat draf di atas linimasa.
 */
export function BerandaWarga({ profil, filter }: { profil: Profil; filter: FilterLinimasa }) {
  return (
    <div className="bg-subtle">
      <div className="kontainer pt-4 lg:pt-6">
        <Suspense fallback={<Skeleton className="h-[200px] w-full rounded-lg sm:h-[260px] lg:h-[340px]" />}>
          <Banner />
        </Suspense>
      </div>
      <div className="kontainer grid gap-6 pt-5 pb-16 lg:grid-cols-[232px_minmax(0,600px)_320px] lg:justify-between lg:pt-7">
        <div className="hidden lg:block">
          <KolomKiri profil={profil} />
        </div>

        <section className="flex min-w-0 flex-col gap-4" aria-label="Linimasa">
          <TulisPetisi nama={profil.nama} />
          <Suspense fallback={<Skeleton className="h-[82px] w-full rounded-lg lg:hidden" />}>
            <RingkasanSeluler profil={profil} />
          </Suspense>
          <ChipLinimasa aktif={filter} />
          <p className="hidden text-body-s text-fg-tertiary sm:block">
            Diurutkan berdasarkan waktu terbaru. Kawal tidak memakai algoritma yang menaikkan petisi tertentu.
          </p>
          <Suspense fallback={null}>
            <DrafSeluler />
          </Suspense>
          <Suspense
            key={filter}
            fallback={
              <div className="flex flex-col gap-4">
                <KerangkaKiriman />
                <KerangkaKiriman />
              </div>
            }
          >
            <DaftarLinimasa filter={filter} />
          </Suspense>
        </section>

        <div className="hidden lg:block">
          <div className="sticky top-24 flex flex-col gap-4">
            <Suspense fallback={<Skeleton className="h-[246px] w-full rounded-lg" />}>
              <Ringkasan profil={profil} />
            </Suspense>
            <Suspense fallback={null}>
              <LanjutkanDraf />
            </Suspense>
            <Suspense fallback={<Skeleton className="h-[233px] w-full rounded-lg" />}>
              <SedangRamai />
            </Suspense>
            <TautanKecil />
          </div>
        </div>
      </div>
    </div>
  );
}

async function DaftarLinimasa({ filter }: { filter: FilterLinimasa }) {
  let res;
  try {
    const api = await apiServer();
    res = unwrap(await api.GET("/api/v1/me/feed", { params: { query: { filter, limit: 10 } } }));
  } catch (e) {
    return <GalatMuat idPermintaan={e instanceof ApiError ? e.idPermintaan : null} />;
  }
  return (
    <Linimasa key={filter} filter={filter} awal={res.data} kursorAwal={res.meta.kursor_berikut ?? null} />
  );
}

/** Tiga slide dari petisi yang sedang dikawal: label sesuai keadaan petisi. */
async function Banner() {
  let daftar;
  try {
    daftar = (await ambilBeranda()).sedang_dikawal;
  } catch {
    return null;
  }
  const slide: SlideBanner[] = daftar.slice(0, 3).map((p) => ({
    label:
      p.status === "menunggu_tanggapan"
        ? "Hampir dijawab"
        : p.status === "ditanggapi"
          ? "Baru dijawab"
          : p.jumlah_dukungan >= 7000 && p.jumlah_dukungan < 10_000
            ? "Hampir 10.000"
            : "Sedang dikawal",
    judul: p.judul,
    keterangan: `${formatAngka(p.jumlah_dukungan)} dukungan · ${p.instansi.nama}`,
    href: `/petisi/${p.nomor}`,
    gambar: p.gambar_utama ?? "/gambar/hero-istana.jpg",
  }));
  return <BannerBeranda slide={slide} />;
}

/** Data ringkasan: petisi saya, dukungan, notifikasi. Dipakai web dan seluler. */
const ambilRingkasan = cache(async () => {
  const api = await apiServer();
  const [saya, dukung] = await Promise.all([
    api.GET("/api/v1/me/petitions", { params: { query: { limit: 50 } } }).then(unwrap),
    api.GET("/api/v1/me/supports", { params: { query: { limit: 50 } } }).then(unwrap),
  ]);
  const hitung = (s: string) => saya.data.filter((p) => p.status === s).length;
  return {
    saya: saya.data,
    jumlahSaya: saya.data.length,
    ketSaya: [hitung("aktif") && `${hitung("aktif")} aktif`, hitung("draf") && `${hitung("draf")} draf`]
      .filter(Boolean)
      .join(" · "),
    jumlahDukung: dukung.data.length,
    ketDukung: `${dukung.data.filter((d) => d.petisi.status === "ditanggapi").length} sudah ditanggapi`,
  };
});

async function Ringkasan({ profil }: { profil: Profil }) {
  let r;
  try {
    r = await ambilRingkasan();
  } catch {
    return null;
  }
  const baris = [
    { href: "/saya/petisi", ikon: <Inbox />, label: "Petisi saya", ket: r.ketSaya, angka: r.jumlahSaya },
    {
      href: "/saya/dukungan",
      ikon: <Users />,
      label: "Petisi yang saya dukung",
      ket: r.ketDukung,
      angka: r.jumlahDukung,
    },
    {
      href: "/saya/notifikasi",
      ikon: <Bell />,
      label: "Notifikasi baru",
      ket: profil.notifikasi_belum_dibaca ? "belum dibaca" : "semua sudah dibaca",
      angka: profil.notifikasi_belum_dibaca,
    },
  ];
  return (
    <section
      className="rounded-lg border border-line bg-white px-5 pt-4 pb-3"
      aria-labelledby="judul-ringkasan"
    >
      <h2 id="judul-ringkasan" className="text-h4">
        Ringkasan Anda
      </h2>
      <ul className="mt-1">
        {baris.map((b) => (
          <li key={b.href}>
            <Link
              href={b.href}
              className="-mx-2 flex items-center gap-3 rounded-md px-2 py-2.5 hover:bg-subtle [&_svg]:size-[18px] [&_svg]:shrink-0 [&_svg]:stroke-[1.75]"
            >
              {b.ikon}
              <span className="min-w-0 flex-1">
                <span className="block text-label-s text-fg">{b.label}</span>
                {b.ket && <span className="block text-body-s text-fg-tertiary">{b.ket}</span>}
              </span>
              <span className="text-h3">{formatAngka(b.angka)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

async function RingkasanSeluler({ profil }: { profil: Profil }) {
  let r;
  try {
    r = await ambilRingkasan();
  } catch {
    return null;
  }
  const kotak = [
    { href: "/saya/petisi", angka: r.jumlahSaya, label: "Petisi saya" },
    { href: "/saya/dukungan", angka: r.jumlahDukung, label: "Didukung" },
    { href: "/saya/notifikasi", angka: profil.notifikasi_belum_dibaca, label: "Notifikasi" },
  ];
  return (
    <div className="grid grid-cols-3 gap-2 lg:hidden">
      {kotak.map((k) => (
        <Link
          key={k.href}
          href={k.href}
          className="flex flex-col gap-1 rounded-md border border-line bg-white p-3"
        >
          <span className="text-h3">{formatAngka(k.angka)}</span>
          <span className="text-body-s text-fg-secondary">{k.label}</span>
        </Link>
      ))}
    </div>
  );
}

/** Draf terbaru yang masih mengumpulkan pendukung awal. */
async function ambilDraf(): Promise<PetisiSaya | null> {
  try {
    return (await ambilRingkasan()).saya.find((p) => p.status === "draf") ?? null;
  } catch {
    return null;
  }
}

function sisaDraf(p: PetisiSaya) {
  const lewat = Math.floor((Date.now() - new Date(p.dibuat_pada).getTime()) / 86_400_000);
  return Math.max(0, MASA_DRAF_HARI - lewat);
}

async function LanjutkanDraf() {
  const p = await ambilDraf();
  if (!p) return null;
  return (
    <section className="rounded-lg border border-line bg-white p-5" aria-labelledby="judul-draf">
      <h2 id="judul-draf" className="text-h4">
        Lanjutkan petisi Anda
      </h2>
      <IsiDraf p={p} />
    </section>
  );
}

async function DrafSeluler() {
  const p = await ambilDraf();
  if (!p) return null;
  return (
    <section
      className="rounded-lg border border-line bg-white p-4 lg:hidden"
      aria-label="Lanjutkan petisi Anda"
    >
      <IsiDraf p={p} seluler />
    </section>
  );
}

function IsiDraf({ p, seluler }: { p: PetisiSaya; seluler?: boolean }) {
  return (
    <div className="flex flex-col gap-2.5 pt-3 first:pt-0">
      <p className="flex items-center gap-2.5">
        <StatusTag status="draf" />
        <span className="text-label-s text-fg-tertiary">
          {seluler ? "Lanjutkan petisi Anda · " : ""}Sisa {sisaDraf(p)} hari
        </span>
      </p>
      <p className="text-label-m text-fg">{p.judul}</p>
      <p className="text-body-s text-fg-tertiary">
        {p.jumlah_pendukung_awal} dari {PENDUKUNG_AWAL} pendukung awal terkumpul
      </p>
      <Progress
        value={p.jumlah_pendukung_awal}
        max={PENDUKUNG_AWAL}
        className="h-1.5"
        label={`${p.jumlah_pendukung_awal} dari ${PENDUKUNG_AWAL} pendukung awal`}
      />
      <Button href={`/saya/petisi/${p.id}/pendukung-awal`} block className="mt-1">
        Bagikan tautan
      </Button>
    </div>
  );
}

/** Petisi aktif dengan dukungan terbanyak (blok "Sedang ramai"). */
async function SedangRamai() {
  let daftar;
  try {
    const api = await apiServer();
    daftar = unwrap(
      await api.GET("/api/v1/petitions", {
        params: { query: { status: "aktif", sort: "most_supported", per_page: 3 } },
      }),
    ).data;
  } catch {
    return null;
  }
  if (daftar.length === 0) return null;
  return (
    <section className="rounded-lg border border-line bg-white p-5" aria-labelledby="judul-ramai">
      <h2 id="judul-ramai" className="text-h4">
        Sedang ramai
      </h2>
      <ul className="mt-3 flex flex-col gap-3">
        {daftar.map((p) => (
          <li key={p.nomor}>
            <Link href={`/petisi/${p.nomor}`} className="group block">
              <span className="block text-label-s leading-snug text-fg group-hover:underline">{p.judul}</span>
              <span className="mt-0.5 block text-body-s text-fg-tertiary">
                {p.instansi.nama} · {formatAngka(p.jumlah_dukungan)} dukungan
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function TautanKecil() {
  const tautan = [
    ["/info/cara-kerja", "Cara kerja"],
    ["/info/aturan", "Aturan petisi"],
    ["/info/rapor-instansi", "Rapor instansi"],
    ["/info/tentang", "Tentang kami"],
    ["/info/bantuan", "Pusat bantuan"],
    ["/info/syarat", "Syarat & ketentuan"],
    ["/info/privasi", "Kebijakan privasi"],
    ["/info/aksesibilitas", "Aksesibilitas"],
  ];
  return (
    <footer className="px-1 text-body-s text-fg-tertiary">
      <p>
        {tautan.map(([href, label], i) => (
          <span key={href}>
            {i > 0 && " · "}
            <Link href={href} className="hover:text-fg hover:underline">
              {label}
            </Link>
          </span>
        ))}
      </p>
      <p className="mt-2">© 2026 Kawal. Hak cipta dilindungi.</p>
    </footer>
  );
}
