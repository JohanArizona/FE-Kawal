import type { ReactNode } from "react";
import {
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  Info,
  Landmark,
  PenLine,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import type { components } from "@/lib/api/schema";
import { cn } from "@/lib/cn";
import { formatAngka, formatTanggal } from "@/lib/format";
import { StatusTag } from "@/components/ui";

type S = components["schemas"];

/** Judul bagian di kolom kiri Detail Petisi, dipisah garis atas seperti di Figma. */
export function Bagian({
  id,
  judul,
  tambahan,
  children,
}: {
  id: string;
  judul: string;
  tambahan?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`judul-${id}`} className="border-t border-line pt-8">
      <div className="mb-5 flex flex-wrap items-baseline gap-3">
        <h2 id={`judul-${id}`} className="text-h2 max-sm:text-h3">
          {judul}
        </h2>
        {tambahan}
      </div>
      {children}
    </section>
  );
}

/** Kotak keterangan abu dengan ikon (misalnya "Belum ada tanggapan"). */
export function KotakInfo({
  ikon = <Clock />,
  nada = "abu",
  children,
}: {
  ikon?: ReactNode;
  nada?: "abu" | "merah";
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-md p-5 text-body-s [&_svg]:mt-0.5 [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]",
        nada === "abu" ? "bg-subtle text-fg-secondary" : "bg-brand-subtle text-brand",
      )}
    >
      {ikon}
      <div>{children}</div>
    </div>
  );
}

