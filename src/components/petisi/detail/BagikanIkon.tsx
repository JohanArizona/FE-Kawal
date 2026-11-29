"use client";

import { Link2 } from "lucide-react";
import { useToast } from "@/components/ui";
import { IkonFacebook, IkonWhatsApp, IkonX, tautanBagikan } from "../IkonMerek";

/** Baris "Bagikan petisi" di kartu dukungan: salin tautan, WhatsApp, X, Facebook (bulat 48px). */
export function BagikanIkon({ url, judul }: { url: string; judul: string }) {
  const toast = useToast();
  const t = tautanBagikan(url, judul);
  const bulat =
    "inline-flex size-12 items-center justify-center rounded-full bg-subtle text-fg transition-colors hover:bg-muted [&_svg]:size-5";

  async function salin() {
    try {
      await navigator.clipboard.writeText(url);
      toast("Tautan petisi disalin");
    } catch {
      toast("Tautan tidak dapat disalin.", "error");
    }
  }

  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-label-s text-fg-secondary">Bagikan petisi</p>
      <div className="flex gap-2.5">
        <button
          type="button"
          onClick={salin}
          className={bulat}
          aria-label="Salin tautan"
          title="Salin tautan"
        >
          <Link2 className="stroke-[1.75]" aria-hidden />
        </button>
        {(
          [
            ["WhatsApp", t.whatsapp, <IkonWhatsApp key="w" />],
            ["X", t.x, <IkonX key="x" />],
            ["Facebook", t.facebook, <IkonFacebook key="f" />],
          ] as const
        ).map(([label, href, ikon]) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={bulat}
            aria-label={`Bagikan ke ${label} (jendela baru)`}
            title={label}
          >
            {ikon}
          </a>
        ))}
      </div>
    </div>
  );
}
