# SCR-W08 · Form Buat Petisi

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 2 | `johan` | 2 | `/buat` | FR-19, FR-20, FR-23 |

**File yang dikerjakan:** `src/app/(warga)/buat/page.tsx dan src/components/buat/*`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-W08 · Form Buat Petisi: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=260-1171  (node `260:1171`)
- Mobile W08: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=273-1224  (node `273:1224`)

## Isi layar

- Judul dengan penghitung 80 karakter
- Panel petisi mirip (judul, status, jumlah dukungan atau alasan penolakan, tautan Lihat)
- Isi dengan penghitung (`<Textarea maxLength>`)
- Pilihan kategori dan instansi (`<Select>`)
- Unggah gambar maksimal 3 (JPG/PNG, 2 MB per berkas)
- Panduan aturan pemuatan
- Tombol Kirim

## Aturan dan perilaku

- Panel petisi mirip muncul setelah judul 10 karakter (debounce 400 ms, GET /petitions/similar?title=) dan tersembunyi bila kosong.
- Draf lokal disimpan di localStorage agar tidak hilang. Bungkus akses localStorage dengan try/catch.
- Kirim memakai multipart/form-data: judul, isi, kategori (kode), instansi (kode), gambar (0-3 berkas). Dengan openapi-fetch, isi `bodySerializer` FormData.
- Setelah berhasil, menuju W09 (Pendukung Awal) untuk petisi baru.
- Komponen Upload: pakai milik FE 1 di components/ui bila sudah ada. Bila belum, buat di components/ui lewat PR kecil terpisah dan kabari FE 1.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- BATAS_PETISI: sudah 3 petisi draf atau menunggu pemeriksaan
- BERKAS_TERLALU_BESAR
- BERKAS_TIDAK_DIDUKUNG
- VALIDASI_GAGAL per isian
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `POST /api/v1/petitions`
Buat petisi baru sebagai draf
Body `multipart/form-data` → `BuatPetisiMultipartDto`:
- `gambar`: string[] — Gambar pendukung JPEG/PNG, maksimal 3 berkas, masing-masing <= 2 MiB.
- `instansi`: string — Kode instansi tujuan.
- `isi`: string — Isi petisi (100–3.000 karakter).
- `judul`: string — Judul petisi (10–80 karakter).
- `kategori`: string — Kode kategori.
Respons:
- `201` Petisi draf dibuat beserta tautan draf → `PetisiDibuatDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `409` BATAS_PETISI: sudah memiliki 3 petisi terbuka
- `413` BERKAS_TERLALU_BESAR: gambar > 2 MiB atau body > 7 MiB
- `422` VALIDASI_GAGAL atau BERKAS_TIDAK_DIDUKUNG
- `429` BATAS_LAJU
- `500` GALAT_INTERNAL

#### `GET /api/v1/petitions/similar`
Cari petisi publik yang mirip dengan judul
Parameter:
- query `title`: string — Calon judul petisi (10–80 karakter setelah spasi dirapikan).
Respons:
- `200` Maksimal 5 petisi publik yang mirip beserta skor dan alasan penolakan → `DaftarPetisiMiripDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK
- `422` VALIDASI_GAGAL: judul di luar 10–80 karakter (min_10/maks_80)
- `429` BATAS_LAJU
- `500` GALAT_INTERNAL

#### `GET /api/v1/categories`
Daftar kategori isu publik.
Respons:
- `200` Daftar kategori → `DaftarKategori`
- `304` Tidak berubah (ETag cocok)
- `429` BATAS_LAJU
- `500` GALAT_INTERNAL

#### `GET /api/v1/agencies`
Daftar instansi aktif.
Respons:
- `200` Daftar instansi aktif → `DaftarInstansi`
- `304` Tidak berubah (ETag cocok)
- `429` BATAS_LAJU
- `500` GALAT_INTERNAL

### Skema data

**`BuatPetisiMultipartDto`** — Skema dokumentasi `OpenAPI` untuk body multipart `POST /api/v1/petitions`.
- `gambar`: string[] — Gambar pendukung JPEG/PNG, maksimal 3 berkas, masing-masing <= 2 MiB.
- `instansi`: string — Kode instansi tujuan.
- `isi`: string — Isi petisi (100–3.000 karakter).
- `judul`: string — Judul petisi (10–80 karakter).
- `kategori`: string — Kode kategori.

**`PetisiDibuatDto`** — Respons pembuatan petisi baru. `Debug` tidak memuat token maupun tautan draf.
- `id`: string — Id petisi (UUID v7).
- `nomor`: string — Nomor publik `KWL-YYYY-NNNNNN`.
- `status`: string — Status awal (`draf`).
- `tautan_draf`: string — Tautan pribadi untuk mengumpulkan pendukung awal.
- `token_draf`: string — Token draf 32 karakter acak.

**`DaftarPetisiMiripDto`** — Daftar petisi mirip (FR-20).
- `data`: PetisiMiripDto[] — Maksimal 5 petisi publik yang mirip, urut skor tertinggi lalu dukungan terbanyak.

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

**`InstansiDto`** — Satu instansi.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`KategoriDto`** — Satu kategori isu.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`DaftarKategori`** — Daftar kategori terurut.
- `data`: KategoriDto[] — Kategori menurut urutan tampil.

**`DaftarInstansi`** — Daftar instansi aktif.
- `data`: InstansiDto[] — Instansi aktif terurut menurut nama.

## Mock

Tambahkan mock POST /petitions dan GET /petitions/similar.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-W08.md.
Kerjakan SCR-W08 (Form Buat Petisi) di branch johan sesuai brief itu.
Ambil desain dari Figma node 260:1171 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-w08): ...". Jangan tambahkan baris Co-Authored-By.
```
