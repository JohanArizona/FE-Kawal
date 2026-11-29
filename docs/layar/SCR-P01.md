# SCR-P01 · Aktivasi Akun Petugas

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 1 | `rahma` | 4 | `/instansi/aktivasi?token=` | FR-10 |

**File yang dikerjakan:** `src/app/instansi/(auth)/aktivasi/page.tsx`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-P01 · Aktivasi Akun: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=264-1744  (node `264:1744`)
- SCR-P00 · Surel Undangan (referensi saja): https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=322-3456  (node `322:3456`)

## Isi layar

- Nama dan instansi (terkunci)
- Kata sandi baru dan ulangi
- Indikator kekuatan sandi

## Aturan dan perilaku

- Sebelum form tampil, panggil `GET /api/v1/staff/activate?token=` (di Server Component). Nama dan instansi dari `InfoUndanganDto` ditampilkan sebagai isian terkunci; email boleh ditampilkan sebagai keterangan.
- Bila token tidak ada di URL atau `GET` membalas `TOKEN_TIDAK_SAH`, form sandi tidak ditampilkan. Ganti dengan pesan bahwa tautan undangan tidak sah atau kedaluwarsa dan minta undangan ulang ke Admin Kawal.
- Sandi minimal 12 karakter berisi huruf dan angka. Validasi di klien sebelum kirim.
- P00 adalah email, bukan halaman web. Tidak perlu dibuat.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- TOKEN_TIDAK_SAH (dari `GET` saat halaman dibuka, atau dari `POST` saat kirim): pesan tautan undangan tidak sah atau kedaluwarsa, minta undangan ulang ke Admin
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `GET /api/v1/staff/activate`
Periksa token undangan dan baca data petugas untuk aktivasi
Parameter:
- query `token` (wajib): string — Token undangan dari tautan email.
Respons:
- `200` Data undangan petugas yang masih sah → `InfoUndanganDto`
- `400` TOKEN_TIDAK_SAH: token tidak dikenal, sudah dipakai, atau kedaluwarsa
- `429` BATAS_LAJU
- `500` GALAT_INTERNAL

#### `POST /api/v1/staff/activate`
Aktivasi petugas: token undangan dan sandi baru
Body `application/json` → `AktivasiDto`:
- `sandi`: string — Kata sandi baru: minimal 12 karakter, memuat huruf dan angka.
- `token`: string — Token undangan dari tautan email.
Respons:
- `204` Akun aktif; petugas dapat masuk dengan sandi baru
- `400` TOKEN_TIDAK_SAH: token tidak dikenal, sudah dipakai, atau kedaluwarsa
- `422` VALIDASI_GAGAL: sandi kurang dari 12 karakter atau tanpa huruf dan angka
- `429` BATAS_LAJU
- `500` GALAT_INTERNAL

### Skema data

**`InfoUndanganDto`** — Informasi undangan aktivasi petugas untuk mengisi kolom terkunci di `SCR-P01`.
- `nama`: string — Nama lengkap petugas yang diundang.
- `email`: string — Alamat email petugas.
- `instansi`: InstansiDto — Instansi penugasan petugas.
- `kedaluwarsa_pada`: string — Waktu kedaluwarsa tautan undangan (RFC 3339).

**`InstansiDto`** — Satu instansi.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`AktivasiDto`** — Permintaan aktivasi petugas. `Debug` manual: tanpa token dan sandi.
- `sandi`: string — Kata sandi baru: minimal 12 karakter, memuat huruf dan angka.
- `token`: string — Token undangan dari tautan email.

## Mock

Tambahkan mock untuk endpoint di atas yang membalas 501 BELUM_ADA_MOCK. Tulis di `src/mocks/rute/publik.ts` atau `src/mocks/rute/instansi.ts`. Bentuk data harus mengikuti skema di atas.

## Kriteria selesai

- [ ] Tampilan sesuai frame web (1440) dan frame seluler (390) di Figma. Seluler dirancang sendiri sesuai frame Revisi · Mobile, bukan desktop yang dikecilkan.
- [ ] Hanya memakai komponen `@/components/ui` dan token di `globals.css`. Tidak ada warna hex, ukuran font, atau radius yang ditulis manual.
- [ ] Semua keadaan di bagian Keadaan ada dan bisa dicoba di mode mock.
- [ ] Galat API ditangani lewat `ApiError.kode`. Galat tak terduga menampilkan toast "Terjadi kesalahan. Coba lagi. Kode {id_permintaan}."
- [ ] Teks antarmuka berbahasa Indonesia sama persis dengan Figma dan mikrokopi laporan.
- [ ] Aksesibilitas: setiap isian punya label, gambar punya alt, tombol ikon punya `label`, fokus terlihat, semua aksi bisa dengan keyboard.
- [ ] `npm run lint` dan `npm run typecheck` lolos. Halaman dicek di `npm run dev` dengan `API_MOCK=1`.

## Prompt untuk Claude Code

```
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-P01.md.
Kerjakan SCR-P01 (Aktivasi Akun Petugas) di branch rahma sesuai brief itu.
Ambil desain dari Figma node 264:1744 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-p01): ...". Jangan tambahkan baris Co-Authored-By.
```
