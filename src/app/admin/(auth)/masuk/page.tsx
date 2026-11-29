import { lanjutAman } from "@/components/akun/sesi";
import { FormMasukStaf } from "@/components/staf/FormMasukStaf";

export const metadata = { title: "Masuk Admin" };

/** SCR-A01 · Masuk Admin. */
export default async function Page({ searchParams }: PageProps<"/admin/masuk">) {
  const { lanjut } = await searchParams;
  const aman = lanjutAman(typeof lanjut === "string" ? lanjut : undefined);
  return <FormMasukStaf dasar="/admin" lanjut={aman?.startsWith("/admin") ? aman : undefined} />;
}
