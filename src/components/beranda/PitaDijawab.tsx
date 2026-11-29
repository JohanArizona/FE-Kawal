import Link from "next/link";
import { unwrap } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";

/**
 * Pita berjalan "Baru dijawab" di bawah hero (Ticker di Figma): latar navy,
 * label merah, lalu daftar "{Instansi} menanggapi “{judul}”" dari GET /api/v1/petitions/responded.
 * Bila gagal dimuat atau kosong, pita tidak ditampilkan (bukan konten utama).
 */
export async function PitaDijawab() {
  let daftar;
  try {
    const api = await apiServer();
    daftar = unwrap(
      await api.GET("/api/v1/petitions/responded", { params: { query: { per_page: 6 } } }),
    ).data;
  } catch {
    return null;
  }
  if (daftar.length === 0) return null;

  const butir = daftar.map((p) => (
    <Link key={p.id} href={`/petisi/${p.nomor}`} className="shrink-0 text-body-s text-white hover:underline">
      {p.instansi.nama} menanggapi “{p.judul}”
    </Link>
  ));

  return (
    <section
      aria-label="Petisi baru dijawab"
      className="flex h-[52px] items-center overflow-hidden bg-inverse lg:h-[60px]"
    >
      <span className="relative z-10 ml-6 inline-flex h-[26px] shrink-0 items-center rounded-full bg-brand px-3 text-label-s text-white lg:ml-12">
        Baru dijawab
      </span>
      <div className="relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_40px,black_calc(100%-40px),transparent)]">
        <div className="flex w-max animasi-pita gap-10 pl-10">
          {butir}
          {/* Salinan kedua supaya putaran mulus; disembunyikan dari pembaca layar. */}
          <div aria-hidden className="flex gap-10" inert>
            {butir}
          </div>
        </div>
      </div>
    </section>
  );
}
