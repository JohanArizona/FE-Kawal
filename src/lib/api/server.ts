import "server-only";
import createClient from "openapi-fetch";
import { cookies } from "next/headers";
import type { paths } from "./schema";
import { handleMock } from "@/mocks/router";

const API = process.env.API_INTERNAL_URL ?? "https://api.kawal.site";
const MOCK = process.env.API_MOCK === "1";

/**
 * Klien API untuk Server Component dan Route Handler (SSR).
 * Memanggil backend langsung lewat API_INTERNAL_URL dan meneruskan cookie pengguna,
 * jadi halaman yang butuh status masuk tetap tahu siapa penggunanya.
 *
 * Contoh di page.tsx (server):
 *   const api = await apiServer();
 *   const data = unwrap(await api.GET("/api/v1/home"));
 */
export async function apiServer() {
  const jar = await cookies();
  const cookieHeader = jar
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");

  return createClient<paths>({
    baseUrl: MOCK ? "http://mock.local" : API,
    headers: cookieHeader ? { Cookie: cookieHeader } : undefined,
    cache: "no-store",
    fetch: MOCK ? (req: Request) => handleMock(req) : undefined,
  });
}
