import "server-only";
import { cache } from "react";
import { unwrap } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";

/** GET /api/v1/home sekali per render, dipakai bersama oleh hero dan bagian Sedang dikawal. */
export const ambilBeranda = cache(async () => {
  const api = await apiServer();
  return unwrap(await api.GET("/api/v1/home"));
});
