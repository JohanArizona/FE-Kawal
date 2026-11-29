"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Select } from "@/components/ui";

/**
 * Pilihan saring yang disimpan di query string (misalnya ?agency=&status=).
 * Mengganti pilihan memuat ulang data di Server Component lewat router.replace.
 */
export function SaringUrl({
  grup,
}: {
  grup: { kunci: string; label: string; semua: string; opsi: { value: string; label: string }[] }[];
}) {
  const router = useRouter();
  const path = usePathname();
  const q = useSearchParams();
  const [menunggu, mulai] = useTransition();

  function ubah(kunci: string, nilai: string) {
    const baru = new URLSearchParams(q);
    if (nilai) baru.set(kunci, nilai);
    else baru.delete(kunci);
    mulai(() => router.replace(`${path}${baru.size ? `?${baru}` : ""}`, { scroll: false }));
  }

  return (
    <div className="flex flex-wrap gap-3" aria-busy={menunggu || undefined}>
      {grup.map((g) => (
        <Select
          key={g.kunci}
          label={g.label}
          labelTersembunyi
          value={q.get(g.kunci) ?? ""}
          onChange={(e) => ubah(g.kunci, e.target.value)}
          options={[{ value: "", label: g.semua }, ...g.opsi]}
          className="w-[240px] max-sm:w-full"
        />
      ))}
    </div>
  );
}
