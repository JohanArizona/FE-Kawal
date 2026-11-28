# SCR-P04 · Kotak Masuk Instansi

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 1 | `rahma` | 4 | `/instansi?tab=` | FR-41 |

**File yang dikerjakan:** `src/app/instansi/(panel)/page.tsx`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-P04 · Kotak Masuk Instansi: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=267-2055  (node `267:2055`)
- Tab Ditanggapi: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=350-17111  (node `350:17111`)
- Tab Dipertimbangkan DPR: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=350-17236  (node `350:17236`)

## Isi layar

- Tab Menunggu Tanggapan, Ditanggapi, Dipertimbangkan DPR
- Kartu dengan sisa hari dan tanda Lewat Tenggat
- Tombol Lihat tanggapan atau Lihat detail di tab lain

## Aturan dan perilaku

- Urut tenggat terdekat.
- Daftar berkursor: tombol "Muat lebih banyak" memakai `meta.kursor_berikut`.
- Tab di URL.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- Kosong per tab: Empty State
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `GET /api/v1/agency/inbox`
Kotak masuk petisi instansi
Parameter:
- query `status`: string — Filter status petisi (`menunggu_tanggapan`, `ditanggapi`, `dijadwalkan_dpr`, `tidak_dibahas`, `selesai`).
- query `after`: string — Kursor dari `meta.kursor_berikut`.
- query `limit`: integer — Jumlah item per halaman (1..=50, baku 20).
Respons:
- `200` Daftar petisi milik instansi urut tenggat terdekat → `HalamanKotakMasukDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK: khusus Petugas
- `422` VALIDASI_GAGAL
- `500` GALAT_INTERNAL

### Skema data

**`HalamanKotakMasukDto`** — Halaman kotak masuk petugas atau pengawasan Admin.
- `data`: ButirAntreanInstansiDto[] — Daftar butir petisi.
- `meta`: MetaKursorDto — Metadata kursor.

**`ButirAntreanInstansiDto`** — Satu butir kotak masuk petugas atau pengawasan Admin (FR-41, FR-50).
- `ada_draf`: boolean — Apakah saat ini sudah ada draf tanggapan tersimpan.
- `dipertimbangkan_dpr`: boolean — Apakah berlabel DPR.
- `id`: string — Id petisi.
- `instansi`: InstansiDto — Instansi tujuan.
- `judul`: string — Judul petisi.
- `jumlah_dukungan`: integer — Jumlah dukungan saat ini.
- `kategori`: KategoriDto — Kategori isu.
- `lewat_tenggat`: boolean — `true` bila status `menunggu_tanggapan` dan sudah lewat tenggat (BR-09).
- `nomor`: string — Nomor publik.
- `sisa_hari`?: integer | null — Sisa hari WIB menuju tenggat (negatif bila lewat).
- `status`: string — Status petisi.
- `tanggal_ambang`?: string | null — Waktu mencapai ambang 10.000, bila ada.
- `tenggat_tanggapan`?: string | null — Tenggat tanggapan instansi, bila ada.

**`InstansiDto`** — Satu instansi.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`KategoriDto`** — Satu kategori isu.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`MetaKursorDto`** — Metadata paginasi berbasis kursor.
- `kursor_berikut`?: string | null — Kursor untuk mengambil halaman berikutnya, atau `null` bila halaman terakhir.

## Mock

Tambahkan mock GET /agency/inbox (peran petugas).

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-P04.md.
Kerjakan SCR-P04 (Kotak Masuk Instansi) di branch rahma sesuai brief itu.
Ambil desain dari Figma node 267:2055 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-p04): ...". Jangan tambahkan baris Co-Authored-By.
```
