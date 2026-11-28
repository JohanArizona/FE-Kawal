# SCR-W03 · Swafoto dan Verifikasi Wajah

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 2 | `johan` | 1 | `/daftar/swafoto` | FR-04, FR-05 |

**File yang dikerjakan:** `src/app/(akun)/daftar/swafoto/page.tsx`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-W03 · Swafoto & Verifikasi Wajah: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=259-1142  (node `259:1142`)
- Kamera Ditolak: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=375-5872  (node `375:5872`)
- Verifikasi Terkunci: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=375-5965  (node `375:5965`)
- Mobile W03: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=272-1176  (node `272:1176`)

## Isi layar

- Tampilan kamera dengan bingkai oval
- Instruksi bergantian (berkedip, menoleh)
- Indikator kemajuan
- Sisa percobaan

## Aturan dan perilaku

- Minta izin kamera (getUserMedia). Liveness sederhana di peramban, lalu kirim deskriptor_wajah swafoto (128 angka) dan liveness_lolos.
- Bila cocok, balasan 202 {"tahap":"otp"} dan OTP terkirim ke email. Arahkan ke /daftar/otp.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- Kamera ditolak: "Izinkan akses kamera di pengaturan peramban untuk melanjutkan verifikasi."
- WAJAH_TIDAK_COCOK: tampilkan sisa_percobaan
- VERIFIKASI_TERKUNCI: "Verifikasi wajah gagal 3 kali. Silakan coba lagi pukul {jam} WIB." dari coba_lagi_pada
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `POST /api/v1/auth/register/{id}/selfie`
Pendaftaran langkah 3: swafoto dan liveness
Parameter:
- path `id` (wajib): string — Id pendaftaran dari langkah 1
Body `application/json` → `SwafotoDto`:
- `deskriptor_wajah`: number[] — Deskriptor wajah 128 angka hingga dari swafoto.
- `liveness_lolos`: boolean — Apakah pemeriksaan liveness di klien lolos.
Respons:
- `202` Wajah cocok; OTP dikirim ke email dan tahap menjadi otp → `TahapDto`
- `404` TIDAK_DITEMUKAN: id tidak ada, kedaluwarsa, atau urutan tahap salah
- `422` VALIDASI_GAGAL atau WAJAH_TIDAK_COCOK (detail.sisa_percobaan)
- `429` BATAS_LAJU, VERIFIKASI_TERKUNCI, OTP_TERLALU_CEPAT, atau OTP_TERKUNCI
- `500` GALAT_INTERNAL
- `503` LAYANAN_TIDAK_TERSEDIA: penyedia verifikasi tidak terjangkau

### Skema data

**`SwafotoDto`** — Langkah 3 pendaftaran: deskriptor wajah swafoto dan hasil liveness. `Debug` manual.
- `deskriptor_wajah`: number[] — Deskriptor wajah 128 angka hingga dari swafoto.
- `liveness_lolos`: boolean — Apakah pemeriksaan liveness di klien lolos.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-W03.md.
Kerjakan SCR-W03 (Swafoto dan Verifikasi Wajah) di branch johan sesuai brief itu.
Ambil desain dari Figma node 259:1142 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-w03): ...". Jangan tambahkan baris Co-Authored-By.
```
