import { ruteAdmin } from "./rute/admin";
import { ruteAkun } from "./rute/akun";
import { ruteInstansi } from "./rute/instansi";
import { rutePublik } from "./rute/publik";
import { ruteWarga } from "./rute/warga";
import { galat, type Peran } from "./util";

/**
 * Backend tiruan untuk mode API_MOCK=1.
 * Dipakai oleh dua jalur yang sama persis:
 *  - peramban: /api/* -> rewrites -> /mock-api/* -> app/mock-api/[...path]/route.ts
 *  - server  : apiServer() memanggil handleMock() langsung
 *
 * Cara menambah endpoint: tambahkan satu baris di file area yang sesuai di src/mocks/rute/
 * (publik dan instansi milik FE 1, akun, warga, dan admin milik FE 2) supaya tidak saling konflik.
 * Endpoint yang belum ada mock-nya membalas 501 BELUM_ADA_MOCK.
 *
 * Akun dummy:
 *  - Warga  : email apa saja, OTP 123456
 *  - Admin  : admin@kawal.site, sandi apa saja, OTP 123456
 *  - Petugas: email berisi "petugas", sandi apa saja, OTP 123456
 * Atau pilih peran langsung di /dev/peran.
 */

export { galat };

const rute = [...rutePublik, ...ruteAkun, ...ruteWarga, ...ruteAdmin, ...ruteInstansi];

function cocok(pola: string, path: string) {
  const a = pola.split("/");
  const b = path.split("/");
  if (a.length !== b.length) return null;
  const params: Record<string, string> = {};
  for (let n = 0; n < a.length; n++) {
    if (a[n].startsWith(":")) params[a[n].slice(1)] = decodeURIComponent(b[n]);
    else if (a[n] !== b[n]) return null;
  }
  return params;
}

function bacaPeran(req: Request): Peran | null {
  const cookie = req.headers.get("cookie") ?? "";
  const m = cookie.match(/(?:^|;\s*)kawal_sesi=mock-(warga|admin|petugas)/);
  return (m?.[1] as Peran) ?? null;
}

export async function handleMock(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/mock-api/, "/api").replace(/\/$/, "");

  // Rute statis didahulukan supaya /petitions/responded tidak tertangkap /petitions/:number
  const urut = [...rute].sort((x, y) => Number(x[1].includes(":")) - Number(y[1].includes(":")));

  for (const [method, pola, handler] of urut) {
    if (method !== req.method) continue;
    const params = cocok(pola, path);
    if (!params) continue;
    // Jeda kecil supaya status memuat ikut teruji
    await new Promise((r) => setTimeout(r, 150));
    return handler({
      req,
      params,
      query: url.searchParams,
      peran: bacaPeran(req),
      body: async () => {
        try {
          return (await req.clone().json()) as Record<string, unknown>;
        } catch {
          return {};
        }
      },
    });
  }

  return galat(
    501,
    "BELUM_ADA_MOCK",
    `Mock untuk ${req.method} ${path} belum dibuat. Tambahkan di src/mocks/rute/<area>.ts.`,
  );
}
