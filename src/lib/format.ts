/** Semua waktu dari API berformat RFC 3339 UTC. Tampilkan dalam WIB. */
const ZONA = "Asia/Jakarta";

/** 9874 -> "9.874" */
export function formatAngka(n: number) {
  return new Intl.NumberFormat("id-ID").format(n);
}

/** "2026-08-12T03:00:00Z" -> "12 Agu 2026" */
export function formatTanggal(iso: string | null | undefined) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: ZONA,
  }).format(new Date(iso));
}

/** "2026-08-12T03:00:00Z" -> "12 Agu 2026, 10.00 WIB" */
export function formatTanggalJam(iso: string | null | undefined) {
  if (!iso) return "";
  const s = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: ZONA,
  }).format(new Date(iso));
  return `${s} WIB`;
}

/** Sisa hari sampai tanggal tutup, tidak pernah negatif. */
export function sisaHari(iso: string | null | undefined, sekarang = new Date()) {
  if (!iso) return null;
  const ms = new Date(iso).getTime() - sekarang.getTime();
  return Math.max(0, Math.ceil(ms / 86_400_000));
}

/** Target dukungan berikutnya: 10.000 lalu 100.000. */
export function targetDukungan(jumlah: number) {
  return jumlah < 10_000 ? 10_000 : 100_000;
}
