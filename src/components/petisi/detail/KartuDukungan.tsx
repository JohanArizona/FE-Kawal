import Link from "next/link";
import { CheckCircle2, Clock, Info } from "lucide-react";
import type { components } from "@/lib/api/schema";
import { cn } from "@/lib/cn";
import { formatAngka, formatTanggal } from "@/lib/format";
import { Button, Card } from "@/components/ui";
import { BagikanIkon } from "./BagikanIkon";
import { DukungSementara } from "./SementaraFE2";

type Detail = components["schemas"]["DetailPetisiDto"];
type Profil = components["schemas"]["ProfilDto"];

/** Status yang masih menerima dukungan (aktif sampai tahap DPR), selama belum lewat tanggal_tutup. */
const MENERIMA = ["aktif", "menunggu_tanggapan", "ditanggapi", "dijadwalkan_dpr"];

export function menerimaDukungan(d: Detail, sekarang = Date.now()) {
  return MENERIMA.includes(d.status) && (!d.tanggal_tutup || Date.parse(d.tanggal_tutup) > sekarang);
}

/** Format panjang untuk kalimat: "2 Februari 2027". */
function tanggalPanjang(iso: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso));
}

/**
 * Kartu dukungan di kolom kanan Detail Petisi (Card putih radius 16, padding 28).
 * Keadaan: menerima dukungan (G03/W06), sudah mendukung (W06b), ditutup, dan ditolak (G07).
 */
export function KartuDukungan({
  petisi: d,
  profil,
  url,
}: {
  petisi: Detail;
  profil: Profil | null;
  url: string;
}) {
  if (d.status === "ditolak" && d.penolakan) return <KartuPenolakan petisi={d} url={url} />;

  const terbuka = menerimaDukungan(d);
  const sisa = d.sisa_hari ?? null;

  return (
    <Card className="flex flex-col gap-5 p-5 sm:p-7">
      <div>
        <p className="flex items-baseline gap-2">
          <span className="text-number-l max-sm:text-m-number">{formatAngka(d.jumlah_dukungan)}</span>
          <span className="text-body-s text-fg-secondary sm:hidden">dukungan</span>
        </p>
        <p className="hidden text-body-s text-fg-secondary sm:block">dukungan terverifikasi</p>
      </div>

      <Kemajuan
        label="Menuju 10.000"
        nilai={d.jumlah_dukungan}
        target={10_000}
        keterangan="Instansi wajib menanggapi"
        warna="brand"
      />
      <Kemajuan
        label="Menuju 100.000"
        nilai={d.jumlah_dukungan}
        target={100_000}
        keterangan="Dipertimbangkan DPR"
        warna="navy"
      />

      <p className="flex items-center gap-2.5 rounded-md bg-subtle px-3 py-3 text-label-s text-fg [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]">
        <Clock aria-hidden />
        {terbuka && d.tanggal_tutup
          ? `${sisa ?? "–"} hari lagi · ditutup ${formatTanggal(d.tanggal_tutup)}`
          : terbuka
            ? "Masih menerima dukungan"
            : "Berakhir"}
      </p>

      {d.dukungan_saya ? (
        <p className="flex items-start gap-2.5 rounded-md bg-success-subtle p-4 text-body-s text-success [&_svg]:mt-0.5 [&_svg]:size-[18px] [&_svg]:shrink-0 [&_svg]:stroke-[1.75]">
          <CheckCircle2 aria-hidden />
          Anda sudah mendukung petisi ini pada {formatTanggal(d.dukungan_saya.tanggal)}.
        </p>
      ) : terbuka ? (
        <DukungSementara petisi={d} profil={profil} block />
      ) : (
        <p className="flex items-start gap-2.5 rounded-md bg-subtle p-4 text-body-s text-fg-secondary [&_svg]:mt-0.5 [&_svg]:size-[18px] [&_svg]:shrink-0 [&_svg]:stroke-[1.75]">
          <Clock aria-hidden />
          {d.tanggal_tutup
            ? `Masa dukungan petisi ini telah berakhir pada ${tanggalPanjang(d.tanggal_tutup)}.`
            : "Petisi ini tidak lagi menerima dukungan."}
        </p>
      )}

      <BagikanIkon url={url} judul={d.judul} />
    </Card>
  );
}

function Kemajuan({
  label,
  nilai,
  target,
  keterangan,
  warna,
}: {
  label: string;
  nilai: number;
  target: number;
  keterangan: string;
  warna: "brand" | "navy";
}) {
  // Dibulatkan seperti di Figma (9.874 -> 99%), tetapi tidak pernah 100% sebelum target benar-benar tercapai.
  const persen = nilai >= target ? 100 : Math.min(99, Math.round((nilai / target) * 100));
  return (
    <div className="flex flex-col gap-2">
      <p className="flex justify-between text-label-s">
        <span className="text-fg">{label}</span>
        <span className={warna === "brand" ? "text-brand" : "text-fg-secondary"}>{persen}%</span>
      </p>
      <div
        role="progressbar"
        aria-label={`${label}: ${formatAngka(nilai)} dari ${formatAngka(target)}`}
        aria-valuemin={0}
        aria-valuemax={target}
        aria-valuenow={Math.min(nilai, target)}
        className="h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn("h-full rounded-full", warna === "brand" ? "bg-brand" : "bg-inverse")}
          style={{ width: `${persen}%` }}
        />
      </div>
      <p className="text-body-s text-fg-tertiary">{keterangan}</p>
    </div>
  );
}

/** Kartu kanan untuk petisi ditolak (G07): tanpa tombol dukung, dengan petisi serupa. */
function KartuPenolakan({ petisi: d, url }: { petisi: Detail; url: string }) {
  const p = d.penolakan!;
  const serupa = p.petisi_serupa;
  return (
    <Card className="flex flex-col gap-5 p-5 sm:p-7">
      <div>
        <p className="text-h1 max-sm:text-m-h1">Ditolak</p>
        <p className="mt-1 text-body-s text-fg-secondary">{formatTanggal(p.tanggal)} oleh Admin Kawal</p>
      </div>
      <div>
        <p className="text-body-s text-fg-tertiary">Alasan</p>
        <ul className="mt-1 flex flex-col gap-0.5">
          {p.alasan_teks.map((a) => (
            <li key={a} className="text-label-s text-fg">
              {a}
            </li>
          ))}
        </ul>
      </div>
      {serupa && (
        <Link href={`/petisi/${serupa.nomor}`} className="rounded-md bg-subtle p-4 hover:bg-muted">
          <span className="block text-body-s text-fg-tertiary">Petisi serupa yang masih aktif</span>
          <span className="mt-1 block text-label-m text-fg">{serupa.judul}</span>
        </Link>
      )}
      <p className="flex items-center gap-2.5 rounded-md bg-subtle px-3 py-3 text-body-s text-fg-secondary [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]">
        <Info aria-hidden />
        Petisi ditolak tidak dapat didukung.
      </p>
      <div className="flex flex-col gap-3">
        <Button
          href={
            serupa ? `/petisi/${serupa.nomor}` : `/petisi?category=${encodeURIComponent(d.kategori.kode)}`
          }
          size="l"
          block
        >
          Lihat petisi serupa
        </Button>
        <Button href="/buat" size="l" variant="outline" block>
          Buat petisi baru
        </Button>
      </div>
      <BagikanIkon url={url} judul={d.judul} />
    </Card>
  );
}
