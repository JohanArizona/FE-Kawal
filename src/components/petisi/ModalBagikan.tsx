"use client";

import { Copy } from "lucide-react";
import { Button, Modal, useToast } from "@/components/ui";

/**
 * MOD-08 Modal Bagikan Petisi. Props final sesuai kontrak di docs/PEMBAGIAN.md bagian 6:
 * `open`, `onClose`, `url`, `judul`. Dipakai di W00, Detail Petisi (FE 1), W07, dan W09 (FE 2).
 */
export function ModalBagikan({
  open,
  onClose,
  url,
  judul,
}: {
  open: boolean;
  onClose: () => void;
  url: string;
  judul: string;
}) {
  const toast = useToast();
  async function salin() {
    try {
      await navigator.clipboard.writeText(url);
      toast("Tautan petisi disalin");
    } catch {
      toast("Tautan tidak dapat disalin. Salin manual dari kotak di atas.", "error");
    }
  }
  return (
    <Modal open={open} onClose={onClose} judul="Bagikan petisi" deskripsi={judul}>
      <input
        readOnly
        value={url}
        aria-label="Tautan petisi"
        onFocus={(e) => e.currentTarget.select()}
        className="h-12 w-full rounded-md border border-line-strong bg-subtle px-3.5 text-body-s text-fg"
      />
      <Button size="l" block iconLeft={<Copy />} onClick={salin}>
        Salin tautan
      </Button>
    </Modal>
  );
}
