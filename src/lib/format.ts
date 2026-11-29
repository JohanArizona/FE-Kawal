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

/** "2026-11-29T01:00:00Z" -> "1 jam lalu", "Kemarin", "3 hari lalu", lalu tanggal biasa setelah seminggu. */
export function waktuRelatif(iso: string | null | undefined, sekarang = new Date()) {
  if (!iso) return "";
  const detik = Math.max(0, (sekarang.getTime() - new Date(iso).getTime()) / 1000);
  if (detik < 60) return "Baru saja";
  const menit = Math.floor(detik / 60);
  if (menit < 60) return `${menit} menit lalu`;
  const jam = Math.floor(menit / 60);
  if (jam < 24) return `${jam} jam lalu`;
  const hari = Math.floor(jam / 24);
  if (hari === 1) return "Kemarin";
  if (hari < 7) return `${hari} hari lalu`;
  return formatTanggal(iso);
}

/** "2026-12-09T16:59:00Z" -> "9 Desember 2026"; dengan hari: "Rabu, 9 Desember 2026"; dengan jam: "... pukul 23.59 WIB". */
export function formatTanggalPanjang(
  iso: string | null | undefined,
  opsi: { hari?: boolean; jam?: boolean } = {},
) {
  if (!iso) return "";
  const d = new Date(iso);
  const tanggal = new Intl.DateTimeFormat("id-ID", {
    weekday: opsi.hari ? "long" : undefined,
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: ZONA,
  }).format(d);
  if (!opsi.jam) return tanggal;
  const jam = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: ZONA,
  }).format(d);
  return `${tanggal} pukul ${jam} WIB`;
}
