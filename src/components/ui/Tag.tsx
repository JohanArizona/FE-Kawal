import type { ReactNode } from "react";
import { AlertTriangle, Landmark } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  SIKAP_TANGGAPAN,
  STATUS_PETISI,
  type LabelKhusus,
  type SikapTanggapan,
  type StatusPetisi,
} from "@/lib/status";

/** Tag topik/kategori (komponen "Tag" di Figma). */
export function Tag({
  tone = "neutral",
  className,
  children,
}: {
  tone?: "neutral" | "brand" | "on-brand";
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-8 items-center rounded-full px-3.5 text-label-s",
        tone === "neutral" && "bg-subtle text-fg-secondary",
        tone === "brand" && "bg-brand-subtle text-brand",
        tone === "on-brand" && "border border-white/28 bg-white/10 text-white",
        className,
      )}
    >
      {children}
    </span>
  );
}

const nada = {
  netral: "bg-subtle text-fg-secondary",
  brand: "bg-brand-subtle text-brand",
  waspada: "bg-warning-subtle text-warning-strong",
  sukses: "bg-success-subtle text-success",
  redup: "bg-muted text-fg",
  merah: "bg-brand text-white",
  navy: "bg-inverse text-white",
} as const;

const nadaStatus: Record<StatusPetisi | SikapTanggapan | LabelKhusus, keyof typeof nada> = {
  draf: "netral",
  menunggu_pemeriksaan: "waspada",
  aktif: "brand",
  ditolak: "netral",
  ditutup: "netral",
  menunggu_tanggapan: "waspada",
  ditanggapi: "sukses",
  dijadwalkan_dpr: "redup",
  tidak_dibahas: "netral",
  selesai: "sukses",
  ditindaklanjuti: "sukses",
  dipertimbangkan: "waspada",
  lewat_tenggat: "merah",
  dipertimbangkan_dpr: "navy",
};

const labelKhusus: Record<LabelKhusus, string> = {
  lewat_tenggat: "Lewat Tenggat",
  dipertimbangkan_dpr: "Dipertimbangkan DPR",
};

/**
 * Status petisi atau sikap tanggapan (komponen "Status Tag" di Figma).
 * Terima nilai mentah dari API, misalnya <StatusTag status="menunggu_tanggapan" />.
 * Untuk sikap tanggapan "ditolak" pakai sikap="ditolak".
 */
export function StatusTag({
  status,
  className,
}: {
  status: StatusPetisi | SikapTanggapan | LabelKhusus | (string & {});
  className?: string;
}) {
  const key = status as keyof typeof nadaStatus;
  const label =
    (STATUS_PETISI as Record<string, string>)[status] ??
    (SIKAP_TANGGAPAN as Record<string, string>)[status] ??
    (labelKhusus as Record<string, string>)[status] ??
    status;
  const ikon =
    status === "lewat_tenggat" ? (
      <AlertTriangle aria-hidden />
    ) : status === "dipertimbangkan_dpr" ? (
      <Landmark aria-hidden />
    ) : null;
  return (
    <span
      className={cn(
        "inline-flex h-[26px] items-center gap-1.5 rounded-full px-2.5 text-label-s whitespace-nowrap [&_svg]:size-3.5 [&_svg]:stroke-[1.75]",
        nada[nadaStatus[key] ?? "netral"],
        ikon && "pr-[11px] pl-[9px]",
        className,
      )}
    >
      {ikon}
      {label}
    </span>
  );
}
