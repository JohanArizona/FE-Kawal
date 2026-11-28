# Kawal Web

Frontend Kawal, sistem petisi resmi pemerintah. Next.js 16 (App Router), TypeScript, Tailwind CSS 4.

- Produksi: https://kawal.site (API: https://api.kawal.site)
- Desain: Figma "Kawal", halaman **Revisi · Web**, **Revisi · Mobile**, dan **Revisi · Design System**
- Kontrak API: `openapi/openapi.json` (salinan dari repo BE-Kawal `docs/openapi.json`)

## 1. Persiapan komputer (sekali saja)

1. **Node.js 22 LTS** dari https://nodejs.org. Cek dengan `node -v` (harus v22.x).
2. **Git** dari https://git-scm.com. Lalu atur identitas commit sesuai akun GitHub:
   ```bash
   git config --global user.name "Nama Kamu"
   git config --global user.email "email-akun-github@contoh.com"
   ```
3. **VS Code**, lalu pasang ekstensi yang disarankan saat membuka folder ini
   (ESLint, Prettier, Tailwind CSS IntelliSense).

## 2. Menjalankan proyek

```bash
git clone https://github.com/JohanArizona/FE-Kawal.git
cd FE-Kawal
git checkout johan          # FE 1 pakai: git checkout rahma
npm install
```

Salin pengaturan lingkungan:

```bash
cp .env.example .env.local      # macOS / Linux / Git Bash
copy .env.example .env.local    # Command Prompt Windows
```

Jalankan:

```bash
npm run dev
```

Buka http://localhost:3000. Halaman bantu:

| Alamat          | Isi                                                               |
| --------------- | ----------------------------------------------------------------- |
| `/dev/komponen` | Katalog semua komponen beserta cara pakainya                      |
| `/dev/peran`    | Ganti peran (Warga, Admin, Petugas) tanpa login, khusus mode mock |

## 3. Mode mock dan backend sungguhan

Atur di `.env.local`:

| Pengaturan   | Arti                                                                     |
| ------------ | ------------------------------------------------------------------------ |
| `API_MOCK=1` | Semua `/api/*` dilayani data dummy di `src/mocks`. Tidak butuh backend.  |
| `API_MOCK=0` | `/api/*` diteruskan ke `API_INTERNAL_URL` (produksi atau backend lokal). |

Akun dummy (mode mock): warga memakai email apa saja dengan OTP `123456`. Admin memakai `admin@kawal.site`, dan petugas memakai email yang berisi kata `petugas`, sandi apa saja, OTP `123456`.

Endpoint yang belum punya mock membalas `501 BELUM_ADA_MOCK`. Tambahkan satu baris di `src/mocks/router.ts`, dengan data dummy di `src/mocks/data.ts` yang bertipe sesuai skema.

Setelah mengubah `.env.local`, hentikan lalu jalankan ulang `npm run dev`.

## 4. Struktur folder

```
src/
  app/
    (publik)/        Beranda, cari, detail petisi, ditanggapi, ditolak, info. Guest dan Warga.
    (warga)/         Buat petisi, area /saya, dukungan. Wajib masuk sebagai warga.
    (akun)/          Daftar dan Masuk warga.
    admin/(auth)/    Masuk, OTP, sandi admin.     admin/(panel)/     Panel admin.
    instansi/(auth)/ Aktivasi, masuk, OTP petugas. instansi/(panel)/ Panel petugas.
    dev/             Katalog komponen dan pilih peran.
    mock-api/        Backend tiruan untuk mode mock.
    globals.css      Token desain (warna, radius, gaya teks) dari Figma.
  components/
    ui/              Komponen dasar bersama. Impor dari "@/components/ui".
    layout/          Nav, Footer, Logo, Placeholder.
    petisi/          Komponen khusus petisi (PetitionCard).
  lib/
    api/client.ts    Klien API untuk komponen klien. CSRF otomatis.
    api/server.ts    Klien API untuk Server Component. Cookie diteruskan.
    api/errors.ts    ApiError dan unwrap().
    api/schema.d.ts  Tipe hasil generate dari OpenAPI. Jangan diedit manual.
    auth.ts          getProfil() dan wajibPeran().
    format.ts        Format angka dan tanggal WIB.
    status.ts        Label status petisi.
  mocks/             Data dummy dan router mock.
  proxy.ts           Arahkan ke halaman Masuk bila belum punya sesi.
```

Setiap layar sudah punya rute. Isinya masih `<Placeholder>` yang menyebut kode layar, pemilik, dan endpoint yang dipakai. Ganti seluruh isi `page.tsx` saat mulai mengerjakan layar itu.

## 5. Cara memanggil API

**Di Server Component** (halaman yang datanya bisa diambil saat render):

```tsx
import { apiServer } from "@/lib/api/server";
import { unwrap } from "@/lib/api/errors";

export default async function Page() {
  const api = await apiServer();
  const data = unwrap(await api.GET("/api/v1/petitions", { params: { query: { q: "usia" } } }));
  return <pre>{data.meta.total}</pre>;
}
```

**Di komponen klien** (form, tombol aksi):

```tsx
"use client";
import { api, kunciIdempotensi } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";

try {
  const hasil = unwrap(
    await api.POST("/api/v1/petitions/{id}/supports", {
      params: { path: { id }, header: kunciIdempotensi() },
      body: { terima_kabar: true },
    }),
  );
} catch (e) {
  if (e instanceof ApiError && e.kode === "SUDAH_MENDUKUNG") {
    // tampilkan keadaan sudah mendukung
  }
}
```

