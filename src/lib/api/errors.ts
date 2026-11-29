import type { components } from "./schema";

export type IsiGalat = components["schemas"]["IsiGalat"];

/**
 * Galat dari API Kawal. Pilih tampilan berdasarkan `kode` (mis. "SUDAH_MENDUKUNG").
 * `pesan` sudah berbahasa Indonesia dan boleh ditampilkan langsung.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly kode: string;
  readonly detail: Record<string, unknown> | null;
  readonly idPermintaan: string | null;

  constructor(status: number, galat: Partial<IsiGalat> | undefined) {
    super(galat?.pesan ?? `Permintaan gagal (${status}).`);
    this.name = "ApiError";
    this.status = status;
    this.kode = galat?.kode ?? "GALAT_TIDAK_DIKENAL";
    this.detail = (galat?.detail as Record<string, unknown> | null) ?? null;
    this.idPermintaan = galat?.id_permintaan ?? null;
  }

  /**
   * Untuk VALIDASI_GAGAL. Mengubah detail.isian menjadi { namaIsian: pesan }
   * supaya mudah ditempel ke prop `error` pada komponen Field.
   */
  galatIsian(): Record<string, string> {
    const daftar = (this.detail?.isian as { isian: string; pesan: string }[] | undefined) ?? [];
    return Object.fromEntries(daftar.map((d) => [d.isian, d.pesan]));
  }
}

/** Ubah hasil openapi-fetch menjadi data atau lempar ApiError. */
export function unwrap<T>(res: { data?: T; error?: unknown; response: Response }): T {
  if (res.error !== undefined || !res.response.ok) {
    const body = res.error as { galat?: IsiGalat } | undefined;
    throw new ApiError(res.response.status, body?.galat);
  }
  return res.data as T;
}

/**
 * Teks toast untuk galat yang tidak ditangani khusus:
 * "Terjadi kesalahan. Coba lagi. Kode {id_permintaan}."
 */
export function pesanGalatUmum(e: unknown): string {
  const id =
    e instanceof ApiError
      ? e.idPermintaan
      : e && typeof e === "object" && "idPermintaan" in e
        ? (e.idPermintaan as string | null)
        : null;
  return id ? `Terjadi kesalahan. Coba lagi. Kode ${id}.` : "Terjadi kesalahan. Coba lagi.";
}
