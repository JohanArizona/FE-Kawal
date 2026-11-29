/** Filter linimasa Beranda Warga (query `filter` di GET /me/feed dan di URL `/?filter=`). */
export type FilterLinimasa = "newest" | "near_10000" | "newly_responded" | "new_petitions";

export const FILTER_LINIMASA: { value: FilterLinimasa; label: string }[] = [
  { value: "newest", label: "Terbaru" },
  { value: "near_10000", label: "Hampir 10.000" },
  { value: "newly_responded", label: "Baru ditanggapi" },
  { value: "new_petitions", label: "Petisi baru" },
];
