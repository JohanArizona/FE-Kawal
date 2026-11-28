# SCR-A06 · Pengawasan Tanggapan

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 2 | `johan` | 4 | `/admin/pengawasan` | FR-50, FR-51, FR-52 |

**File yang dikerjakan:** `src/app/admin/(panel)/pengawasan/page.tsx`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-A06 · Pengawasan Tanggapan: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=266-1906  (node `266:1906`)
- MOD-05 · Modal Pengalihan: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=269-3012  (node `269:3012`)
- MOD-06 · Modal Tanggapan Ulang: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=269-3140  (node `269:3140`)

## Isi layar

- Filter instansi dan status
- Tabel petisi, instansi, tenggat, sisa hari, status
- Tanda merah Lewat Tenggat
- Tombol Alihkan (MOD-05) dan Minta Ulang (MOD-06)

## Aturan dan perilaku

- Alihkan hanya untuk Menunggu Tanggapan yang belum pernah dialihkan. Minta Ulang hanya untuk Ditanggapi.
- MOD-05: instansi baru, alasan wajib, peringatan hanya sekali. MOD-06: alasan wajib, keterangan tenggat 14 hari.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- SUDAH_DIALIHKAN
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `GET /api/v1/admin/monitoring`
Daftar pengawasan tenggat tanggapan
Parameter:
- query `agency`: string — Filter kode instansi.
- query `status`: string — Filter status (`menunggu_tanggapan`, `ditanggapi`, atau `lewat_tenggat`).
- query `after`: string — Kursor dari `meta.kursor_berikut`.
- query `limit`: integer — Jumlah item per halaman (1..=50, baku 20).
Respons:
- `200` Daftar petisi diawasi urut tenggat terdekat → `HalamanKotakMasukDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK: khusus Admin
- `422` VALIDASI_GAGAL
- `500` GALAT_INTERNAL

#### `POST /api/v1/admin/petitions/{id}/reassign`
Alihkan petisi ke instansi lain
Parameter:
- path `id` (wajib): string — Id petisi
Body `application/json` → `AlihkanInstansiDto`:
- `alasan`: string — Alasan pengalihan (10–1.000 karakter).
- `instansi`: string — Kode instansi tujuan baru.
Respons:
- `200` Petisi dialihkan dengan tenggat 30 hari baru → `HasilPengalihanDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` TIDAK_DITEMUKAN
- `409` SUDAH_DIALIHKAN atau TRANSISI_TIDAK_SAH
- `422` VALIDASI_GAGAL: instansi sama/tidak dikenal atau alasan < 10 karakter
- `500` GALAT_INTERNAL

#### `POST /api/v1/admin/petitions/{id}/request-revision`
Minta tanggapan ulang dari instansi
Parameter:
- path `id` (wajib): string — Id petisi
Body `application/json` → `MintaUlangDto`:
- `alasan`: string — Alasan permintaan tanggapan ulang (10–1.000 karakter).
Respons:
- `200` Permintaan ulang tercatat dan tanggapan lama menjadi digantikan → `HasilMintaUlangDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` TIDAK_DITEMUKAN
- `409` TRANSISI_TIDAK_SAH: petisi bukan berstatus ditanggapi
- `422` VALIDASI_GAGAL: alasan < 10 karakter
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

**`AlihkanInstansiDto`** — Badan permintaan pengalihan instansi (`POST /api/v1/admin/petitions/{id}/reassign`, FR-51).
- `alasan`: string — Alasan pengalihan (10–1.000 karakter).
- `instansi`: string — Kode instansi tujuan baru.

**`HasilPengalihanDto`** — Respons pengalihan instansi berhasil.
- `instansi_baru`: string — Kode instansi tujuan baru.
- `petisi_id`: string — Id petisi.
- `tenggat_baru`: string — Tenggat tanggapan 30 hari baru (RFC 3339).

**`MintaUlangDto`** — Badan permintaan tanggapan ulang (`POST /api/v1/admin/petitions/{id}/request-revision`, FR-52).
- `alasan`: string — Alasan permintaan tanggapan ulang (10–1.000 karakter).

**`HasilMintaUlangDto`** — Respons permintaan tanggapan ulang berhasil.
- `petisi_id`: string — Id petisi.
- `tanggapan_lama_id`: string — Id tanggapan lama yang ditandai `digantikan`.
- `tenggat_baru`: string — Tenggat tanggapan ulang 14 hari baru (RFC 3339).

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-A06.md.
Kerjakan SCR-A06 (Pengawasan Tanggapan) di branch johan sesuai brief itu.
Ambil desain dari Figma node 266:1906 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-a06): ...". Jangan tambahkan baris Co-Authored-By.
```
