/**
 * UUID petisi untuk endpoint aksi (POST /petitions/{id}/supports dan /assistant).
 * DetailPetisiDto dan RingkasanPetisiDto belum memuat `id` di kontrak; begitu backend menambahkannya,
 * nilai itu otomatis dipakai. Selama belum ada, `undefined` dikembalikan dan pemanggil memakai cadangannya.
 */
export function idPetisi(p: object): string | undefined {
  const id = (p as { id?: unknown }).id;
  return typeof id === "string" && id.length > 0 ? id : undefined;
}
