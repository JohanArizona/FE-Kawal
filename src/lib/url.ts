/**
 * Bangun href dengan query yang diperbarui. Nilai kosong/null/undefined menghapus kunci.
 * Mengubah filter selalu mengembalikan ke halaman 1 kecuali `page` ikut diubah.
 *
 *   ubahQuery("/petisi", { q: "halte", page: "3" }, { status: "aktif" }) // "/petisi?q=halte&status=aktif"
 */
export function ubahQuery(
  dasar: string,
  sekarang: Record<string, string | undefined>,
  ubah: Record<string, string | null | undefined>,
) {
  const p = new URLSearchParams();
  const gabung = { ...sekarang, ...ubah };
  if (!("page" in ubah)) delete gabung.page;
  for (const [k, v] of Object.entries(gabung)) if (v) p.set(k, v);
  const s = p.toString();
  return s ? `${dasar}?${s}` : dasar;
}

/** Ambil satu nilai string dari searchParams Next (bisa string[] atau undefined). */
export function satu(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}
