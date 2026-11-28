# SCR-W04 dan W05 · Verifikasi OTP dan Masuk Warga

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 2 | `johan` | 1 | `/daftar/otp, /masuk, /masuk/otp` | FR-06, FR-07 |

**File yang dikerjakan:** `src/app/(akun)/daftar/otp, src/app/(akun)/masuk, src/app/(akun)/masuk/otp`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-W04 · Verifikasi OTP: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=259-1218  (node `259:1218`)
- SCR-W05 · Masuk: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=259-1290  (node `259:1290`)
- Mobile W04: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=272-1256  (node `272:1256`)
- Mobile W05: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=272-1335  (node `272:1335`)

## Isi layar

- Masuk: isian email, tombol Kirim Kode, tautan Daftar
- OTP: 6 kotak (`<OtpInput>`), hitung mundur kirim ulang 60 detik, email tujuan tersamar

## Aturan dan perilaku

- Kirim OTP selalu membalas 202. Tampilkan pesan netral "Jika email terdaftar, kode sudah dikirim".
- tujuan = `daftar` (dengan id_pendaftaran) atau `masuk_warga`.
- Setelah verifikasi berhasil, kembali ke parameter `lanjut` di URL (dibuat proxy) atau ke `/`. Pakai `router.replace` lalu `router.refresh()`.
- Di mode mock kodenya 123456.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- OTP_SALAH (sisa_percobaan)
- OTP_KEDALUWARSA
- OTP_TERKUNCI (coba_lagi_pada)
- OTP_TERLALU_CEPAT
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `POST /api/v1/auth/otp/send`
Kirim kode OTP ke email
Body `application/json` → `KirimOtpDto`:
- `email`: string — Alamat email.
- `id_pendaftaran`?: string | null — Id pendaftaran; wajib untuk tujuan `daftar`.
- `tujuan`: TujuanOtpDto — `daftar` atau `masuk_warga`.
Respons:
- `202` Bila email terdaftar, kode verifikasi sudah dikirim → `PesanDto`
- `404` TIDAK_DITEMUKAN (tujuan daftar): pendaftaran tidak ada, kedaluwarsa, bukan tahap otp, atau email berbeda
- `422` VALIDASI_GAGAL: email tidak sah, tujuan tidak dikenal, atau id_pendaftaran hilang
- `429` BATAS_LAJU; untuk tujuan daftar juga OTP_TERLALU_CEPAT atau OTP_TERKUNCI
- `500` GALAT_INTERNAL

#### `POST /api/v1/auth/otp/verify`
Verifikasi kode OTP dan mulai sesi
Body `application/json` → `VerifikasiOtpDto`:
- `email`: string — Alamat email.
- `id_pendaftaran`?: string | null — Id pendaftaran; wajib untuk tujuan `daftar`.
- `kode`: string — Kode OTP: tepat 6 digit ASCII.
- `tujuan`: TujuanOtpDto — `daftar` atau `masuk_warga`.
Respons:
- `200` Berhasil masuk (tujuan masuk_warga); Set-Cookie kawal_sesi dan kawal_csrf → `ProfilDto`
- `201` Akun warga dibuat (tujuan daftar); Set-Cookie kawal_sesi dan kawal_csrf → `ProfilDto`
- `401` OTP_SALAH (detail.sisa_percobaan) atau OTP_KEDALUWARSA
- `404` TIDAK_DITEMUKAN (tujuan daftar): pendaftaran tidak ada, kedaluwarsa, bukan tahap otp, atau email berbeda
- `409` NIK_TERDAFTAR atau EMAIL_TERPAKAI
- `422` VALIDASI_GAGAL: kode bukan 6 digit, email tidak sah, atau id_pendaftaran hilang
- `429` BATAS_LAJU atau OTP_TERKUNCI
- `500` GALAT_INTERNAL

### Skema data

**`KirimOtpDto`** — Permintaan kirim OTP. `Debug` manual: tanpa email.
- `email`: string — Alamat email.
- `id_pendaftaran`?: string | null — Id pendaftaran; wajib untuk tujuan `daftar`.
- `tujuan`: TujuanOtpDto — `daftar` atau `masuk_warga`.

**`TujuanOtpDto`** — Tujuan OTP yang boleh lewat endpoint publik. `masuk_staf` tidak ada di sini
(ditolak sebagai 422 saat penguraian).
- enum: daftar, masuk_warga

**`PesanDto`** — Balasan kirim OTP; sama untuk email terdaftar maupun tidak (anti-enumerasi).
- `pesan`: string — Pesan untuk pengguna.

**`VerifikasiOtpDto`** — Permintaan verifikasi OTP. `Debug` manual: tanpa email dan kode.
- `email`: string — Alamat email.
- `id_pendaftaran`?: string | null — Id pendaftaran; wajib untuk tujuan `daftar`.
- `kode`: string — Kode OTP: tepat 6 digit ASCII.
- `tujuan`: TujuanOtpDto — `daftar` atau `masuk_warga`.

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

Mock otp/send dan otp/verify sudah ada.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-W04.md.
Kerjakan SCR-W04 dan W05 (Verifikasi OTP dan Masuk Warga) di branch johan sesuai brief itu.
Ambil desain dari Figma node 259:1218 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-w04): ...". Jangan tambahkan baris Co-Authored-By.
```
