# SCR-W12 dan W13 · Notifikasi dan Pengaturan Notifikasi

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 2 | `johan` | 3 | `/saya/notifikasi, /saya/pengaturan` | FR-39, FR-40, FR-64 |

**File yang dikerjakan:** `src/app/(warga)/saya/notifikasi/page.tsx, src/app/(warga)/saya/pengaturan/page.tsx`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-W12 · Notifikasi: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=263-1718  (node `263:1718`)
- SCR-W13 · Pengaturan Notifikasi: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=263-1888  (node `263:1888`)
- Mobile W12: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=274-1632  (node `274:1632`)
- Mobile W13: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=274-1730  (node `274:1730`)

## Isi layar

- W12: daftar notifikasi terbaru, penanda belum dibaca, tombol tandai semua dibaca, notifikasi balasan komentar
- W13: tiga sakelar email (`<Toggle>`) plus pengaturan balasan komentar, tombol Simpan

## Aturan dan perilaku

- Klik notifikasi membuka Detail Petisi (atau komentar terkait).
- Tandai semua dibaca: toast "Semua notifikasi ditandai sudah dibaca" lalu `router.refresh()` supaya badge Nav ikut berubah.
- Simpan pengaturan: toast "Pengaturan notifikasi disimpan".

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- Notifikasi kosong: Empty State
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `GET /api/v1/me/notifications`
Daftar notifikasi saya
Parameter:
- query `after`: string — Kursor dari `meta.kursor_berikut`.
- query `limit`: integer — Jumlah item per halaman (1..=50, baku 20).
- query `unread`: boolean — Bila `true`, hanya mengembalikan notifikasi yang belum dibaca.
Respons:
- `200` Daftar notifikasi dan jumlah belum dibaca → `HalamanNotifikasiDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK
- `422` VALIDASI_GAGAL
- `500` GALAT_INTERNAL

#### `POST /api/v1/me/notifications/read`
Tandai notifikasi dibaca
Body `application/json` → `TandaiDibacaDto`:
- `id`?: integer | null — Id satu notifikasi milik sendiri.
- `semua`?: boolean | null — `true` untuk menandai seluruh notifikasi milik sendiri sebagai dibaca.
Respons:
- `204` Notifikasi ditandai dibaca
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` TIDAK_DITEMUKAN: notifikasi bukan milik sendiri
- `422` VALIDASI_GAGAL: wajib kirim id atau semua=true
- `500` GALAT_INTERNAL

#### `GET /api/v1/me/settings`
Ambil pengaturan notifikasi email
Respons:
- `200` Pengaturan notifikasi email → `PengaturanNotifikasiDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK
- `500` GALAT_INTERNAL

#### `PUT /api/v1/me/settings`
Ubah pengaturan notifikasi email
Body `application/json` → `UbahPengaturanDto`:
- `email_balasan_komentar`?: boolean | null — Email balasan komentar.
- `email_petisi_didukung`?: boolean | null — Email kabar petisi yang didukung.
- `email_petisi_saya`?: boolean | null — Email kabar petisi buatan sendiri.
- `email_ringkasan_mingguan`?: boolean | null — Email ringkasan mingguan.
Respons:
- `200` Pengaturan notifikasi tersimpan → `PengaturanNotifikasiDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `500` GALAT_INTERNAL

### Skema data

**`HalamanNotifikasiDto`** — Halaman daftar notifikasi warga.
- `data`: NotifikasiDto[] — Daftar notifikasi.
- `meta`: MetaNotifikasiDto — Metadata belum dibaca dan kursor.

**`NotifikasiDto`** — Satu butir notifikasi dalam aplikasi.
- `dibaca`: boolean — Status dibaca.
- `dibuat_pada`: string — Waktu pembuatan.
- `id`: integer — Id notifikasi.
- `isi`: string — Ringkasan isi.
- `jenis`: string — Jenis notifikasi (`snake_case`).
- `judul`: string — Judul singkat.
- `petisi_id`?: string | null — Id petisi terkait, bila ada.
- `tautan`?: string | null — Path frontend tujuan, bila ada.

**`MetaNotifikasiDto`** — Metadata halaman notifikasi beserta jumlah belum dibaca.
- `belum_dibaca`: integer — Total notifikasi belum dibaca milik pengguna.
- `kursor_berikut`?: string | null — Kursor halaman berikutnya, bila masih ada.

**`TandaiDibacaDto`** — Permintaan menandai notifikasi dibaca: `{ "id": 123 }` atau `{ "semua": true }`.
- `id`?: integer | null — Id satu notifikasi milik sendiri.
- `semua`?: boolean | null — `true` untuk menandai seluruh notifikasi milik sendiri sebagai dibaca.

**`PengaturanNotifikasiDto`** — Pengaturan pengiriman email notifikasi warga (FR-40).
- `email_balasan_komentar`: boolean — Email saat komentar utama dibalas warga lain (baku `true`).
- `email_petisi_didukung`: boolean — Email kabar untuk petisi yang didukung (baku `true`).
- `email_petisi_saya`: boolean — Email kabar untuk petisi buatan sendiri (baku `true`).
- `email_ringkasan_mingguan`: boolean — Email ringkasan mingguan (baku `false`).

**`UbahPengaturanDto`** — Perubahan sebagian pada pengaturan notifikasi email (`PUT /api/v1/me/settings`).
- `email_balasan_komentar`?: boolean | null — Email balasan komentar.
- `email_petisi_didukung`?: boolean | null — Email kabar petisi yang didukung.
- `email_petisi_saya`?: boolean | null — Email kabar petisi buatan sendiri.
- `email_ringkasan_mingguan`?: boolean | null — Email ringkasan mingguan.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-W12.md.
Kerjakan SCR-W12 dan W13 (Notifikasi dan Pengaturan Notifikasi) di branch johan sesuai brief itu.
Ambil desain dari Figma node 263:1718 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-w12): ...". Jangan tambahkan baris Co-Authored-By.
```
