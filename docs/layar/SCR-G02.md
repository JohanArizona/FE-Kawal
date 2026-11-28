# SCR-G02 · Hasil Pencarian

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 1 | `rahma` | 1 | `/petisi?q=&category=&agency=&status=&sort=&page=` | FR-14 |

**File yang dikerjakan:** `src/app/(publik)/petisi/page.tsx`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-G02 · Hasil Pencarian: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=254-352  (node `254:352`)
- SCR-G02 · Kosong: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=375-5340  (node `375:5340`)
- Mobile SCR-G02: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=270-455  (node `270:455`)
- Mobile Kosong: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=375-9713  (node `375:9713`)

## Isi layar

- Kotak pencarian
- Filter kategori, instansi, status
- Pilihan urutan (newest, most_supported, closing_soon)
- Grid kartu 12 per halaman dan `<Pagination>`

## Aturan dan perilaku

- Semua filter tersimpan di URL agar bisa dibagikan. Baca `searchParams` di Server Component.
- Nilai category dan agency memakai kode dari /categories dan /agencies.
- Di seluler, filter dibuka lewat MOD-09 (Modal Saring dan Urutkan, FE 1) sebagai bottom sheet.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- Tanpa hasil: `<EmptyState judul="Belum ada petisi yang cocok." keterangan="Coba kata kunci lain atau hapus filter.">`
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `GET /api/v1/petitions`
Daftar dan cari petisi publik
Parameter:
- query `q`: string — Kata kunci pencarian teks penuh (`indonesian`, maksimal 200 karakter).
- query `category`: string — Filter kode kategori.
- query `agency`: string — Filter kode instansi.
- query `status`: string — Filter kode status publik (status non-publik ditolak 422).
- query `sort`: string — Urutan: `newest` (baku), `most_supported`, atau `closing_soon`.
- query `page`: integer — Nomor halaman (>= 1, baku 1).
- query `per_page`: integer — Jumlah item per halaman (1..=50, baku 12).
Respons:
- `200` Daftar petisi publik berpaginasi → `HalamanPetisiDto`
- `304` Tidak berubah (ETag cocok)
- `422` VALIDASI_GAGAL: parameter page, per_page, q, status, atau sort tidak sah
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

**`HalamanPetisiDto`** — Respons berpaginasi daftar petisi publik.
- `data`: RingkasanPetisiDto[] — Ringkasan petisi publik pada halaman ini.
- `meta`: MetaHalamanDto — Metadata paginasi.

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

**`InstansiDto`** — Satu instansi.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`KategoriDto`** — Satu kategori isu.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`MetaHalamanDto`** — Metadata paginasi daftar petisi publik.
- `halaman`: integer — Halaman saat ini.
- `total`: integer — Total petisi yang cocok.
- `ukuran`: integer — Ukuran halaman.

**`DaftarKategori`** — Daftar kategori terurut.
- `data`: KategoriDto[] — Kategori menurut urutan tampil.

**`DaftarInstansi`** — Daftar instansi aktif.
- `data`: InstansiDto[] — Instansi aktif terurut menurut nama.

## Mock

Sudah ada mock GET /petitions dengan filter. Tambahkan data bila perlu.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-G02.md.
Kerjakan SCR-G02 (Hasil Pencarian) di branch rahma sesuai brief itu.
Ambil desain dari Figma node 254:352 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-g02): ...". Jangan tambahkan baris Co-Authored-By.
```
