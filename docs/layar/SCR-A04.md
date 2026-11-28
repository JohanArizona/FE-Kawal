# SCR-A04 dan A05 · Antrean dan Detail Pemeriksaan

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 2 | `johan` | 3 | `/admin/pemeriksaan, /admin/pemeriksaan/[id]` | FR-24, FR-25, FR-26 |

**File yang dikerjakan:** `src/app/admin/(panel)/pemeriksaan/*`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-A04 · Antrean Pemeriksaan: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=265-1893  (node `265:1893`)
- SCR-A05 · Detail Pemeriksaan: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=265-2048  (node `265:2048`)
- MOD-04 · Modal Alasan Penolakan: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=269-2889  (node `269:2889`)

## Isi layar

- A04: tabel nomor, judul, pembuat, instansi, umur antrean
- A05: isi lengkap dan gambar, panel petisi mirip (termasuk yang Menunggu Pemeriksaan), daftar aturan pemuatan, tombol Setujui dan Tolak
- MOD-04: centang 7 alasan baku, isian tautan petisi serupa, catatan opsional, Tolak Petisi

## Aturan dan perilaku

- Urut terlama, 20 per muatan (kursor).
- Setujui dan Tolak wajib Idempotency-Key.
- Tombol Tolak Petisi aktif bila minimal satu alasan dipilih.
- Alasan baku: serupa, tidak_jelas, bukan_wewenang, pengadilan, nama_pegawai, sara_fitnah, hoaks.
- Tabel: bila FE 1 belum punya komponen tabel, buat tabel sederhana di layar ini dulu.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- TRANSISI_TIDAK_SAH (sudah diputus Admin lain)
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `GET /api/v1/admin/reviews`
Antrean petisi menunggu pemeriksaan
Parameter:
- query `after`: string — Kursor dari `meta.kursor_berikut` halaman sebelumnya.
- query `limit`: integer — Jumlah item per halaman (1..=50, baku 20).
Respons:
- `200` Daftar petisi menunggu pemeriksaan → `HalamanAntreanDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK: khusus Admin
- `422` VALIDASI_GAGAL: kursor atau limit tidak sah
- `500` GALAT_INTERNAL

#### `GET /api/v1/admin/reviews/{id}`
Detail petisi untuk pemeriksaan Admin
Parameter:
- path `id` (wajib): string — Id petisi
Respons:
- `200` Detail pemeriksaan petisi → `DetailPemeriksaanDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK: khusus Admin
- `404` TIDAK_DITEMUKAN
- `500` GALAT_INTERNAL

#### `POST /api/v1/admin/reviews/{id}/approve`
Setujui petisi menunggu pemeriksaan
Parameter:
- path `id` (wajib): string — Id petisi
- header `Idempotency-Key` (wajib): string — Kunci idempoten UUID v4/v7 wajib
Respons:
- `200` Petisi disetujui dan aktif → `HasilSetujuiDto`
- `400` IDEMPOTENCY_KEY_WAJIB
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` TIDAK_DITEMUKAN
- `409` TRANSISI_TIDAK_SAH atau IDEMPOTENCY_SEDANG_DIPROSES
- `422` IDEMPOTENCY_KEY_BEDA_ISI
- `500` GALAT_INTERNAL

#### `POST /api/v1/admin/reviews/{id}/reject`
Tolak petisi menunggu pemeriksaan
Parameter:
- path `id` (wajib): string — Id petisi
- header `Idempotency-Key` (wajib): string — Kunci idempoten UUID v4/v7 wajib
Body `application/json` → `TolakPetisiDto`:
- `alasan`: string[] — Daftar kode alasan penolakan (minimal 1): `serupa`, `tidak_jelas`, `bukan_wewenang`, `pengadilan`, `nama_pegawai`, `sara_fitnah`, `hoaks`.
- `catatan`?: string | null — Catatan tambahan (opsional, maksimal 500 karakter).
- `petisi_serupa_id`?: string | null — Id petisi publik serupa yang menjadi rujukan (wajib bila `alasan` memuat `serupa`).
Respons:
- `200` Petisi ditolak → `HasilTolakDto`
- `400` IDEMPOTENCY_KEY_WAJIB
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` TIDAK_DITEMUKAN
- `409` TRANSISI_TIDAK_SAH atau IDEMPOTENCY_SEDANG_DIPROSES
- `422` VALIDASI_GAGAL atau IDEMPOTENCY_KEY_BEDA_ISI
- `500` GALAT_INTERNAL

### Skema data

**`HalamanAntreanDto`** — Halaman antrean pemeriksaan Admin.
- `data`: ButirAntreanDto[] — Daftar petisi menunggu pemeriksaan.
- `meta`: MetaKursorDto — Metadata kursor.

**`ButirAntreanDto`** — Satu butir antrean pemeriksaan Admin (FR-24).
- `gambar_utama`?: string | null — Tautan gambar utama (`/api/v1/files/{id}`), bila ada.
- `id`: string — Id petisi.
- `instansi`: InstansiDto — Instansi tujuan.
- `judul`: string — Judul petisi.
- `jumlah_pendukung_awal`: integer — Jumlah pendukung awal.
- `kategori`: KategoriDto — Kategori.
- `nomor`: string — Nomor publik.
- `waktu_menunggu`: string — Waktu petisi mulai menunggu pemeriksaan.

