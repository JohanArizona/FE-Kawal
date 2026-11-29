# SCR-G05 · Petisi Ditanggapi

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 1 | `rahma` | 3 | `/ditanggapi?agency=&stance=&page=` | FR-18 |

**File yang dikerjakan:** `src/app/(publik)/ditanggapi/page.tsx`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-G05 · Petisi Ditanggapi: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=254-696  (node `254:696`)
- Mobile G05: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=270-669  (node `270:669`)

## Isi layar

- Filter instansi dan sikap
- Daftar kartu dengan sikap, tanggal tanggapan, dan kutipan tanggapan
- Paginasi

## Aturan dan perilaku

- Urutan bawaan tanggal tanggapan terbaru.
- Tiap kartu menampilkan `ringkasan_tanggapan` (kutipan sekitar 200 karakter awal penjelasan tanggapan) sebagai kutipan di bawah judul. Potong maksimal tiga baris di web dan dua baris di seluler; isi lengkap ada di Detail Petisi.
- Filter di URL. Seluler memakai MOD-09.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- Kosong: Empty State
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `GET /api/v1/petitions/responded`
Daftar petisi yang sudah ditanggapi instansi
Parameter:
- query `agency`: string — Filter kode instansi.
- query `stance`: string — Filter sikap tanggapan (`ditindaklanjuti`, `dipertimbangkan`, `ditolak`).
- query `page`: integer — Nomor halaman (>= 1, baku 1).
- query `per_page`: integer — Jumlah item per halaman (1..=50, baku 12).
Respons:
- `200` Daftar petisi ditanggapi berpaginasi → `HalamanPetisiDitanggapiDto`
- `304` Tidak berubah (ETag cocok)
- `422` VALIDASI_GAGAL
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

**`HalamanPetisiDitanggapiDto`** — Halaman daftar petisi ditanggapi (FR-18).
- `data`: ButirPetisiDitanggapiDto[] — Daftar petisi yang sudah ditanggapi.
- `meta`: MetaHalamanDto — Metadata paginasi.

**`ButirPetisiDitanggapiDto`** — Satu butir daftar petisi yang sudah ditanggapi instansi (FR-18).
- `dipertimbangkan_dpr`: boolean — Apakah berlabel DPR.
- `gambar_utama`?: string | null — Tautan gambar utama, bila ada.
- `id`: string — Id petisi.
- `instansi`: InstansiDto — Instansi penanggap.
- `judul`: string — Judul petisi.
- `jumlah_dukungan`: integer — Jumlah dukungan.
- `kategori`: KategoriDto — Kategori isu.
- `nomor`: string — Nomor publik.
- `ringkasan_tanggapan`: string — Kutipan ~200 karakter awal penjelasan tanggapan terbit terbaru (`SCR-G05`).
- `sikap`: string — Sikap tanggapan terbit terbaru.
- `status`: string — Status petisi.
- `terbit_pada`: string — Waktu terbit tanggapan terbaru (RFC 3339).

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

**`DaftarInstansi`** — Daftar instansi aktif.
- `data`: InstansiDto[] — Instansi aktif terurut menurut nama.

## Mock

Tambahkan mock GET /petitions/responded.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-G05.md.
Kerjakan SCR-G05 (Petisi Ditanggapi) di branch rahma sesuai brief itu.
Ambil desain dari Figma node 254:696 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-g05): ...". Jangan tambahkan baris Co-Authored-By.
```
