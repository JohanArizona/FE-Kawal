import { MenuSaya } from "@/components/akun/MenuSaya";
import { wajibPeran } from "@/lib/auth";

/** Area akun warga (/saya/*): menu samping di kiri, isi halaman di kanan. */
export default async function SayaLayout({ children }: { children: React.ReactNode }) {
  const profil = await wajibPeran("warga");
  return (
    <div className="bg-subtle">
      <div className="kontainer flex gap-[60px] pt-10 pb-24 max-lg:flex-col max-lg:gap-6 max-sm:pt-6 max-sm:pb-12">
        <MenuSaya profil={profil} />
        <div className="flex min-w-0 flex-1 flex-col gap-6">{children}</div>
      </div>
    </div>
  );
}
