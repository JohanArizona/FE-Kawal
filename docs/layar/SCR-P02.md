# SCR-P02 dan P03 · Masuk dan OTP Petugas

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 1 | `rahma` | 4 | `/instansi/masuk, /instansi/otp` | FR-11 |

**File yang dikerjakan:** `src/app/instansi/(auth)/masuk/page.tsx, src/app/instansi/(auth)/otp/page.tsx`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-P02 · Masuk Petugas: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=264-1800  (node `264:1800`)
- SCR-P03 · Verifikasi OTP Petugas: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=264-1845  (node `264:1845`)

## Isi layar

- Email, kata sandi, tautan Lupa kata sandi (ke /instansi/lupa-sandi)
- OTP 6 kotak (`<OtpInput>`) dan kirim ulang

## Aturan dan perilaku

- Tampilan sama dengan A01 dan A02 buatan FE 2. KOORDINASI: FE 2 membuat komponen `FormMasukStaf` dan `FormOtpStaf` di `src/components/staf/`, FE 1 cukup memakainya dengan prop tujuan `/instansi`. Bila FE 1 lebih dulu sampai di sini, ambil alih pembuatan komponen itu dan kabari FE 2.
- Email disimpan di sessionStorage antara langkah masuk dan OTP.
- Sesudah OTP benar: `router.replace('/instansi')` lalu `router.refresh()`.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- KREDENSIAL_SALAH
- AKUN_TERKUNCI: "terkunci 30 menit"
- OTP_SALAH (sisa_percobaan)
- OTP_KEDALUWARSA
- OTP_TERKUNCI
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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-P02.md.
Kerjakan SCR-P02 dan P03 (Masuk dan OTP Petugas) di branch rahma sesuai brief itu.
Ambil desain dari Figma node 264:1800 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-p02): ...". Jangan tambahkan baris Co-Authored-By.
```
