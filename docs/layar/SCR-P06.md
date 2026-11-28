# SCR-P06 dan P07 · Form dan Pratinjau Tanggapan

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 1 | `rahma` | 4 | `/instansi/petisi/[id]/tanggapan, .../pratinjau` | FR-43, FR-44 |

**File yang dikerjakan:** `src/app/instansi/(panel)/petisi/[id]/tanggapan/page.tsx dan .../pratinjau/page.tsx`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-P06 · Form Tanggapan: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=268-2145  (node `268:2145`)
- SCR-P07 · Pratinjau Tanggapan: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=268-2245  (node `268:2245`)
- MOD-07 · Modal Konfirmasi Terbit: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=269-3260  (node `269:3260`)

## Isi layar

- Pilihan sikap (RadioCard ditindaklanjuti, dipertimbangkan, ditolak)
- Editor penjelasan dengan penghitung minimal 300 karakter
- Unggah lampiran PDF maksimal 3 (10 MB per berkas)
- Status simpan otomatis
- Tombol Pratinjau
- Pratinjau: tampilan sama dengan publik, tombol Kembali Ubah dan Terbitkan
- MOD-07: peringatan tanggapan tidak dapat diubah, ringkasan sikap, Terbitkan, Batal

## Aturan dan perilaku

- Simpan otomatis tiap 30 detik lewat PUT .../response. Respons membawa ETag, simpan berikutnya wajib header If-Match dengan nilai itu. 412 VERSI_BERUBAH berarti muat ulang draf.
- Terbitkan wajib Idempotency-Key (`kunciIdempotensi()`).
- Buat komponen Upload di `components/ui` (FE 1 pemilik). FE 2 memakainya di W08.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- BERKAS_TERLALU_BESAR
- BERKAS_TIDAK_DIDUKUNG
- TANGGAPAN_SUDAH_TERBIT
- VERSI_BERUBAH
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `PUT /api/v1/agency/petitions/{id}/response`
Simpan draf tanggapan instansi
Parameter:
- path `id` (wajib): string — Id petisi
- header `If-Match`: string | null — ETag versi draf sebelumnya (wajib saat memperbarui draf yang sudah ada)
Body `application/json` → `SimpanDrafDto`:
- `penjelasan`?: string | null — Penjelasan tanggapan, opsional saat draf.
- `sikap`?: string | null — Sikap instansi (`ditindaklanjuti`, `dipertimbangkan`, `ditolak`), opsional saat draf.
Respons:
- `200` Draf diperbarui beserta ETag baru → `TanggapanDto`
- `201` Draf baru dibuat beserta ETag awal → `TanggapanDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` TIDAK_DITEMUKAN
- `409` TANGGAPAN_SUDAH_TERBIT atau TRANSISI_TIDAK_SAH
- `412` VERSI_BERUBAH: header If-Match hilang atau tidak cocok
- `422` VALIDASI_GAGAL
- `500` GALAT_INTERNAL

#### `POST /api/v1/agency/petitions/{id}/response/attachments`
Unggah lampiran PDF draf tanggapan
Parameter:
- path `id` (wajib): string — Id petisi
Body `multipart/form-data` → `UnggahLampiranMultipartDto`:
- `berkas`: string — Berkas PDF (magic `%PDF-`, ≤ 10 MiB, maks 3 per draf).
Respons:
- `201` Lampiran PDF tersimpan → `LampiranTanggapanDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` TIDAK_DITEMUKAN
- `409` TANGGAPAN_SUDAH_TERBIT atau TRANSISI_TIDAK_SAH
- `413` BERKAS_TERLALU_BESAR (> 10 MiB atau body > 11 MiB)
- `422` BERKAS_TIDAK_DIDUKUNG atau VALIDASI_GAGAL (maks 3 lampiran)
- `500` GALAT_INTERNAL

#### `DELETE /api/v1/agency/petitions/{id}/response/attachments/{attachment_id}`
Hapus lampiran PDF dari draf tanggapan
Parameter:
- path `id` (wajib): string — Id petisi
- path `attachment_id` (wajib): string — Id lampiran
Respons:
- `204` Lampiran dihapus
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` TIDAK_DITEMUKAN
- `500` GALAT_INTERNAL

#### `POST /api/v1/agency/petitions/{id}/response/publish`
Terbitkan tanggapan instansi
Parameter:
- path `id` (wajib): string — Id petisi
- header `Idempotency-Key` (wajib): string — Kunci idempoten UUID v4/v7 wajib
Respons:
- `200` Tanggapan terbit dan siaran diantrekan → `TanggapanDto`
- `400` IDEMPOTENCY_KEY_WAJIB
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` TIDAK_DITEMUKAN
- `409` TANGGAPAN_SUDAH_TERBIT, TRANSISI_TIDAK_SAH, atau IDEMPOTENCY_SEDANG_DIPROSES
- `422` VALIDASI_GAGAL (sikap wajib, penjelasan >= 300 karakter)
- `500` GALAT_INTERNAL

### Skema data

**`SimpanDrafDto`** — Badan permintaan simpan draf tanggapan (`PUT /api/v1/agency/petitions/{id}/response`, FR-43).
- `penjelasan`?: string | null — Penjelasan tanggapan, opsional saat draf.
- `sikap`?: string | null — Sikap instansi (`ditindaklanjuti`, `dipertimbangkan`, `ditolak`), opsional saat draf.

**`TanggapanDto`** — Tanggapan instansi (draf, terbit, atau digantikan) beserta daftar lampirannya (FR-43, FR-44).
- `diubah_pada`: string — Waktu terakhir diubah (RFC 3339).
- `id`: string — Id tanggapan.
- `instansi`: InstansiDto — Instansi saat tanggapan ditulis.
- `lampiran`: LampiranTanggapanDto[] — Daftar lampiran PDF.
- `penjelasan`?: string | null — Penjelasan tanggapan.
- `sikap`?: string | null — Sikap instansi (`ditindaklanjuti`, `dipertimbangkan`, `ditolak`), `null` bila draf belum memilih.
- `status`: string — Status tanggapan (`draf`, `terbit`, `digantikan`).
- `terbit_pada`?: string | null — Waktu terbit (RFC 3339), bila sudah terbit.
- `versi_draf`: integer — Versi draf untuk header `ETag` / `If-Match`.

**`InstansiDto`** — Satu instansi.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`LampiranTanggapanDto`** — Informasi satu berkas lampiran PDF tanggapan (FR-43).
- `id`: string — Id lampiran (juga kunci berkas di `/api/v1/files/{id}`).
- `nama`: string — Nama asli berkas PDF.
- `tautan`: string — Tautan unduh berkas (`/api/v1/files/{id}`).
- `ukuran`: integer — Ukuran berkas dalam byte.
- `urutan`: integer — Urutan tampil (1..=3).

**`UnggahLampiranMultipartDto`** — Skema `OpenAPI` untuk unggah lampiran PDF multipart.
- `berkas`: string — Berkas PDF (magic `%PDF-`, ≤ 10 MiB, maks 3 per draf).

## Mock

Tambahkan mock untuk endpoint di atas yang membalas 501 BELUM_ADA_MOCK. Tulis di `src/mocks/rute/publik.ts` atau `src/mocks/rute/instansi.ts`. Bentuk data harus mengikuti skema di atas.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-P06.md.
Kerjakan SCR-P06 dan P07 (Form dan Pratinjau Tanggapan) di branch rahma sesuai brief itu.
Ambil desain dari Figma node 268:2145 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-p06): ...". Jangan tambahkan baris Co-Authored-By.
```
