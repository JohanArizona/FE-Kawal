import { notFound } from "next/navigation";
import { Placeholder } from "@/components/layout/Placeholder";

/** SCR-I01 sampai SCR-I10. Satu rute dinamis untuk semua halaman info. */
const HALAMAN: Record<string, { kode: string; judul: string }> = {
  "cara-kerja": { kode: "SCR-I01", judul: "Cara kerja" },
  aturan: { kode: "SCR-I02", judul: "Aturan petisi" },
  "rapor-instansi": { kode: "SCR-I03", judul: "Rapor instansi" },
  tentang: { kode: "SCR-I04", judul: "Tentang kami" },
  bantuan: { kode: "SCR-I05", judul: "Pusat bantuan" },
  kontak: { kode: "SCR-I06", judul: "Hubungi kami" },
  "panduan-instansi": { kode: "SCR-I07", judul: "Panduan menanggapi" },
  syarat: { kode: "SCR-I08", judul: "Syarat & ketentuan" },
  privasi: { kode: "SCR-I09", judul: "Kebijakan privasi" },
  aksesibilitas: { kode: "SCR-I10", judul: "Aksesibilitas" },
};

export function generateStaticParams() {
  return Object.keys(HALAMAN).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/info/[slug]">) {
  const h = HALAMAN[(await params).slug];
  return { title: h?.judul };
}

export default async function InfoPage({ params }: PageProps<"/info/[slug]">) {
  const h = HALAMAN[(await params).slug];
  if (!h) notFound();
  return <Placeholder kode={h.kode} judul={h.judul} pemilik="FE 1" />;
}
