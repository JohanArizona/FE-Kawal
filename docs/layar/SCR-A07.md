# SCR-A07 dan A08 · Kelola dan Form Akun Petugas

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 2 | `johan` | 4 | `/admin/petugas, /admin/petugas/baru, /admin/petugas/[id]` | FR-53 |

**File yang dikerjakan:** `src/app/admin/(panel)/petugas/*`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-A07 · Kelola Akun Petugas: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=266-2061  (node `266:2061`)
- SCR-A08 · Form Akun Petugas: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=266-2219  (node `266:2219`)

## Isi layar

- A07: tabel nama, email, instansi, status; tombol Tambah, Ubah, Nonaktifkan, Kirim Ulang Undangan
- A08: nama, email, instansi, jabatan

## Aturan dan perilaku

- Konfirmasi (Modal) sebelum menonaktifkan.
- Email unik.
- Tidak ada GET per id: ambil dari daftar atau kirim data lewat state.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- Toast "Undangan aktivasi dikirim ulang" dan "Akun petugas dinonaktifkan"
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `GET /api/v1/admin/officers`
Daftar akun petugas instansi
Parameter:
- query `agency`: string — Filter kode instansi.
- query `status`: string — Filter status akun (`aktif`, `nonaktif`, `belum_aktif`).
- query `after`: string — Kursor dari `meta.kursor_berikut`.
- query `limit`: integer — Jumlah item per halaman (1..=50, baku 20).
Respons:
- `200` Daftar akun petugas instansi → `HalamanPetugasAdminDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK: khusus Admin
- `422` VALIDASI_GAGAL
- `500` GALAT_INTERNAL

#### `POST /api/v1/admin/officers`
Undang petugas instansi baru
Body `application/json` → `UndangPetugasDto`:
- `email`: string — Alamat email petugas.
- `instansi`: string — Kode instansi tujuan.
- `nama`: string — Nama lengkap petugas.
Respons:
- `201` Akun petugas dibuat dan email undangan diantrekan → `PetugasDiundangDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `409` EMAIL_SUDAH_TERDAFTAR
- `422` VALIDASI_GAGAL
- `500` GALAT_INTERNAL

#### `PATCH /api/v1/admin/officers/{id}`
Ubah data atau status petugas
Parameter:
- path `id` (wajib): string — Id akun petugas
Body `application/json` → `UbahPetugasDto`:
- `instansi`?: string | null — Kode instansi baru, opsional.
- `nama`?: string | null — Nama baru, opsional.
- `status`?: string | null — Status baru (`aktif` atau `nonaktif`), opsional.
Respons:
- `200` Data petugas diperbarui → `ButirPetugasAdminDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` TIDAK_DITEMUKAN
- `422` VALIDASI_GAGAL
- `500` GALAT_INTERNAL

#### `POST /api/v1/admin/officers/{id}/invitation`
Kirim ulang undangan petugas belum aktif
Parameter:
- path `id` (wajib): string — Id akun petugas
Respons:
- `204` Undangan baru dikirim dan token lama dicabut
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` TIDAK_DITEMUKAN
- `409` TRANSISI_TIDAK_SAH: akun bukan belum_aktif
- `500` GALAT_INTERNAL

### Skema data

**`HalamanPetugasAdminDto`** — Halaman daftar petugas Admin.
- `data`: ButirPetugasAdminDto[] — Daftar petugas.
- `meta`: MetaKursorDto — Metadata kursor.

**`ButirPetugasAdminDto`** — Satu butir akun petugas pada daftar Admin (`GET /api/v1/admin/officers`).
- `dibuat_pada`: string — Waktu akun dibuat (RFC 3339).
- `diubah_pada`: string — Waktu terakhir diubah (RFC 3339).
- `email`: string — Alamat email resmi petugas.
- `id`: string — Id pengguna petugas.
- `instansi`: InstansiDto — Instansi petugas.
- `nama`: string — Nama lengkap petugas.
- `status`: string — Status akun (`belum_aktif`, `aktif`, `nonaktif`).

**`InstansiDto`** — Satu instansi.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`MetaKursorDto`** — Metadata paginasi berbasis kursor.
- `kursor_berikut`?: string | null — Kursor untuk mengambil halaman berikutnya, atau `null` bila halaman terakhir.

**`UndangPetugasDto`** — Badan permintaan undang petugas baru (`POST /api/v1/admin/officers`, FR-53).
- `email`: string — Alamat email petugas.
- `instansi`: string — Kode instansi tujuan.
- `nama`: string — Nama lengkap petugas.

**`PetugasDiundangDto`** — Respons undangan petugas baru berhasil dikirim (`201 Created`).
- `id`: string — Id akun petugas baru (status `belum_aktif`).

**`UbahPetugasDto`** — Badan permintaan ubah akun petugas (`PATCH /api/v1/admin/officers/{id}`, FR-53).
- `instansi`?: string | null — Kode instansi baru, opsional.
- `nama`?: string | null — Nama baru, opsional.
- `status`?: string | null — Status baru (`aktif` atau `nonaktif`), opsional.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-A07.md.
Kerjakan SCR-A07 dan A08 (Kelola dan Form Akun Petugas) di branch johan sesuai brief itu.
Ambil desain dari Figma node 266:2061 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-a07): ...". Jangan tambahkan baris Co-Authored-By.
```
