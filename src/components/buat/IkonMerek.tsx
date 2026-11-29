import type { SVGProps } from "react";

/**
 * Ikon merek dari Figma (Icon/WhatsApp, Icon/X Logo, Icon/Facebook), 24px.
 * Path disalin apa adanya, warnanya memakai currentColor supaya ikut warna teks tombol.
 * lucide-react tidak menyediakan ikon merek, jadi ditulis di sini.
 */
type Props = SVGProps<SVGSVGElement>;

export function IkonWhatsApp(props: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden {...props}>
      <path
        d="M3.5 20.5L4.8 16.3C3.74794 14.5293 3.37464 12.4367 3.74948 10.4114C4.12433 8.38613 5.22182 6.56583 6.83794 5.28892C8.45406 4.012 10.4789 3.36534 12.5359 3.46915C14.593 3.57296 16.5424 4.42018 18.0218 5.85331C19.5012 7.28644 20.4098 9.20798 20.5789 11.2607C20.7479 13.3135 20.1658 15.3578 18.9409 17.0136C17.7159 18.6695 15.9313 19.8242 13.9189 20.2631C11.9066 20.702 9.80324 20.3953 8 19.4L3.5 20.5Z"
        strokeWidth="1.75"
        strokeLinejoin="round"
        stroke="currentColor"
      />
      <path
        d="M9.2 7.8C9.4 7.4 9.7 7.4 9.9 7.4H10.4C10.6 7.4 10.8 7.4 10.9 7.8L11.6 9.5C11.7 9.7 11.6 9.9 11.5 10L11 10.6C10.9 10.7 10.9 10.9 11 11C11.6 12.1 12.5 13 13.6 13.6C13.7 13.7 13.9 13.7 14 13.6L14.6 13C14.7 12.9 14.9 12.8 15.1 12.9L16.8 13.7C17 13.8 17.1 13.9 17.1 14.1V14.6C17.1 14.9 17 15.2 16.7 15.4C16.2 15.8 15.5 16 14.8 15.9C12.2 15.5 9.5 12.9 9.1 10.3C9 9.6 9.2 9 9.5 8.5L9.2 7.8Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function IkonX(props: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden {...props}>
      <path
        d="M17.75 3H20.82L14.11 10.67L22 21H15.82L10.98 14.67L5.44 21H2.37L9.55 12.8L2 3H8.33L12.71 8.79L17.75 3ZM16.67 19.2H18.37L7.4 4.73H5.58L16.67 19.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function IkonFacebook(props: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden {...props}>
      <path
        d="M14 8.5V6.8C14 6 14.5 5.5 15.4 5.5H17V2.2C16.4 2.1 15.3 2 14.2 2C11.7 2 10 3.5 10 6.3V8.5H7.3V12H10V22H14V12H16.8L17.3 8.5H14Z"
        fill="currentColor"
      />
    </svg>
  );
}
