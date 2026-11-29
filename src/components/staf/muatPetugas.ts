import "server-only";
import { apiServer } from "@/lib/api/server";
import { unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";

type Petugas = components["schemas"]["ButirPetugasAdminDto"];

/** Semua akun petugas (mengikuti kursor sampai habis, maksimal 10 halaman x 50). */
export async function muatSemuaPetugas() {
  const api = await apiServer();
  const semua: Petugas[] = [];
  let after: string | undefined;
  for (let i = 0; i < 10; i++) {
    const res = unwrap(await api.GET("/api/v1/admin/officers", { params: { query: { after, limit: 50 } } }));
    semua.push(...res.data);
    if (!res.meta.kursor_berikut) break;
    after = res.meta.kursor_berikut;
  }
  return semua;
}

/** Pilihan instansi untuk Select. */
export async function opsiInstansi() {
  const api = await apiServer();
  const res = unwrap(await api.GET("/api/v1/agencies"));
  return res.data.map((i) => ({ value: i.kode, label: i.nama }));
}