**`InstansiDto`** — Satu instansi.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`KategoriDto`** — Satu kategori isu.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`MetaKursorDto`** — Metadata paginasi berbasis kursor.
- `kursor_berikut`?: string | null — Kursor untuk mengambil halaman berikutnya, atau `null` bila halaman terakhir.

**`DetailPemeriksaanDto`** — Detail lengkap petisi pada layar pemeriksaan Admin (FR-25).
- `dibuat_pada`: string — Waktu dibuat.
- `gambar`: string[] — Daftar tautan gambar (termasuk token akses selama masih draf/menunggu).
- `id`: string — Id petisi.
- `instansi`: InstansiDto — Instansi tujuan.
- `isi`: string — Isi lengkap petisi.
- `judul`: string — Judul petisi.
- `jumlah_pendukung_awal`: integer — Jumlah pendukung awal.
- `kategori`: KategoriDto — Kategori.
- `nomor`: string — Nomor publik.
- `pembuat`: PembuatRingkasDto — Informasi minimal pembuat (nama dan provinsi saja).
- `petisi_mirip`: PetisiMiripDto[] — Daftar petisi mirip (status publik + `menunggu_pemeriksaan`, tanpa diri sendiri).
- `riwayat`: RiwayatPeristiwaDto[] — Riwayat status petisi.
- `status`: string — Status saat ini.

**`PembuatRingkasDto`** — Informasi pembuat petisi yang boleh dilihat Admin (hanya nama dan provinsi).
- `kode_provinsi`: string — Kode provinsi 2 digit.
- `nama`: string — Nama lengkap pembuat.
- `nama_provinsi`: string — Nama provinsi.

**`PetisiMiripDto`** — Satu butir hasil pencarian petisi mirip (FR-20, Tabel 7.9).
- `alasan_tolak`?: array | null — Kode alasan penolakan bila status `ditolak` (`null` bila bukan atau belum tersedia).
- `dipertimbangkan_dpr`: boolean — Apakah dipertimbangkan DPR.
- `gambar_utama`?: string | null — Tautan gambar utama (`/api/v1/files/{id}`), bila ada.
- `id`: string — Id petisi.
- `instansi`: InstansiDto — Instansi tujuan.
- `judul`: string — Judul petisi.
- `jumlah_dukungan`: integer — Jumlah dukungan saat ini.
- `kategori`: KategoriDto — Kategori isu.
- `nomor`: string — Nomor publik `KWL-YYYY-NNNNNN`.
- `skor`: number — Skor kemiripan trigram (`0.0..=1.0`).
- `status`: string — Kode status siklus hidup (`snake_case`).
- `tanggal_aktif`?: string | null — Waktu petisi aktif.
- `tanggal_tutup`?: string | null — Batas akhir dukungan.

**`RiwayatPeristiwaDto`** — Satu peristiwa riwayat status tanpa identitas pelaku (`oleh`).
- `dari`?: string | null — Status sebelum peristiwa, bila berubah.
- `data`?: object | null — Data tambahan non-PII, bila ada.
- `ke`: string — Status sesudah peristiwa.
- `peristiwa`: string — Kode peristiwa.
- `waktu`: string — Waktu kejadian (RFC 3339).

**`HasilSetujuiDto`** — Respons persetujuan petisi oleh Admin (FR-25).
- `id`: string — Id petisi.
- `jumlah_dukungan`: integer — Jumlah dukungan awal (`1 + jumlah_pendukung_awal`).
- `nomor`: string — Nomor publik.
- `status`: string — Status baru (`aktif`).
- `tanggal_aktif`: string — Waktu petisi aktif.
- `tanggal_tutup`: string — Batas akhir dukungan (6 bulan pukul 23:59:59 WIB).

**`TolakPetisiDto`** — Badan permintaan penolakan petisi oleh Admin (FR-26).
- `alasan`: string[] — Daftar kode alasan penolakan (minimal 1): `serupa`, `tidak_jelas`, `bukan_wewenang`, `pengadilan`, `nama_pegawai`, `sara_fitnah`, `hoaks`.
- `catatan`?: string | null — Catatan tambahan (opsional, maksimal 500 karakter).
- `petisi_serupa_id`?: string | null — Id petisi publik serupa yang menjadi rujukan (wajib bila `alasan` memuat `serupa`).

**`HasilTolakDto`** — Respons penolakan petisi oleh Admin (FR-26).
- `alasan`: string[] — Kode alasan penolakan.
- `alasan_teks`: string[] — Teks alasan penolakan berbahasa Indonesia.
- `catatan`?: string | null — Catatan tambahan Admin, bila ada.
- `id`: string — Id petisi.
- `nomor`: string — Nomor publik.
- `petisi_serupa_id`?: string | null — Id petisi serupa yang dirujuk, bila ada.
- `status`: string — Status baru (`ditolak`).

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-A04.md.
Kerjakan SCR-A04 dan A05 (Antrean dan Detail Pemeriksaan) di branch johan sesuai brief itu.
Ambil desain dari Figma node 265:1893 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-a04): ...". Jangan tambahkan baris Co-Authored-By.
```
