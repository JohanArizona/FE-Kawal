# SCR-A01, A02, A09, A09b · Masuk, OTP, dan Sandi Staf

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 2 | `johan` | 3 | `/admin/masuk, /admin/otp, /admin/lupa-sandi, /admin/atur-sandi` | FR-09, FR-12 |

**File yang dikerjakan:** `src/app/admin/(auth)/* dan src/components/staf/*`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-A01 · Masuk Admin: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=264-1595  (node `264:1595`)
- SCR-A02 · Verifikasi OTP Admin: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=264-1640  (node `264:1640`)
- SCR-A09 · Atur Ulang Kata Sandi: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=264-1682  (node `264:1682`)
- SCR-A09b · Kata Sandi Baru: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=308-3160  (node `308:3160`)

## Isi layar

- A01: email, kata sandi, tautan Lupa kata sandi
- A02: 6 kotak kode, kirim ulang
- A09: Langkah 1 dari 2, isian email, Kirim tautan
- A09b: Langkah 2 dari 2, sandi baru dan ulangi, Simpan kata sandi

## Aturan dan perilaku

- Buat komponen yang bisa dipakai FE 1 untuk Petugas: `FormMasukStaf`, `FormOtpStaf`, `FormLupaSandi` di `src/components/staf/` dengan prop `beranda` ("/admin" atau "/instansi") dan `dasar` ("/admin" atau "/instansi").
- Lupa sandi selalu 202, tampilkan pesan netral.
- Sandi baru minimal 12 karakter berisi huruf dan angka. Tautan email berlaku 30 menit.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- KREDENSIAL_SALAH
- AKUN_TERKUNCI (30 menit)
- OTP_SALAH
- TOKEN_TIDAK_SAH
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `POST /api/v1/staff/login`
Masuk staf langkah 1: email dan sandi
Body `application/json` → `MasukStafDto`:
- `email`: string — Alamat email staf.
- `sandi`: string — Kata sandi.
Respons:
- `202` Sandi benar; kode verifikasi dikirim ke email → `PesanDto`
- `401` KREDENSIAL_SALAH: email atau sandi salah (juga untuk email yang bukan staf)
- `403` AKSES_DITOLAK: akun tidak aktif
- `422` VALIDASI_GAGAL: email tidak sah
- `423` AKUN_TERKUNCI: 5 sandi salah, terkunci 30 menit (detail.sampai)
- `429` BATAS_LAJU, OTP_TERLALU_CEPAT, atau OTP_TERKUNCI
- `500` GALAT_INTERNAL

#### `POST /api/v1/staff/otp`
Masuk staf langkah 2: verifikasi OTP dan mulai sesi
Body `application/json` → `OtpStafDto`:
- `email`: string — Alamat email staf.
- `kode`: string — Kode OTP: tepat 6 digit ASCII.
Respons:
- `200` Berhasil masuk; Set-Cookie kawal_sesi dan kawal_csrf (Max-Age=28800) → `ProfilDto`
- `401` OTP_SALAH (detail.sisa_percobaan) atau OTP_KEDALUWARSA
- `403` AKSES_DITOLAK: akun tidak aktif
- `422` VALIDASI_GAGAL: kode bukan 6 digit atau email tidak sah
- `429` BATAS_LAJU atau OTP_TERKUNCI
- `500` GALAT_INTERNAL

#### `POST /api/v1/staff/forgot-password`
Lupa sandi: kirim tautan atur ulang ke email staf
Body `application/json` → `LupaSandiDto`:
- `email`: string — Alamat email staf.
Respons:
- `202` Bila email milik staf aktif, tautan atur ulang sudah dikirim → `PesanDto`
- `429` BATAS_LAJU

#### `POST /api/v1/staff/reset-password`
Atur ulang sandi dengan token sekali pakai
Body `application/json` → `AturUlangSandiDto`:
- `sandi`: string — Kata sandi baru: minimal 12 karakter, memuat huruf dan angka.
- `token`: string — Token atur ulang dari tautan email.
Respons:
- `204` Sandi diganti dan semua sesi staf dicabut
- `400` TOKEN_TIDAK_SAH: token tidak dikenal, sudah dipakai, atau kedaluwarsa (30 menit)
- `422` VALIDASI_GAGAL: sandi kurang dari 12 karakter atau tanpa huruf dan angka
- `429` BATAS_LAJU
- `500` GALAT_INTERNAL

### Skema data

**`MasukStafDto`** — Permintaan masuk staf langkah 1. `Debug` manual: tanpa email dan sandi.
- `email`: string — Alamat email staf.
- `sandi`: string — Kata sandi.

**`PesanDto`** — Balasan kirim OTP; sama untuk email terdaftar maupun tidak (anti-enumerasi).
- `pesan`: string — Pesan untuk pengguna.

**`OtpStafDto`** — Permintaan verifikasi OTP staf. `Debug` manual: tanpa email dan kode.
- `email`: string — Alamat email staf.
- `kode`: string — Kode OTP: tepat 6 digit ASCII.

**`ProfilDto`** — Profil pengguna yang sedang masuk.
- `email`: string — Email.
- `id`: string — Id pengguna.
- `instansi`?: null | InstansiDto
- `nama`: string — Nama lengkap.
- `nik_tersamar`?: string | null — NIK tersamar (hanya warga).
- `notifikasi_belum_dibaca`: integer — Jumlah notifikasi belum dibaca milik warga (0 untuk staf).
- `peran`: string — Peran: `warga`, `admin`, atau `petugas`.

**`InstansiDto`** — Satu instansi.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`LupaSandiDto`** — Permintaan lupa sandi. `Debug` manual: tanpa email.
- `email`: string — Alamat email staf.

**`AturUlangSandiDto`** — Permintaan atur ulang sandi. `Debug` manual: tanpa token dan sandi.
- `sandi`: string — Kata sandi baru: minimal 12 karakter, memuat huruf dan angka.
- `token`: string — Token atur ulang dari tautan email.

## Mock

Mock staff/login dan staff/otp sudah ada (admin@kawal.site, OTP 123456).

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-A01.md.
Kerjakan SCR-A01, A02, A09, A09b (Masuk, OTP, dan Sandi Staf) di branch johan sesuai brief itu.
Ambil desain dari Figma node 264:1595 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-a01): ...". Jangan tambahkan baris Co-Authored-By.
```
