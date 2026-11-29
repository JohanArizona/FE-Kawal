"use client";

import { Link2 } from "lucide-react";
import { Button, useToast } from "@/components/ui";
import { IkonFacebook, IkonWhatsApp, IkonX } from "./IkonMerek";

/** Alamat absolut dari path situs, misalnya "/petisi/KWL-2026-000412". */
const absolut = (path: string) => new URL(path, window.location.origin).toString();

function buka(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

/**
 * Tombol bagikan sebaris (SCR-W07 dan SCR-W09).
 * Desktop: Salin tautan, WhatsApp (utama), X, Facebook. Seluler: Bagikan ke WhatsApp dan Salin tautan bertumpuk.
 * `pesan` adalah teks ajakan yang ikut dikirim ke WhatsApp dan X.
 */
export function BagikanPetisi({ path, pesan }: { path: string; pesan: string }) {
  const toast = useToast();

  async function salin() {
    try {
      await navigator.clipboard.writeText(absolut(path));
      toast("Tautan petisi disalin");
    } catch {
      toast("Tautan tidak dapat disalin. Salin dari bilah alamat peramban.", "error");
    }
  }

  const wa = () => buka(`https://wa.me/?text=${encodeURIComponent(`${pesan} ${absolut(path)}`)}`);
  const x = () =>
    buka(
      `https://x.com/intent/post?text=${encodeURIComponent(pesan)}&url=${encodeURIComponent(absolut(path))}`,
    );
  const fb = () => buka(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(absolut(path))}`);

  return (
    <>
      <div className="flex flex-wrap items-center justify-center gap-1 max-sm:hidden">
        <Button variant="ghost" onClick={salin} iconLeft={<Link2 aria-hidden />} className="px-3">
          Salin tautan
        </Button>
        <Button onClick={wa} iconLeft={<IkonWhatsApp />} size="l" className="h-12">
          WhatsApp
        </Button>
        <Button variant="ghost" onClick={x} iconLeft={<IkonX />} className="px-3">
          X
        </Button>
        <Button variant="ghost" onClick={fb} iconLeft={<IkonFacebook />} className="px-3">
          Facebook
        </Button>
      </div>
      <div className="flex flex-col gap-3 sm:hidden">
        <Button size="l" block onClick={wa}>
          Bagikan ke WhatsApp
        </Button>
        <Button size="l" block variant="outline" onClick={salin}>
          Salin tautan
        </Button>
      </div>
    </>
  );
}
