import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge perlu tahu nama gaya teks kustom dari globals.css (text-h1, text-body-m, dst.).
 * Tanpa ini, `text-h4 text-fg` dianggap dua warna dan text-h4 terbuang.
 * Bila menambah token --text-* baru di globals.css, tambahkan namanya di sini juga.
 */
const UKURAN_TEKS = [
  "display-xl",
  "display-l",
  "h1",
  "h2",
  "h3",
  "h4",
  "quote",
  "body-l",
  "body-m",
  "body-s",
  "label-m",
  "label-s",
  "number-m",
  "number-l",
  "number-xl",
  "eyebrow",
  "m-display",
  "m-h1",
  "m-quote",
  "m-number",
];

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: UKURAN_TEKS }],
    },
  },
});

/** Gabungkan className dengan aman. Kelas yang belakangan menang bila bertabrakan. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
