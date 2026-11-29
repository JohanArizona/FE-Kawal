import { FormLupaSandi } from "@/components/staf/FormLupaSandi";

export const metadata = { title: "Atur Ulang Kata Sandi" };

/** SCR-A09 · Atur Ulang Kata Sandi (langkah 1 dari 2). */
export default function Page() {
  return <FormLupaSandi dasar="/admin" />;
}