/** Sebaran dukungan per provinsi: empat teratas lalu "Provinsi lainnya (n)". Tanpa identitas pendukung. */
export function Sebaran({ data }: { data: S["SebaranProvinsiDto"][] }) {
  if (data.length === 0) {
    return <KotakInfo ikon={<Users />}>Belum ada dukungan yang tercatat.</KotakInfo>;
  }
  const urut = [...data].sort((a, b) => b.jumlah - a.jumlah);
  const atas = urut.slice(0, 4);
  const sisa = urut.slice(4);
  const baris = [
    ...atas.map((p) => ({ nama: p.nama_provinsi, jumlah: p.jumlah })),
    ...(sisa.length
      ? [{ nama: `Provinsi lainnya (${sisa.length})`, jumlah: sisa.reduce((n, p) => n + p.jumlah, 0) }]
      : []),
  ];
  const maks = Math.max(...baris.map((b) => b.jumlah), 1);
  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <p className="text-body-s text-fg-tertiary">
        Identitas pendukung tidak ditampilkan. Publik hanya melihat jumlah per provinsi.
      </p>
      <ul className="flex flex-col gap-4 sm:gap-5">
        {baris.map((b) => (
          <li
            key={b.nama}
            className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[200px_1fr_64px]"
          >
            <span className="text-body-m text-fg">{b.nama}</span>
            <span className="text-right text-label-s text-fg sm:order-last">{formatAngka(b.jumlah)}</span>
            <span
              className="col-span-2 h-1.5 overflow-hidden rounded-full bg-muted sm:col-span-1"
              aria-hidden
            >
              <span
                className="block h-full rounded-full bg-brand"
                style={{ width: `${(b.jumlah / maks) * 100}%` }}
              />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const PERISTIWA: Record<string, { label: string; ikon: ReactNode }> = {
  draf: { label: "Petisi dibuat dan mengumpulkan pendukung awal", ikon: <PenLine /> },
  menunggu_pemeriksaan: { label: "5 pendukung awal tercapai, menunggu pemeriksaan", ikon: <Users /> },
  aktif: { label: "Disetujui Admin dan tayang untuk publik", ikon: <ShieldCheck /> },
  ditolak: { label: "Ditolak oleh Admin Kawal", ikon: <XCircle /> },
  menunggu_tanggapan: {
    label: "10.000 dukungan tercapai, instansi wajib menanggapi dalam 30 hari",
    ikon: <Building2 />,
  },
  ditanggapi: { label: "Instansi menerbitkan tanggapan resmi", ikon: <CheckCircle2 /> },
  dijadwalkan_dpr: { label: "Dijadwalkan untuk dibahas DPR", ikon: <Landmark /> },
  tidak_dibahas: { label: "DPR memutuskan tidak membahas petisi ini", ikon: <Landmark /> },
  selesai: { label: "Pembahasan DPR selesai", ikon: <Landmark /> },
  ditutup: { label: "Masa dukungan berakhir", ikon: <Clock /> },
};

/** Peristiwa yang tidak mengubah status, dikenali dari kodenya. */
const PERISTIWA_KHUSUS: Record<string, { label: string; ikon: ReactNode }> = {
  tanggapan_diperbarui: { label: "Instansi memperbarui tanggapan resmi", ikon: <CheckCircle2 /> },
};

/** Linimasa peristiwa petisi, ditambah tonggak 10.000 dukungan yang belum tercapai. */
export function LinimasaPetisi({
  data,
  petisi,
}: {
  data: S["ButirLinimasaDto"][];
  petisi: S["DetailPetisiDto"];
}) {
  const butir = data.map((e) => {
    const p = PERISTIWA_KHUSUS[e.peristiwa] ??
      PERISTIWA[e.ke] ?? {
        label: e.peristiwa.replaceAll("_", " ").replace(/^./, (h) => h.toUpperCase()),
        ikon: <Info />,
      };
    const tolak = e.ke === "ditolak" && petisi.penolakan?.alasan_teks[0];
    return {
      kunci: `${e.peristiwa}-${e.waktu}`,
      label: tolak ? `${p.label} karena ${tolak.charAt(0).toLowerCase()}${tolak.slice(1)}` : p.label,
      ikon: p.ikon,
      waktu: formatTanggal(e.waktu),
      selesai: true,
    };
  });
  const sudahAmbang = data.some((e) => e.ke === "menunggu_tanggapan") || petisi.jumlah_dukungan >= 10_000;
  if (petisi.status === "aktif" && !sudahAmbang) {
    butir.push({
      kunci: "ambang",
      label: "10.000 dukungan, instansi wajib menanggapi dalam 30 hari",
      ikon: <Building2 />,
      waktu: `Belum tercapai · kurang ${formatAngka(10_000 - petisi.jumlah_dukungan)}`,
      selesai: false,
    });
  }
  return (
    <ol className="flex flex-col gap-5">
      {butir.map((b) => (
        <li key={b.kunci} className="flex items-start gap-4">
          <span
            className={cn(
              "inline-flex size-9 shrink-0 items-center justify-center rounded-full [&_svg]:size-[18px] [&_svg]:stroke-[1.75]",
              b.selesai ? "bg-brand-subtle text-brand" : "bg-subtle text-fg-tertiary",
            )}
          >
            {b.ikon}
          </span>
          <div className="pt-0.5">
            <p className={cn("text-body-m", b.selesai ? "text-fg" : "text-fg-secondary")}>{b.label}</p>
            <p className="text-body-s text-fg-tertiary">{b.waktu}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Ukuran berkas: 1240000 -> "1,2 MB". */
function ukuranBerkas(b: number) {
  if (b < 1024 * 1024) return `${Math.max(1, Math.round(b / 1024))} KB`;
  return `${(b / (1024 * 1024)).toLocaleString("id-ID", { maximumFractionDigits: 1 })} MB`;
}

/** Tanggapan resmi terbaru dan riwayat tanggapan yang digantikan. */
export function TanggapanResmi({ petisi }: { petisi: S["DetailPetisiDto"] }) {
  const terbit = petisi.tanggapan.filter((t) => t.status === "terbit");
  const riwayat = petisi.tanggapan.filter((t) => t.status === "digantikan");

  if (terbit.length === 0) {
    if (petisi.lewat_tenggat && petisi.tenggat_tanggapan) {
      return (
        <KotakInfo nada="merah">
          Instansi belum menanggapi dan sudah melewati tenggat {formatTanggal(petisi.tenggat_tanggapan)}.
        </KotakInfo>
      );
    }
    return (
      <KotakInfo>
        {petisi.tenggat_tanggapan
          ? `Belum ada tanggapan. ${petisi.instansi.nama} wajib menjawab paling lambat ${formatTanggal(petisi.tenggat_tanggapan)}.`
          : "Belum ada tanggapan. Instansi wajib menjawab paling lambat 30 hari setelah petisi mencapai 10.000 dukungan."}
      </KotakInfo>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {terbit.map((t) => (
        <KartuTanggapan key={t.id} t={t} />
      ))}
      {petisi.pembahasan_dpr && <BlokDpr dpr={petisi.pembahasan_dpr} />}
      {riwayat.length > 0 && (
        <details className="group rounded-md border border-line">
          <summary className="cursor-pointer list-none px-5 py-3.5 text-label-s text-fg marker:hidden">
            Riwayat tanggapan ({riwayat.length})
          </summary>
          <div className="flex flex-col gap-4 border-t border-line p-5">
            {riwayat.map((t) => (
              <KartuTanggapan key={t.id} t={t} redup />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

/** Satu kartu tanggapan (dipakai juga di Pratinjau Tanggapan P07). */
export function KartuTanggapan({ t, redup }: { t: S["TanggapanDto"]; redup?: boolean }) {
  return (
    <article className={cn("rounded-md p-5", redup ? "bg-white" : "bg-subtle")}>
      <p className="flex flex-wrap items-center gap-2.5">
        {t.sikap && <StatusTag status={t.sikap} />}
        <span className="text-body-s text-fg-tertiary">
          {t.instansi.nama}
          {t.terbit_pada && ` · terbit ${formatTanggal(t.terbit_pada)}`}
          {redup && " · digantikan"}
        </span>
      </p>
      {t.penjelasan && (
        <p
          className={cn(
            "mt-4 whitespace-pre-line",
            redup ? "text-body-s text-fg-secondary" : "text-body-m text-fg",
          )}
        >
          {t.penjelasan}
        </p>
      )}
      {t.lampiran.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {[...t.lampiran]
            .sort((a, b) => a.urutan - b.urutan)
            .map((l) => (
              <li key={l.id}>
                <a
                  href={l.tautan}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-label-s text-fg hover:bg-subtle"
                >
                  <FileText className="size-4 stroke-[1.75]" aria-hidden />
                  {l.nama} · {ukuranBerkas(l.ukuran)}
                </a>
              </li>
            ))}
        </ul>
      )}
    </article>
  );
}

function BlokDpr({ dpr }: { dpr: S["PembahasanDprDto"] }) {
  const teks =
    dpr.status === "dijadwalkan"
      ? `Dijadwalkan dibahas ${dpr.alat_kelengkapan ? `di ${dpr.alat_kelengkapan}` : "DPR"}${dpr.tanggal_pembahasan ? ` pada ${formatTanggal(dpr.tanggal_pembahasan)}` : ""}.`
      : dpr.status === "tidak_dibahas"
        ? `DPR memutuskan tidak membahas petisi ini${dpr.alasan ? `: ${dpr.alasan}` : "."}`
        : `Pembahasan DPR${dpr.alat_kelengkapan ? ` di ${dpr.alat_kelengkapan}` : ""} selesai.`;
  return (
    <KotakInfo ikon={<Landmark />}>
      {teks}
      {dpr.tautan_hasil && (
        <>
          {" "}
          <a href={dpr.tautan_hasil} target="_blank" rel="noopener noreferrer" className="text-fg underline">
            Lihat hasil pembahasan
          </a>
        </>
      )}
      {dpr.catatan && <span className="mt-2 block text-fg">{dpr.catatan}</span>}
    </KotakInfo>
  );
}

/** Alasan penolakan (G07). */
export function AlasanPenolakan({ penolakan }: { penolakan: S["PenolakanPublikDto"] }) {
  return (
    <KotakInfo ikon={<Info />}>
      <p className="text-fg">{penolakan.alasan_teks.join(". ")}.</p>
      {penolakan.catatan && <p className="mt-2">{penolakan.catatan}</p>}
    </KotakInfo>
  );
}
