# SCR-W02 · Unggah Foto KTP

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 2 | `johan` | 1 | `/daftar/ktp` | FR-03 |

**File yang dikerjakan:** `src/app/(akun)/daftar/ktp/page.tsx`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-W02 · Unggah Foto KTP-el: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=259-1056  (node `259:1056`)
- Mobile W02: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=272-1086  (node `272:1086`)

## Isi layar

- Area unggah atau tombol Ambil Foto
- Bingkai panduan posisi KTP-el (komponen Ilustrasi/KTP Contoh di Figma)
- Pratinjau foto
- Tombol Periksa

## Aturan dan perilaku

- OCR di peramban memakai Tesseract.js untuk membaca NIK dan nama. Deskriptor wajah KTP (128 angka) memakai face-api.js. FOTO TIDAK DIKIRIM ke server, hanya hasil OCR dan deskriptor.
- Muat Tesseract.js dan face-api.js secara dinamis (`await import(...)`) supaya tidak membebani halaman lain.
- Indikator memproses saat OCR berjalan.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- OCR_TIDAK_COCOK: minta foto ulang beserta tips
- Pendaftaran kedaluwarsa (404): kembali ke /daftar
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `POST /api/v1/auth/register/{id}/id-card`
Pendaftaran langkah 2: hasil OCR KTP
Parameter:
- path `id` (wajib): string — Id pendaftaran dari langkah 1
Body `application/json` → `KtpDto`:
- `deskriptor_wajah`: number[] — Deskriptor wajah 128 angka hingga dari foto KTP.
- `nama`: string — Nama hasil OCR.
- `nik`: string — NIK hasil OCR.
Respons:
- `200` KTP cocok; tahap menjadi ktp → `TahapDto`
- `404` TIDAK_DITEMUKAN: id tidak ada, kedaluwarsa, atau urutan tahap salah
- `422` VALIDASI_GAGAL atau OCR_TIDAK_COCOK
- `429` BATAS_LAJU atau VERIFIKASI_TERKUNCI
- `500` GALAT_INTERNAL

### Skema data

**`KtpDto`** — Langkah 2 pendaftaran: hasil OCR KTP dan deskriptor wajah pada KTP. `Debug` manual.
- `deskriptor_wajah`: number[] — Deskriptor wajah 128 angka hingga dari foto KTP.
- `nama`: string — Nama hasil OCR.
- `nik`: string — NIK hasil OCR.

**`TahapDto`** — Tahap pendaftaran setelah langkah berhasil.
- `tahap`: string — `ktp` setelah langkah KTP, `otp` setelah swafoto.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-W02.md.
Kerjakan SCR-W02 (Unggah Foto KTP) di branch johan sesuai brief itu.
Ambil desain dari Figma node 259:1056 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-w02): ...". Jangan tambahkan baris Co-Authored-By.
```
