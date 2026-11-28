import { beranda, detailPetisi, instansi, kategori, petisi, profil, statistik } from "./data";

/**
 * Backend tiruan untuk mode API_MOCK=1.
 * Dipakai oleh dua jalur yang sama persis:
 *  - peramban: /api/* -> rewrites -> /mock-api/* -> app/mock-api/[...path]/route.ts
 *  - server  : apiServer() memanggil handleMock() langsung
 *
 * Cara menambah endpoint: tambahkan satu baris di `rute` di bawah.
 * Endpoint yang belum ada mock-nya membalas 501 BELUM_ADA_MOCK.
 *
 * Akun dummy:
 *  - Warga  : email apa saja, OTP 123456
 *  - Admin  : admin@kawal.site, sandi apa saja, OTP 123456
 *  - Petugas: email berisi "petugas", sandi apa saja, OTP 123456
 * Atau pilih peran langsung di /dev/peran.
 */

type Peran = keyof typeof profil;

type Ctx = {
  req: Request;
  params: Record<string, string>;
  query: URLSearchParams;
  peran: Peran | null;
  body: () => Promise<Record<string, unknown>>;
};

type Handler = (ctx: Ctx) => Response | Promise<Response>;

const json = (data: unknown, status = 200, headers?: HeadersInit) =>
  new Response(data === null ? null : JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });

export const galat = (status: number, kode: string, pesan: string, detail?: unknown) =>
  json({ galat: { kode, pesan, detail: detail ?? null, id_permintaan: crypto.randomUUID() } }, status);

const setSesi = (peran: Peran) => [
  `kawal_sesi=mock-${peran}; Path=/; HttpOnly; SameSite=Lax`,
  `kawal_csrf=mock-csrf; Path=/; SameSite=Lax`,
];

const hapusSesi = [
  "kawal_sesi=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax",
  "kawal_csrf=; Path=/; Max-Age=0; SameSite=Lax",
];

function denganCookie(res: Response, cookies: string[]) {
  const h = new Headers(res.headers);
  for (const c of cookies) h.append("Set-Cookie", c);
  return new Response(res.body, { status: res.status, headers: h });
}

const butuhMasuk = (ctx: Ctx, ...boleh: Peran[]) => {
  if (!ctx.peran) return galat(401, "BELUM_MASUK", "Silakan masuk terlebih dahulu.");
  if (boleh.length && !boleh.includes(ctx.peran))
    return galat(403, "AKSES_DITOLAK", "Anda tidak berhak mengakses data ini.");
  return null;
};

const rute: [string, string, Handler][] = [
  ["GET", "/api/livez", () => new Response("ok")],
  ["GET", "/api/readyz", () => json({ status: "siap" })],

  ["GET", "/api/v1/categories", () => json({ data: kategori })],
  ["GET", "/api/v1/agencies", () => json({ data: instansi })],
  ["GET", "/api/v1/stats", () => json(statistik)],
  ["GET", "/api/v1/home", () => json(beranda)],

  [
    "GET",
    "/api/v1/petitions",
    ({ query }) => {
      const q = (query.get("q") ?? "").toLowerCase();
      const cat = query.get("category");
      const ag = query.get("agency");
      const st = query.get("status");
      const sort = query.get("sort") ?? "newest";
      const page = Math.max(1, Number(query.get("page") ?? 1));
      const per = Math.min(50, Math.max(1, Number(query.get("per_page") ?? 12)));
      let data = petisi.filter(
        (p) =>
          (!q || p.judul.toLowerCase().includes(q)) &&
          (!cat || p.kategori.kode === cat) &&
          (!ag || p.instansi.kode === ag) &&
          (!st || p.status === st),
      );
      if (sort === "most_supported") data = [...data].sort((a, b) => b.jumlah_dukungan - a.jumlah_dukungan);
      if (sort === "closing_soon")
        data = [...data].sort((a, b) => (a.tanggal_tutup ?? "").localeCompare(b.tanggal_tutup ?? ""));
      return json({
        data: data.slice((page - 1) * per, page * per),
        meta: { total: data.length, halaman: page, ukuran: per },
      });
    },
  ],

  [
    "GET",
    "/api/v1/petitions/:number",
    ({ params, peran }) => {
      const p = petisi.find((x) => x.nomor === params.number);
      if (!p) return galat(404, "TIDAK_DITEMUKAN", "Petisi tidak ditemukan.");
      const d = detailPetisi(p);
      if (peran === "warga" && p.nomor === "KWL-2026-000377") {
        d.dukungan_saya = { tanggal: "2026-10-12T03:14:00Z", terima_kabar: true };
      }
      return json(d);
    },
  ],

  ["GET", "/api/v1/auth/me", (ctx) => butuhMasuk(ctx) ?? json(profil[ctx.peran!])],
  ["POST", "/api/v1/auth/logout", () => denganCookie(new Response(null, { status: 204 }), hapusSesi)],
  ["POST", "/api/v1/auth/otp/send", () => json({ pesan: "Jika email terdaftar, kode sudah dikirim." }, 202)],
  [
    "POST",
    "/api/v1/auth/otp/verify",
    async ({ body }) => {
      const b = await body();
      if (b.kode !== "123456") return galat(401, "OTP_SALAH", "Kode OTP salah.", { sisa_percobaan: 2 });
      return denganCookie(json(profil.warga), setSesi("warga"));
    },
  ],
  [
    "POST",
    "/api/v1/staff/login",
    async ({ body }) => {
      const b = await body();
      if (!b.email || !b.sandi) return galat(401, "KREDENSIAL_SALAH", "Email atau sandi salah.");
      return json({ pesan: "Kode verifikasi sudah dikirim ke email Anda." }, 202);
    },
  ],
  [
    "POST",
    "/api/v1/staff/otp",
    async ({ body }) => {
      const b = await body();
      if (b.kode !== "123456") return galat(401, "OTP_SALAH", "Kode OTP salah.", { sisa_percobaan: 2 });
      const peran: Peran = String(b.email).includes("petugas") ? "petugas" : "admin";
      return denganCookie(json(profil[peran]), setSesi(peran));
    },
  ],
];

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
    `Mock untuk ${req.method} ${path} belum dibuat. Tambahkan di src/mocks/router.ts.`,
  );
}
