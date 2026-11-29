"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Input, Select, useToast } from "@/components/ui";
import { useGalatUmum } from "@/components/akun/galat";
import { api } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";

type Petugas = components["schemas"]["ButirPetugasAdminDto"];
type Galat = { nama?: string; email?: string; instansi?: string };

/**
 * SCR-A08 · Form Akun Petugas (tambah atau ubah).
 * Tambah -> POST /admin/officers (undangan dikirim). Ubah -> PATCH nama/instansi (email tidak bisa diubah).
 * Catatan kontrak: isian "Jabatan" di desain belum ada di API, jadi belum ditampilkan.
 */
export function FormPetugas({
  instansi,
  petugas,
}: {
  instansi: { value: string; label: string }[];
  petugas?: Petugas;
}) {
  const router = useRouter();
  const toast = useToast();
  const galatUmum = useGalatUmum();
  const [galat, setGalat] = useState<Galat>({});
  const [mengirim, setMengirim] = useState(false);
  const ubah = !!petugas;

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const nama = String(f.get("nama") ?? "").trim();
    const email = String(f.get("email") ?? "")
      .trim()
      .toLowerCase();
    const kodeInstansi = String(f.get("instansi") ?? "");
    const g: Galat = {
      nama: nama.length < 3 ? "Nama minimal 3 karakter." : undefined,
      email:
        !ubah && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "Masukkan alamat email yang benar." : undefined,
      instansi: kodeInstansi ? undefined : "Pilih instansi.",
    };
    setGalat(g);
    if (g.nama || g.email || g.instansi) return;

    setMengirim(true);
    try {
      if (ubah) {
        unwrap(
          await api.PATCH("/api/v1/admin/officers/{id}", {
            params: { path: { id: petugas.id } },
            body: { nama, instansi: kodeInstansi },
          }),
        );
        toast("Data petugas diperbarui");
      } else {
        unwrap(await api.POST("/api/v1/admin/officers", { body: { nama, email, instansi: kodeInstansi } }));
        toast("Undangan aktivasi dikirim ke email petugas");
      }
      router.push("/admin/petugas");
      router.refresh();
    } catch (err) {
      setMengirim(false);
      if (err instanceof ApiError && err.kode === "EMAIL_SUDAH_TERDAFTAR")
        return setGalat({ email: "Email ini sudah dipakai akun petugas lain." });
      if (err instanceof ApiError && err.kode === "VALIDASI_GAGAL") return setGalat(err.galatIsian());
      galatUmum(err);
    }
  }

  return (
    <form noValidate onSubmit={kirim} className="flex flex-col gap-6">
      <Input
        label="Nama lengkap"
        name="nama"
        defaultValue={petugas?.nama}
        autoComplete="off"
        error={galat.nama}
        required
      />
      <Input
        label="Email instansi"
        name="email"
        type="email"
        defaultValue={petugas?.email}
        disabled={ubah}
        bantuan={ubah ? "Email tidak dapat diubah." : "Email harus unik dan memakai domain instansi."}
        error={galat.email}
        required
      />
      <Select
        label="Instansi"
        name="instansi"
        placeholder="Pilih instansi"
        options={instansi}
        defaultValue={petugas?.instansi.kode ?? ""}
        error={galat.instansi}
        required
      />
      <div className="flex items-center gap-3 pt-1">
        <Button type="submit" size="l" loading={mengirim}>
          {ubah ? "Simpan perubahan" : "Simpan dan kirim undangan"}
        </Button>
        <Button href="/admin/petugas" variant="ghost" size="l">
          Batal
        </Button>
      </div>
    </form>
  );
}
