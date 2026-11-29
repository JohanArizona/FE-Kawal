# SCR-P05 · Detail Petisi (Petugas)

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 1 | `rahma` | 4 | `/instansi/petisi/[id]` | FR-41 |

**File yang dikerjakan:** `src/app/instansi/(panel)/petisi/[id]/page.tsx`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-P05 · Detail Petisi (Petugas): https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=267-2182  (node `267:2182`)

## Isi layar

- Isi petisi
- Jumlah dukungan dan sebaran
- Tenggat
- Riwayat tanggapan dan alasan minta ulang
- Tombol Tulis Tanggapan atau Catat Tahap DPR
- Panel Diskusi warga berisi jumlah komentar dan tiga komentar teratas (hanya baca)

## Aturan dan perilaku

- Tombol muncul sesuai status.
- Bila `permintaan_ulang` tidak `null`, tampilkan kotak permintaan tanggapan ulang dari Admin di atas riwayat tanggapan: alasan, tanggal diminta, dan tenggat baru (14 hari). Tombol Tulis Tanggapan memakai tenggat ini. API hanya memberi permintaan ulang yang sedang aktif, bukan daftar permintaan lama; versi tanggapan lama tetap terlihat di `riwayat_tanggapan` dengan status digantikan.
- Bila `pembahasan_dpr` memuat `alat_kelengkapan` atau `catatan`, tampilkan di bagian tahap DPR.
- Petugas tidak bisa menulis komentar.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- AKSES_DITOLAK bila bukan instansinya
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `GET /api/v1/agency/petitions/{id}`
Detail petisi untuk petugas instansi
Parameter:
- path `id` (wajib): string — Id petisi
Respons:
- `200` Detail petisi petugas (dengan ETag bila ada draf) → `DetailPetisiPetugasDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK: lintas instansi atau bukan Petugas
- `404` TIDAK_DITEMUKAN
- `500` GALAT_INTERNAL

### Skema data

**`DetailPetisiPetugasDto`** — Detail lengkap petisi pada layar petugas instansi (FR-42).
- `dipertimbangkan_dpr`: boolean — Apakah berlabel DPR.
- `draf_tanggapan`?: null | TanggapanDto
- `gambar`: string[] — Tautan gambar petisi.
- `id`: string — Id petisi.
- `instansi`: InstansiDto — Instansi tujuan.
- `isi`: string — Isi petisi.
- `judul`: string — Judul petisi.
- `jumlah_dukungan`: integer — Jumlah dukungan saat ini.
- `kategori`: KategoriDto — Kategori isu.
- `lewat_tenggat`: boolean — Apakah melewati tenggat.
- `linimasa`: ButirLinimasaDto[] — Linimasa peristiwa petisi.
- `nomor`: string — Nomor publik.
- `pembahasan_dpr`?: null | PembahasanDprDto
- `permintaan_ulang`?: null | PermintaanUlangDto — Permintaan tanggapan ulang aktif dari Admin (`SCR-P05`), `null` bila tidak ada.
- `ringkasan_diskusi`: RingkasanDiskusiPetugasDto — Ringkasan diskusi hanya baca (B5).
- `riwayat_tanggapan`: TanggapanDto[] — Riwayat tanggapan yang sudah terbit atau digantikan.
- `sebaran`: SebaranProvinsiDto[] — Sebaran dukungan per provinsi.
- `sisa_hari`?: integer | null — Sisa hari WIB menuju tenggat.
- `status`: string — Status petisi.
- `tanggal_aktif`?: string | null — Waktu aktif.
- `tanggal_ambang`?: string | null — Waktu mencapai ambang 10.000.
- `tanggal_tutup`?: string | null — Batas dukungan.
- `tenggat_tanggapan`?: string | null — Tenggat tanggapan instansi.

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

**`KategoriDto`** — Satu kategori isu.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`ButirLinimasaDto`** — Satu butir linimasa publik petisi tanpa `oleh` (FR-45).
- `dari`?: string | null — Status sebelum peristiwa, bila berubah.
- `data`?: object | null — Data tambahan non-PII.
- `ke`: string — Status sesudah peristiwa.
- `peristiwa`: string — Kode peristiwa.
- `waktu`: string — Waktu kejadian (RFC 3339).

**`PermintaanUlangDto`** — Informasi permintaan tanggapan ulang aktif dari Admin (`SCR-P05`, FR-52).
- `alasan`: string — Alasan Admin meminta tanggapan ulang.
- `diminta_pada`: string — Waktu permintaan tanggapan ulang dibuat (RFC 3339).
- `tenggat`: string — Tenggat 14 hari baru untuk tanggapan ulang (RFC 3339).

**`PembahasanDprDto`** — Status pembahasan DPR pada satu petisi (FR-47, FR-48, SCR-P08).
- `alasan`?: string | null — Alasan bila `tidak_dibahas`.
- `alat_kelengkapan`?: string | null — Alat kelengkapan DPR yang membahas (mis. `"Komisi IX"`), bila ada.
- `catatan`?: string | null — Catatan tambahan opsional tahap DPR, bila ada.
- `diubah_pada`: string — Waktu terakhir diubah (RFC 3339).
- `status`: string — Status DPR (`dijadwalkan`, `tidak_dibahas`, `selesai`).
- `tanggal_pembahasan`?: string | null — Tanggal jadwal pembahasan (YYYY-MM-DD WIB), bila ada.
- `tautan_hasil`?: string | null — Tautan hasil `https://` bila `selesai`.

**`RingkasanDiskusiPetugasDto`** — Ringkasan diskusi hanya baca pada detail petugas (FR-57, B5).
- `jumlah_komentar`: integer — Jumlah komentar dan balasan berstatus `tampil`.
- `komentar_teratas`: CuplikanKomentarPetugasDto[] — Maksimal 3 komentar utama teratas.

**`CuplikanKomentarPetugasDto`** — Cuplikan satu komentar teratas untuk layar detail petugas (hanya baca, B5).
- `dibuat_pada`: string — Waktu dibuat (RFC 3339).
- `id`: string — Id komentar.
- `isi`?: string | null — Isi komentar.
- `jumlah_bermanfaat`: integer — Jumlah tanda Bermanfaat.
- `label_pendukung`: boolean — Label Pendukung.
- `penulis_nama`: string — Nama tampilan publik penulis.
- `penulis_provinsi`: string — Nama provinsi penulis.

**`SebaranProvinsiDto`** — Sebaran dukungan per provinsi tanpa identitas pendukung (FR-16, BR-16).
- `jumlah`: integer — Jumlah dukungan.
- `kode_provinsi`: string — Kode provinsi 2 digit.
- `nama_provinsi`: string — Nama provinsi.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-P05.md.
Kerjakan SCR-P05 (Detail Petisi (Petugas)) di branch rahma sesuai brief itu.
Ambil desain dari Figma node 267:2182 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-p05): ...". Jangan tambahkan baris Co-Authored-By.
```