Aturan penting dari Dokumentasi Integrasi API:

- Peramban selalu memanggil `/api/v1/...` (same-origin), bukan `api.kawal.site` langsung.
- Header `X-CSRF-Token` ditambahkan otomatis oleh `api` untuk POST, PUT, PATCH, DELETE.
- `Idempotency-Key` wajib pada dukungan, dukungan awal, setujui/tolak pemeriksaan, dan terbitkan tanggapan. Buat satu kunci per aksi dengan `kunciIdempotensi()`.
- Pilih tampilan galat dari `e.kode`. `e.pesan` sudah berbahasa Indonesia. Untuk `VALIDASI_GAGAL`, `e.galatIsian()` memberi `{ isian: pesan }` untuk prop `error` di `<Input>`.
- Waktu dari API dalam UTC. Tampilkan lewat `formatTanggal()` atau `formatTanggalJam()` (WIB).
- Isi petisi dan komentar adalah teks polos. Jangan pakai `dangerouslySetInnerHTML`.

**Memperbarui tipe saat backend berubah:** salin `docs/openapi.json` terbaru dari repo BE-Kawal ke `openapi/openapi.json`, lalu jalankan `npm run api:types`.

## 6. Aturan main tim

**Branch**

| Branch  | Pemilik      | Isi                                              |
| ------- | ------------ | ------------------------------------------------ |
| `main`  | bersama      | Versi yang sudah direview. Jangan push langsung. |
| `rahma` | FE 1 (Rahma) | Fondasi, layar publik, info, petugas             |
| `johan` | FE 2 (Johan) | Akun, pengajuan, dukung, diskusi, asisten, admin |

**Alur harian**

```bash
git checkout johan            # atau rahma
git pull origin main          # ambil perubahan terbaru dari main dulu
# ... kerjakan ...
git add .
git commit -m "feat(scr-w08): form buat petisi"
git push origin johan
```

Lalu buka Pull Request `johan → main` (atau `rahma → main`). Pemilik branch lain mereview sebelum merge. CI harus hijau.

**Format pesan commit:** `feat(scr-xxx): ...` untuk layar baru, `fix(...)` untuk perbaikan, `chore: ...` untuk konfigurasi.

**Komponen bersama** di `src/components/ui` dan token di `globals.css` dipegang FE 1. FE 2 yang butuh komponen baru atau perubahan, minta lewat issue atau PR kecil terpisah supaya tidak bentrok.

**Gaya:** jangan menulis warna hex langsung. Pakai token, misalnya `bg-brand`, `text-fg-secondary`, `border-line`, `rounded-md`, `text-h2`. Seluler dirancang sendiri sesuai frame Revisi · Mobile, bukan desktop yang dikecilkan.

## 7. Pembagian layar

| Kode                    | Layar                                         | Rute                                   | Pemilik |
| ----------------------- | --------------------------------------------- | -------------------------------------- | ------- |
| SCR-G01                 | Beranda                                       | `/`                                    | FE 1    |
| SCR-W00                 | Beranda Warga · Linimasa                      | `/` (setelah masuk)                    | FE 1    |
| SCR-G02                 | Hasil Pencarian                               | `/petisi`                              | FE 1    |
| SCR-G03, W06, W06b, G07 | Detail Petisi (semua keadaan)                 | `/petisi/[nomor]`                      | FE 1    |
| SCR-G05                 | Petisi Ditanggapi                             | `/ditanggapi`                          | FE 1    |
| SCR-G06                 | Petisi Ditolak                                | `/ditolak`                             | FE 1    |
| SCR-I01 sampai I10      | Halaman info                                  | `/info/[slug]`                         | FE 1    |
| SCR-P01 sampai P08      | Panel Petugas                                 | `/instansi/...`                        | FE 1    |
| SCR-W01 sampai W05      | Daftar, KTP, swafoto, OTP, Masuk              | `/daftar/...`, `/masuk`                | FE 2    |
| MOD-01, MOD-02, SCR-W07 | Alur dukung                                   | modal + `/petisi/[nomor]/terima-kasih` | FE 2    |
| SCR-W08                 | Form Buat Petisi                              | `/buat`                                | FE 2    |
| SCR-W09                 | Pendukung Awal                                | `/saya/petisi/[id]/pendukung-awal`     | FE 2    |
| SCR-W10 sampai W13      | Petisi saya, dukungan, notifikasi, pengaturan | `/saya/...`                            | FE 2    |
| SCR-W14                 | Dukungan Awal (dibuka teman)                  | `/d/[token]`                           | FE 2    |
| Diskusi warga           | Komentar di detail petisi                     | komponen di `/petisi/[nomor]`          | FE 2    |
| SCR-G04, OVL-03         | Asisten Petisi                                | panel di `/petisi/[nomor]`             | FE 2    |
| SCR-A01 sampai A10      | Panel Admin                                   | `/admin/...`                           | FE 2    |

## 8. Perintah

| Perintah            | Fungsi                                          |
| ------------------- | ----------------------------------------------- |
| `npm run dev`       | Server pengembangan di http://localhost:3000    |
| `npm run build`     | Build produksi                                  |
| `npm run lint`      | Cek ESLint                                      |
| `npm run typecheck` | Cek TypeScript                                  |
| `npm run format`    | Rapikan kode dengan Prettier                    |
| `npm run api:types` | Generate ulang tipe dari `openapi/openapi.json` |
