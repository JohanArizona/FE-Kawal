import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { cariInfo, HALAMAN_INFO } from "@/components/info/konten";
import { KerangkaRapor, RaporInstansi } from "@/components/info/RaporInstansi";
import { cn } from "@/lib/cn";

/** SCR-I01 sampai SCR-I10. Satu rute dinamis dan satu layout untuk semua halaman info. */
export function generateStaticParams() {
  return HALAMAN_INFO.map((h) => ({ slug: h.slug }));
}

export async function generateMetadata({ params }: PageProps<"/info/[slug]">) {
  const h = cariInfo((await params).slug);
  return h ? { title: h.judul, description: h.subjudul } : { title: "Halaman tidak ditemukan" };
}

export default async function InfoPage({ params }: PageProps<"/info/[slug]">) {
  const { slug } = await params;
  const h = cariInfo(slug);
  if (!h) notFound();

  const daftar = (
    <nav aria-labelledby="judul-informasi">
      <p id="judul-informasi" className="mb-2 text-eyebrow text-fg-secondary uppercase">
        Informasi
      </p>
      <ul className="flex flex-col gap-1">
        {HALAMAN_INFO.map((x) => (
          <li key={x.slug}>
            <Link
              href={`/info/${x.slug}`}
              aria-current={x.slug === slug ? "page" : undefined}
              className={cn(
                "block rounded-md px-3 py-2.5 text-body-s font-medium transition-colors",
                x.slug === slug ? "bg-subtle text-brand" : "text-fg hover:bg-subtle",
              )}
            >
              {x.judul}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <div className="kontainer flex flex-col gap-8 pt-8 pb-16 lg:gap-12 lg:pt-16 lg:pb-24">
      <header className="flex flex-col gap-2 lg:gap-3">
        <h1 className="text-m-h1 lg:text-h1">{h.judul}</h1>
        <p className="text-body-m text-fg-secondary lg:text-body-l">{h.subjudul}</p>
      </header>
      <div className="grid gap-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-16">
        <aside className="order-2 border-t border-line pt-8 lg:order-1 lg:border-0 lg:pt-0">{daftar}</aside>
        <article className="order-1 lg:order-2">
          {h.slug === "rapor-instansi" && (
            <Suspense fallback={<KerangkaRapor />}>
              <RaporInstansi />
            </Suspense>
          )}
          {h.bagian.map((b) => (
            <section key={b.judul} className="border-b border-line py-5 first:pt-0 lg:py-6 lg:first:pt-0">
              <h2 className="text-h3 max-sm:text-h4">{b.judul}</h2>
              <p className="mt-2 text-body-m text-fg">{b.isi}</p>
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}
