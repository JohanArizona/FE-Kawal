"use client";

import { ApiError } from "@/lib/api/errors";

const tunggu = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Jalankan aksi ber-Idempotency-Key. Bila server membalas IDEMPOTENCY_SEDANG_DIPROSES
 * (permintaan dengan kunci yang sama masih berjalan), tunggu lalu ulangi dengan kunci yang SAMA.
 */
export async function denganUlang<T>(aksi: () => Promise<T>, kali = 3): Promise<T> {
  for (let coba = 0; ; coba++) {
    try {
      return await aksi();
    } catch (e) {
      if (e instanceof ApiError && e.kode === "IDEMPOTENCY_SEDANG_DIPROSES" && coba < kali) {
        await tunggu(800);
        continue;
      }
      throw e;
    }
  }
}
