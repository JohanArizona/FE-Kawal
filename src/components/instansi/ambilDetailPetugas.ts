import "server-only";
import { cache } from "react";
import { ApiError, unwrap } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";

/**
 * GET /api/v1/agency/petitions/{id} beserta ETag draf (untuk If-Match). Dipakai P06, P07, P08.
 * Mengembalikan { galat } berisi kode bila gagal supaya halaman memilih tampilan.
 */
export const ambilDetailPetugas = cache(async (id: string) => {
  const api = await apiServer();
  const res = await api.GET("/api/v1/agency/petitions/{id}", { params: { path: { id } } });
  try {
    return { petisi: unwrap(res), etag: res.response.headers.get("ETag") };
  } catch (e) {
    return {
      petisi: null,
      etag: null,
      kode: e instanceof ApiError ? e.kode : "GALAT_TIDAK_DIKENAL",
      idPermintaan: e instanceof ApiError ? e.idPermintaan : null,
    };
  }
});
