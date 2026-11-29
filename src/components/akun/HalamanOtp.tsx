"use client";

import { use, useState } from "react";
import { browser } from "react-dom";
import { FormOtp } from "./FormOtp";
import { JudulAkun } from "./KerangkaAkun";
import { SesiBerakhir } from "./Memuat";
import { bacaSesiDaftar, bacaSesiMasuk, hapusSesiDaftar, samarkanEmail } from "./sesi";

/** SCR-W04 · Langkah 4 pendaftaran. OTP sudah dikirim server setelah swafoto cocok (202). */
export function OtpDaftar() {
  use(browser("Sesi pendaftaran disimpan di sessionStorage."));
  const [sesi, setSesi] = useState(bacaSesiDaftar);
  if (!sesi) return <SesiBerakhir />;
  return (
    <>
      <JudulAkun
        judul="Masukkan kode verifikasi"
        deskripsi={`Kode 6 digit telah dikirim ke ${samarkanEmail(sesi.email)}. Kode berlaku 5 menit.`}
      />
      <FormOtp
        tujuan="daftar"
        email={sesi.email}
        idPendaftaran={sesi.id_pendaftaran}
        lanjut={sesi.lanjut}
        onSesiBerakhir={() => {
          hapusSesiDaftar();
          setSesi(null);
        }}
      />
    </>
  );
}

/** SCR-W05 langkah kedua: kode masuk warga. Pesan netral karena server tidak memberi tahu email terdaftar atau tidak. */
export function OtpMasuk({ lanjut }: { lanjut?: string }) {
  use(browser("Email masuk disimpan di sessionStorage."));
  const [sesi] = useState(bacaSesiMasuk);
  const href = lanjut ? `/masuk?lanjut=${encodeURIComponent(lanjut)}` : "/masuk";
  if (!sesi) return <SesiBerakhir href={href} />;
  return (
    <>
      <JudulAkun
        judul="Masukkan kode masuk"
        deskripsi={`Jika email terdaftar, kode 6 digit sudah dikirim ke ${samarkanEmail(sesi.email)}. Kode berlaku 5 menit.`}
      />
      <FormOtp
        tujuan="masuk_warga"
        email={sesi.email}
        lanjut={lanjut ?? sesi.lanjut}
        onSesiBerakhir={() => {}}
      />
    </>
  );
}
