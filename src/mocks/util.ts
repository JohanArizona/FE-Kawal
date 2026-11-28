import { profil } from "./data";

/** Alat bantu bersama untuk semua file di src/mocks/rute. */
export type Peran = keyof typeof profil;

export type Ctx = {
  req: Request;
  params: Record<string, string>;
  query: URLSearchParams;
  peran: Peran | null;
  body: () => Promise<Record<string, unknown>>;
};

export type Handler = (ctx: Ctx) => Response | Promise<Response>;

export const json = (data: unknown, status = 200, headers?: HeadersInit) =>
  new Response(data === null ? null : JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });

export const galat = (status: number, kode: string, pesan: string, detail?: unknown) =>
  json({ galat: { kode, pesan, detail: detail ?? null, id_permintaan: crypto.randomUUID() } }, status);

export const setSesi = (peran: Peran) => [
  `kawal_sesi=mock-${peran}; Path=/; HttpOnly; SameSite=Lax`,
  `kawal_csrf=mock-csrf; Path=/; SameSite=Lax`,
];

export const hapusSesi = [
  "kawal_sesi=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax",
  "kawal_csrf=; Path=/; Max-Age=0; SameSite=Lax",
];

export function denganCookie(res: Response, cookies: string[]) {
  const h = new Headers(res.headers);
  for (const c of cookies) h.append("Set-Cookie", c);
  return new Response(res.body, { status: res.status, headers: h });
}

export const butuhMasuk = (ctx: Ctx, ...boleh: Peran[]) => {
  if (!ctx.peran) return galat(401, "BELUM_MASUK", "Silakan masuk terlebih dahulu.");
  if (boleh.length && !boleh.includes(ctx.peran))
    return galat(403, "AKSES_DITOLAK", "Anda tidak berhak mengakses data ini.");
  return null;
};

/** Satu baris rute mock: [metode, pola path, handler]. Pola memakai :nama untuk parameter. */
export type Rute = [string, string, Handler];
