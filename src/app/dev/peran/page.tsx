import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Button, Card } from "@/components/ui";
import { Logo } from "@/components/layout/Logo";

export const metadata = { title: "Pilih peran (dev)" };

/**
 * Ganti peran tanpa melewati alur masuk, khusus mode mock (API_MOCK=1).
 * Berguna untuk mengerjakan halaman warga, admin, dan petugas sebelum layar Masuk selesai.
 */
async function pilih(form: FormData) {
  "use server";
  const peran = String(form.get("peran"));
  const jar = await cookies();
  if (peran === "keluar") {
    jar.delete("kawal_sesi");
    jar.delete("kawal_csrf");
    redirect("/");
  }
  jar.set("kawal_sesi", `mock-${peran}`, { path: "/", httpOnly: true, sameSite: "lax" });
  jar.set("kawal_csrf", "mock-csrf", { path: "/", sameSite: "lax" });
  redirect(peran === "admin" ? "/admin" : peran === "petugas" ? "/instansi" : "/");
}

export default async function PeranPage() {
  const mock = process.env.API_MOCK === "1";
  const kini = (await cookies()).get("kawal_sesi")?.value ?? "belum masuk";
  return (
    <div className="kontainer flex max-w-[560px] flex-col gap-6 py-16">
      <Logo />
      <h1 className="text-h2">Pilih peran</h1>
      {!mock ? (
        <p className="text-body-m text-fg-secondary">
          Halaman ini hanya bekerja saat API_MOCK=1. Dengan backend sungguhan, masuk lewat halaman Masuk.
        </p>
      ) : (
        <Card className="flex flex-col gap-4 p-6">
          <p className="text-body-s text-fg-secondary">Sesi sekarang: {kini}</p>
          <form action={pilih} className="flex flex-col gap-3">
            <Button type="submit" name="peran" value="warga" size="l" block>
              Masuk sebagai Warga
            </Button>
            <Button type="submit" name="peran" value="admin" size="l" variant="dark" block>
              Masuk sebagai Admin
            </Button>
            <Button type="submit" name="peran" value="petugas" size="l" variant="outline" block>
              Masuk sebagai Petugas
            </Button>
            <Button type="submit" name="peran" value="keluar" size="l" variant="ghost" block>
              Keluar
            </Button>
          </form>
        </Card>
      )}
      <Link href="/dev/komponen" className="text-label-m text-brand underline">
        Lihat katalog komponen
      </Link>
    </div>
  );
}
