# SCR-W10 dan W11 · Petisi Saya dan Petisi yang Saya Dukung

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 2 | `johan` | 3 | `/saya/petisi?tab=, /saya/dukungan` | FR-33 |

**File yang dikerjakan:** `src/app/(warga)/saya/petisi/page.tsx, src/app/(warga)/saya/dukungan/page.tsx`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-W10 · Petisi Saya: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=263-1352  (node `263:1352`)
- Tab Draf: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=350-16231  (node `350:16231`)
- Tab Menunggu Pemeriksaan: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=350-16451  (node `350:16451`)
- Tab Aktif: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=350-16671  (node `350:16671`)
- Tab Ditolak: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=350-16891  (node `350:16891`)
- W10 Kosong: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=375-5654  (node `375:5654`)
- SCR-W11 · Petisi yang Saya Dukung: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=263-1565  (node `263:1565`)

## Isi layar

- W10: tab Semua, Draf, Menunggu Pemeriksaan, Aktif, Ditolak. Kartu dengan status, tanggal, alasan penolakan.
- W11: daftar petisi yang didukung, tanggal dukungan, status terkini, sakelar terima kabar (PATCH).

## Aturan dan perilaku

- API tidak punya parameter tab. Saring di klien dari status. Tab di URL.
- Daftar berkursor: Muat lebih banyak.
- Komponen Tabs: kemungkinan dipakai juga oleh FE 1 (P04) dan A10. Buat di components/ui lewat PR kecil, atau pakai milik FE 1 bila sudah ada.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- W10 kosong: "Anda belum membuat petisi. Sampaikan aspirasi Anda sekarang." + tombol Buat petisi
- W11 kosong: ajakan menjelajah petisi
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `GET /api/v1/me/petitions`
Daftar petisi buatan sendiri
Parameter:
- query `after`: string — Kursor dari `meta.kursor_berikut` halaman sebelumnya.
- query `limit`: integer — Jumlah item per halaman (1..=50, baku 20).
Respons:
- `200` Daftar petisi buatan warga → `HalamanPetisiSayaDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK
- `422` VALIDASI_GAGAL
- `500` GALAT_INTERNAL

#### `GET /api/v1/me/supports`
Daftar petisi yang didukung
Parameter:
- query `after`: string — Kursor dari `meta.kursor_berikut` halaman sebelumnya.
- query `limit`: integer — Jumlah item per halaman (1..=50, baku 20).
Respons:
- `200` Daftar dukungan warga → `HalamanDukunganSayaDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK
- `422` VALIDASI_GAGAL
- `500` GALAT_INTERNAL

#### `PATCH /api/v1/me/supports/{petition_id}`
Ubah preferensi terima kabar dukungan
Parameter:
- path `petition_id` (wajib): string — Id petisi
Body `application/json` → `UbahTerimaKabarDto`:
- `terima_kabar`: boolean — `true` untuk menerima kabar pembaruan, `false` untuk mematikan.
Respons:
- `204` Preferensi diperbarui
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` TIDAK_DITEMUKAN: belum pernah mendukung petisi ini
- `500` GALAT_INTERNAL

### Skema data

**`HalamanPetisiSayaDto`** — Halaman daftar "Petisi Saya".
- `data`: PetisiSayaDto[] — Daftar petisi buatan sendiri.
- `meta`: MetaKursorDto — Metadata kursor.

**`PetisiSayaDto`** — Satu butir pada daftar "Petisi Saya". `Debug` tidak memuat `tautan_draf`.
- `dibuat_pada`: string — Waktu dibuat.
- `dipertimbangkan_dpr`: boolean — Apakah dipertimbangkan DPR.
- `gambar_utama`?: string | null — Tautan gambar utama (`/api/v1/files/{id}`), bila ada.
- `id`: string — Id petisi.
- `instansi`: InstansiDto — Instansi tujuan.
- `judul`: string — Judul petisi.
- `jumlah_dukungan`: integer — Jumlah dukungan.
- `jumlah_pendukung_awal`: integer — Jumlah pendukung awal.
- `kategori`: KategoriDto — Kategori.
- `nomor`: string — Nomor publik.
- `penolakan`?: null | PenolakanRingkasDto
- `status`: string — Status siklus hidup.
- `tanggal_aktif`?: string | null — Waktu aktif.
- `tanggal_tutup`?: string | null — Batas akhir dukungan.
- `tautan_draf`?: string | null — Tautan draf pribadi bila status masih `draf` atau `menunggu_pemeriksaan`.

**`InstansiDto`** — Satu instansi.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`KategoriDto`** — Satu kategori isu.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`PenolakanRingkasDto`** — Blok alasan penolakan ringkas pada daftar "Petisi Saya" (FR-33).
- `alasan`: string[] — Daftar kode alasan penolakan.
- `alasan_teks`: string[] — Daftar teks alasan penolakan berbahasa Indonesia.
- `catatan`?: string | null — Catatan tambahan Admin, bila ada.

**`MetaKursorDto`** — Metadata paginasi berbasis kursor.
- `kursor_berikut`?: string | null — Kursor untuk mengambil halaman berikutnya, atau `null` bila halaman terakhir.

**`HalamanDukunganSayaDto`** — Halaman daftar "Dukungan Saya".
- `data`: ButirDukunganSayaDto[] — Daftar petisi yang didukung.
- `meta`: MetaKursorDto — Metadata kursor.

**`ButirDukunganSayaDto`** — Satu butir pada daftar "Dukungan Saya" (FR-33).
- `petisi`: RingkasanPetisiDto — Ringkasan petisi.
- `petisi_id`: string — Id petisi yang didukung.
- `tanggal_dukungan`: string — Waktu dukungan dicatat.
- `terima_kabar`: boolean — Apakah menerima kabar pembaruan petisi ini.

**`RingkasanPetisiDto`** — Ringkasan petisi publik tanpa identitas pembuat (BR-16).
- `dipertimbangkan_dpr`: boolean — Apakah dipertimbangkan DPR.
- `gambar_utama`?: string | null — Tautan gambar utama (`/api/v1/files/{id}`), bila ada.
- `instansi`: InstansiDto — Instansi tujuan.
- `judul`: string — Judul petisi.
- `jumlah_dukungan`: integer — Jumlah dukungan saat ini.
- `kategori`: KategoriDto — Kategori isu.
- `nomor`: string — Nomor publik `KWL-YYYY-NNNNNN`.
- `status`: string — Kode status siklus hidup (`snake_case`).
- `tanggal_aktif`?: string | null — Waktu petisi aktif.
- `tanggal_tutup`?: string | null — Batas akhir dukungan.

**`UbahTerimaKabarDto`** — Badan permintaan ubah preferensi `terima_kabar` pada satu dukungan.
- `terima_kabar`: boolean — `true` untuk menerima kabar pembaruan, `false` untuk mematikan.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-W10.md.
Kerjakan SCR-W10 dan W11 (Petisi Saya dan Petisi yang Saya Dukung) di branch johan sesuai brief itu.
Ambil desain dari Figma node 263:1352 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-w10): ...". Jangan tambahkan baris Co-Authored-By.
```
