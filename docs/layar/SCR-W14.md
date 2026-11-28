# SCR-W14 · Dukungan Awal (dibuka teman)

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 2 | `johan` | 2 | `/d/[token]` | FR-22 |

**File yang dikerjakan:** `src/app/(warga)/d/[token]/page.tsx`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-W14 · Dukungan Awal (Dibuka Teman): https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=260-1514  (node `260:1514`)
- Mobile W14: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=273-1459  (node `273:1459`)

## Isi layar

- Ringkasan petisi Draf
- Hitungan pendukung awal
- Tombol Dukung

## Aturan dan perilaku

- Guest yang membuka tautan diarahkan proxy ke /masuk dengan lanjut kembali ke sini (laporan menyebut MOD-01, perilaku proxy sudah setara).
- Pembuat melihat pesan tidak bisa mendukung petisi sendiri (PEMBUAT_TIDAK_BOLEH).
- POST initial-supports wajib Idempotency-Key.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- PENDUKUNG_AWAL_PENUH (21)
- PEMBUAT_TIDAK_BOLEH
- TIDAK_DITEMUKAN (token salah atau kedaluwarsa)
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `GET /api/v1/petitions/drafts/{token}`
Ringkasan draf petisi lewat tautan pribadi
Parameter:
- path `token` (wajib): string — Token draf 32 karakter
Respons:
- `200` Ringkasan draf tanpa identitas pembuat → `RingkasanDrafDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK
- `404` TIDAK_DITEMUKAN: token tidak dikenal atau bukan draf
- `429` BATAS_LAJU
- `500` GALAT_INTERNAL

#### `POST /api/v1/petitions/drafts/{token}/initial-supports`
Berikan dukungan awal pada draf petisi
Parameter:
- path `token` (wajib): string — Token draf 32 karakter
- header `Idempotency-Key` (wajib): string — Kunci idempotensi UUID
Respons:
- `201` Dukungan awal dicatat → `HasilDukungAwalDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` TIDAK_DITEMUKAN
- `409` PEMBUAT_TIDAK_BOLEH, PENDUKUNG_AWAL_PENUH, SUDAH_MENDUKUNG, PETISI_TIDAK_MENERIMA_DUKUNGAN, atau KUNCI_IDEMPOTEN_BENTROK
- `422` VALIDASI_GAGAL: Idempotency-Key hilang atau bukan UUID
- `429` BATAS_LAJU
- `500` GALAT_INTERNAL

### Skema data

**`RingkasanDrafDto`** — Ringkasan draf petisi tanpa identitas pembuat (FR-21, FR-22, BR-16).
`Debug` tidak memuat `gambar` karena tautannya menyertakan `token_draf`.
- `gambar`: string[] — Daftar tautan gambar draf (`/api/v1/files/{id}?token=...`).
- `instansi`: InstansiDto — Instansi tujuan.
- `isi`: string — Isi petisi.
- `judul`: string — Judul petisi.
- `jumlah_pendukung_awal`: integer — Jumlah pendukung awal saat ini.
- `kategori`: KategoriDto — Kategori isu.
- `kedaluwarsa_pada`: string — Batas waktu pengumpulan pendukung awal (30 hari sejak dibuat).
- `maksimal`: integer — Maksimal pendukung awal (21).
- `minimal`: integer — Minimal pendukung awal agar masuk pemeriksaan (5).
- `status`: string — Status saat ini (`draf` atau `menunggu_pemeriksaan`).

**`InstansiDto`** — Satu instansi.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`KategoriDto`** — Satu kategori isu.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`HasilDukungAwalDto`** — Hasil pemberian dukungan awal (FR-22).
- `jumlah_pendukung_awal`: integer — Jumlah pendukung awal setelah penambahan.
- `status`: string — Status petisi (`draf` atau `menunggu_pemeriksaan`).

## Mock

Tambahkan mock untuk endpoint di atas yang membalas 501 BELUM_ADA_MOCK. Tulis di `src/mocks/rute/akun.ts`, `warga.ts`, atau `admin.ts`. Bentuk data harus mengikuti skema di atas.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-W14.md.
Kerjakan SCR-W14 (Dukungan Awal (dibuka teman)) di branch johan sesuai brief itu.
Ambil desain dari Figma node 260:1514 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-w14): ...". Jangan tambahkan baris Co-Authored-By.
```
