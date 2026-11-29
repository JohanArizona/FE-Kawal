"use client";

import { useRef } from "react";
import { cn } from "@/lib/cn";

/**
 * Enam kotak kode OTP (komponen "OTP Input").
 * Mendukung tempel kode 6 digit sekaligus dan pindah kotak otomatis.
 */
export function OtpInput({
  value,
  onChange,
  panjang = 6,
  error,
  label = "Kode verifikasi",
}: {
  value: string;
  onChange: (kode: string) => void;
  panjang?: number;
  error?: boolean;
  label?: string;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digit = value.padEnd(panjang, " ").slice(0, panjang).split("");

  const set = (i: number, d: string) => {
    const arr = digit.map((c) => (c === " " ? "" : c));
    arr[i] = d;
    onChange(arr.join("").slice(0, panjang));
  };

  return (
    <div role="group" aria-label={label} className="flex max-w-full gap-2">
      {digit.map((c, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${i + 1}`}
          maxLength={1}
          value={c.trim()}
          className={cn(
            "h-14 w-14 min-w-0 shrink rounded-md bg-white text-center text-number-xl text-fg outline-none focus:border-line-focus",
            error ? "border-[1.5px] border-brand" : "border border-line-strong",
          )}
          onChange={(e) => {
            const d = e.target.value.replace(/\D/g, "").slice(-1);
            set(i, d);
            if (d && i < panjang - 1) refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !c.trim() && i > 0) refs.current[i - 1]?.focus();
          }}
          onPaste={(e) => {
            const kode = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, panjang);
            if (kode) {
              e.preventDefault();
              onChange(kode);
              refs.current[Math.min(kode.length, panjang - 1)]?.focus();
            }
          }}
        />
      ))}
    </div>
  );
}
