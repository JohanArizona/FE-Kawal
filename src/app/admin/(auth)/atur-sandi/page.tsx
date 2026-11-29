import { FormSandiBaru } from "@/components/staf/FormSandiBaru";

export const metadata = { title: "Kata Sandi Baru" };

/** SCR-A09b · Kata Sandi Baru (langkah 2 dari 2), dibuka dari tautan email ?token=. */
export default async function Page({ searchParams }: PageProps<"/admin/atur-sandi">) {
  const { token } = await searchParams;
  return <FormSandiBaru dasar="/admin" token={typeof token === "string" ? token : undefined} />;
}
