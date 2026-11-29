import { KerangkaStaf } from "@/components/staf/KerangkaStaf";

/** Halaman masuk, OTP, dan sandi Admin. Tidak butuh sesi. */
export default function StafAuthLayout({ children }: { children: React.ReactNode }) {
  return <KerangkaStaf dasar="/admin">{children}</KerangkaStaf>;
}
