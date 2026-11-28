# SCR-W01 · Daftar (Data Diri)

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 2 | `johan` | 1 | `/daftar` | FR-01, FR-02 |

**File yang dikerjakan:** `src/app/(akun)/daftar/page.tsx dan src/components/akun/*`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-W01 · Daftar: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=259-964  (node `259:964`)
- Mobile W01: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=272-983  (node `272:983`)

## Isi layar

- Stepper 4 tahap (Data diri, KTP-el, Swafoto, OTP) memakai `<Stepper>`
- Isian NIK, nama sesuai KTP-el, tanggal lahir, jenis kelamin (L/P), email
- Centang syarat dan kebijakan privasi (`persetujuan`)
- Tombol Lanjut

## Aturan dan perilaku

- Validasi NIK di klien saat isian kehilangan fokus: 16 digit angka.
- Simpan `id_pendaftaran` (berlaku 30 menit) dan email di sessionStorage untuk langkah berikutnya.
- NIK_TERDAFTAR: tampilkan pesan dengan tautan Masuk.
- Petakan VALIDASI_GAGAL ke isian memakai `e.galatIsian()`.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- NIK_FORMAT_SALAH
- NIK_TIDAK_COCOK
- NIK_TERDAFTAR
- EMAIL_TERPAKAI
- BATAS_LAJU (10 per jam)
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `POST /api/v1/auth/register`
Pendaftaran langkah 1: data diri
Body `application/json` → `DaftarDto`:
- `email`: string — Alamat email.
- `jenis_kelamin`: JenisKelaminDto — Jenis kelamin: `L` atau `P`.
- `nama`: string — Nama sesuai KTP.
- `nik`: string — NIK 16 digit.
- `persetujuan`: boolean — Persetujuan pemrosesan data pribadi; wajib `true`.
- `tanggal_lahir`: string — Tanggal lahir (`YYYY-MM-DD`).
Respons:
- `201` Pendaftaran dibuat; berlaku 30 menit → `PendaftaranDto`
- `409` NIK_TERDAFTAR atau EMAIL_TERPAKAI
- `422` VALIDASI_GAGAL, NIK_FORMAT_SALAH, atau NIK_TIDAK_COCOK
- `429` BATAS_LAJU atau VERIFIKASI_TERKUNCI (NIK sedang terkunci)
- `500` GALAT_INTERNAL

### Skema data

**`DaftarDto`** — Langkah 1 pendaftaran: data diri. `Debug` manual: tanpa NIK dan email.
- `email`: string — Alamat email.
- `jenis_kelamin`: JenisKelaminDto — Jenis kelamin: `L` atau `P`.
- `nama`: string — Nama sesuai KTP.
- `nik`: string — NIK 16 digit.
- `persetujuan`: boolean — Persetujuan pemrosesan data pribadi; wajib `true`.
- `tanggal_lahir`: string — Tanggal lahir (`YYYY-MM-DD`).

**`JenisKelaminDto`** — Jenis kelamin menurut KTP.
- enum: L, P

**`PendaftaranDto`** — Pendaftaran yang berhasil dibuat.
- `id_pendaftaran`: string — Id pendaftaran; dipakai di URL langkah berikutnya.
- `kedaluwarsa_pada`: string — Waktu pendaftaran kedaluwarsa (30 menit sejak dibuat).

## Mock

Tambahkan mock POST /auth/register yang membalas id_pendaftaran.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-W01.md.
Kerjakan SCR-W01 (Daftar (Data Diri)) di branch johan sesuai brief itu.
Ambil desain dari Figma node 259:964 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-w01): ...". Jangan tambahkan baris Co-Authored-By.
```
