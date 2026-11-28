"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";

/**
 * Notifikasi singkat di bawah layar (komponen "Toast"): latar navy, radius 10, ikon 20.
 * Pasang <ToastProvider> sekali di root (sudah dipasang di app/layout.tsx), lalu:
 *
 *   const toast = useToast();
 *   toast("Pengaturan notifikasi tersimpan.");
 *   toast("Gagal menyimpan. Coba lagi.", "error");
 */
type Jenis = "success" | "error" | "info";
type Item = { id: number; pesan: string; jenis: Jenis };

const Ctx = createContext<(pesan: string, jenis?: Jenis) => void>(() => {});

export function useToast() {
  return useContext(Ctx);
}

const ikon = {
  success: <CheckCircle2 aria-hidden />,
  error: <AlertTriangle aria-hidden />,
  info: <Info aria-hidden />,
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);

  const tampil = useCallback((pesan: string, jenis: Jenis = "success") => {
    const id = Date.now() + Math.random();
    setItems((s) => [...s, { id, pesan, jenis }]);
    setTimeout(() => setItems((s) => s.filter((x) => x.id !== id)), 4000);
  }, []);

  return (
    <Ctx.Provider value={tampil}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex flex-col items-center gap-2 px-4"
      >
        {items.map((t) => (
          <div
            key={t.id}
            role={t.jenis === "error" ? "alert" : "status"}
            className="pointer-events-auto flex w-full max-w-[420px] items-center gap-3 rounded-md bg-inverse px-4 py-3.5 text-body-s font-medium text-white shadow-float [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:stroke-[1.75]"
          >
            {ikon[t.jenis]}
            <span>{t.pesan}</span>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
