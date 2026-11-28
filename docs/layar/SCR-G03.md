# SCR-G03 / W06 / W06b / G07 · Detail Petisi (semua keadaan)

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 1 | `rahma` | 2 | `/petisi/[nomor]` | FR-15, FR-16, FR-17, FR-18, FR-28, FR-45, FR-46 |

**File yang dikerjakan:** `src/app/(publik)/petisi/[nomor]/page.tsx dan src/components/petisi/detail/*`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-G03 · Detail Petisi: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=255-708  (node `255:708`)
- SCR-G03 · Ditanggapi: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=375-4637  (node `375:4637`)
- SCR-G03 · Ditutup: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=375-4991  (node `375:4991`)
- SCR-W06 · Sudah Masuk: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=277-3013  (node `277:3013`)
- SCR-W06b · Sudah Mendukung: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=256-988  (node `256:988`)
- SCR-G07 · Ditolak: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=323-4187  (node `323:4187`)
- Mobile G03: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=271-721  (node `271:721`)
- Mobile W06: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=278-1678  (node `278:1678`)
- Mobile W06b: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=271-1027  (node `271:1027`)
- Mobile G07: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=327-2315  (node `327:2315`)

## Isi layar

- Breadcrumb, label status, nomor, judul (text-h1), meta instansi, pembuat, tanggal tayang.
- Galeri gambar (gambar utama 760x428 radius 16 dan thumbnail) dan isi petisi (text-body-l, teks polos, pertahankan baris baru dengan `whitespace-pre-line`).
- Kartu dukungan di kolom kanan (Card abu, radius 16, padding 28): jumlah, kemajuan ke 10.000 dan 100.000, sisa waktu, tombol Dukung, tombol Bagikan.
- Sebaran dukungan per provinsi (/distribution). Identitas pendukung tidak ditampilkan.
- Linimasa peristiwa (/timeline).
- Tanggapan resmi dan riwayat tanggapan (dari `tanggapan[]`): sikap (StatusTag ditindaklanjuti/dipertimbangkan/ditolak), penjelasan, lampiran PDF.
- Tombol Tanya Asisten (membuka panel Asisten dari FE 2).
- Bagian Diskusi warga (komponen `Diskusi` dari FE 2).
- Karosel satu baris "Petisi lain yang mungkin Anda dukung" (GET /petitions dengan category yang sama, per_page 6, buang petisi ini).

## Aturan dan perilaku

- SATU rute untuk semua keadaan. Tentukan tampilan dari data: `status`, `dukungan_saya`, `lewat_tenggat`, `dipertimbangkan_dpr`, `penolakan`.
- Guest (G03): tombol Dukung membuka MOD-01. Warga belum mendukung (W06): Dukung membuka MOD-02. Warga sudah mendukung (W06b, `dukungan_saya` terisi): ganti tombol dengan "Anda sudah mendukung petisi ini pada {tanggal}."
- Tombol Dukung disembunyikan bila petisi tidak menerima dukungan (status bukan aktif sampai tahap DPR, atau lewat tanggal_tutup). Keadaan Ditutup menampilkan "Masa dukungan petisi ini telah berakhir pada {tanggal}."
- Status ditolak (G07): tanpa tombol Dukung dan tanpa sebaran. Tampilkan Alasan penolakan (`penolakan.alasan_teks`, `catatan`), kartu penolakan dengan petisi serupa, tombol Lihat petisi serupa dan Buat petisi baru. Diskusi hanya baca.
- Tanda merah Lewat Tenggat (`<StatusTag status="lewat_tenggat">`) bila `lewat_tenggat` true.
- Metadata: pakai `generateMetadata` dari blok `og` (judul, deskripsi, gambar).
- Setelah warga mendukung, angka pakai `jumlah_dukungan` dari respons dukungan, bukan angka cache (bisa telat 15 detik).
- Bagian milik FE 2 dipasang sebagai komponen: `<TombolDukung petisi={...} profil={...} />`, `<Diskusi nomor=... status=... profil=... />`, `<TombolAsisten petisi={...} />`. Sebelum FE 2 selesai, taruh placeholder kecil di posisi yang sama.
- Nomor petisi di path adalah `KWL-2026-000123`. Aksi (dukung, asisten) memakai `id` UUID dari detail.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- 404: `notFound()` bila TIDAK_DITEMUKAN
- Memuat: skeleton
- Tanggapan belum ada: kotak abu "Belum ada tanggapan resmi"
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `GET /api/v1/petitions/{number}`
Detail petisi publik lengkap dengan Open Graph
Parameter:
- path `number` (wajib): string — Nomor publik petisi (KWL-YYYY-NNNNNN)
Respons:
- `200` Detail petisi publik → `DetailPetisiDto`
- `304` Tidak berubah (ETag cocok)
- `404` TIDAK_DITEMUKAN: nomor tidak sah, tidak ada, atau non-publik
- `429` BATAS_LAJU
- `500` GALAT_INTERNAL

#### `GET /api/v1/petitions/{number}/distribution`
Sebaran dukungan petisi per provinsi
Parameter:
- path `number` (wajib): string — Nomor publik petisi (KWL-YYYY-NNNNNN)
Respons:
- `200` Sebaran agregat per provinsi (cache 60 detik) → `SebaranDukunganDto`
- `304` Tidak berubah (ETag cocok)
- `404` TIDAK_DITEMUKAN
- `429` BATAS_LAJU
- `500` GALAT_INTERNAL

#### `GET /api/v1/petitions/{number}/timeline`
Linimasa publik peristiwa petisi
Parameter:
- path `number` (wajib): string — Nomor publik petisi (KWL-YYYY-NNNNNN)
Respons:
- `200` Daftar peristiwa linimasa kronologis → `LinimasaDto`
- `304` Tidak berubah (ETag cocok)
- `404` TIDAK_DITEMUKAN
- `429` BATAS_LAJU
- `500` GALAT_INTERNAL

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

### Skema data

**`DetailPetisiDto`** — Detail petisi publik lengkap tanpa identitas pembuat (FR-15, FR-17, FR-18, BR-16).
- `contoh_pertanyaan`: string[] — Tiga contoh pertanyaan dinamis untuk Asisten Petisi (FR-34).
- `dipertimbangkan_dpr`: boolean — Apakah dipertimbangkan DPR.
- `dukungan_saya`?: null | DukunganSayaRingkasDto
- `gambar`: string[] — Daftar tautan gambar petisi.
- `instansi`: InstansiDto — Instansi tujuan.
- `isi`: string — Isi lengkap petisi.
- `judul`: string — Judul petisi.
- `jumlah_dukungan`: integer — Jumlah dukungan saat ini.
- `kategori`: KategoriDto — Kategori isu.
- `lewat_tenggat`: boolean — `true` bila status `menunggu_tanggapan` dan waktu sekarang melewati tenggat (BR-09).
- `nomor`: string — Nomor publik `KWL-YYYY-NNNNNN`.
- `og`: OpenGraphDto — Metadata Open Graph untuk berbagi (FR-17).
- `pembahasan_dpr`?: null | PembahasanDprDto
- `penolakan`?: null | PenolakanPublikDto
- `sisa_hari`?: integer | null — Sisa hari menuju tenggat aktif dalam hari WIB.
- `status`: string — Kode status siklus hidup.
- `tanggal_aktif`?: string | null — Waktu petisi aktif.
- `tanggal_ambang`?: string | null — Waktu ambang tercapai.
- `tanggal_tutup`?: string | null — Batas akhir dukungan.
- `tanggapan`: TanggapanDto[] — Daftar tanggapan instansi publik (`terbit` dan riwayat `digantikan`, urut terbaru).
- `tenggat_tanggapan`?: string | null — Tenggat tanggapan instansi.

**`DukunganSayaRingkasDto`** — Status dukungan pribadi warga terhadap petisi ini (FR-15).
- `tanggal`: string — Waktu dukungan dicatat.
- `terima_kabar`: boolean — Apakah menerima kabar pembaruan.

**`InstansiDto`** — Satu instansi.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`KategoriDto`** — Satu kategori isu.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`OpenGraphDto`** — Data Open Graph untuk tombol bagikan (FR-17).
- `deskripsi`: string — 160 karakter pertama isi petisi.
- `gambar`?: string | null — Tautan gambar utama, bila ada.
- `judul`: string — Judul petisi.
- `jumlah_dukungan`: integer — Jumlah dukungan saat ini.

**`PembahasanDprDto`** — Status pembahasan DPR pada satu petisi (FR-47, FR-48).
- `alasan`?: string | null — Alasan bila `tidak_dibahas`.
- `diubah_pada`: string — Waktu terakhir diubah (RFC 3339).
- `status`: string — Status DPR (`dijadwalkan`, `tidak_dibahas`, `selesai`).
- `tanggal_pembahasan`?: string | null — Tanggal jadwal pembahasan (YYYY-MM-DD WIB), bila ada.
- `tautan_hasil`?: string | null — Tautan hasil `https://` bila `selesai`.

**`PenolakanPublikDto`** — Blok penolakan publik untuk petisi berstatus `ditolak` (FR-18, AT-31).
- `alasan`: string[] — Daftar kode alasan penolakan.
- `alasan_teks`: string[] — Daftar teks alasan penolakan berbahasa Indonesia.
- `catatan`?: string | null — Catatan tambahan Admin, bila ada.
- `petisi_serupa`?: null | PetisiSerupaDto
- `tanggal`: string — Waktu keputusan penolakan.

**`PetisiSerupaDto`** — Rujukan petisi serupa pada blok penolakan publik (FR-18).
- `judul`: string — Judul petisi serupa.
- `nomor`: string — Nomor publik petisi serupa.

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

**`LampiranTanggapanDto`** — Informasi satu berkas lampiran PDF tanggapan (FR-43).
- `id`: string — Id lampiran (juga kunci berkas di `/api/v1/files/{id}`).
- `nama`: string — Nama asli berkas PDF.
- `tautan`: string — Tautan unduh berkas (`/api/v1/files/{id}`).
- `ukuran`: integer — Ukuran berkas dalam byte.
- `urutan`: integer — Urutan tampil (1..=3).

**`SebaranDukunganDto`** — Respons sebaran provinsi dukungan petisi (FR-16).
- `data`: SebaranProvinsiDto[] — Daftar agregat dukungan per provinsi.
- `total`: integer — Total baris dukungan.

**`SebaranProvinsiDto`** — Sebaran dukungan per provinsi tanpa identitas pendukung (FR-16, BR-16).
- `jumlah`: integer — Jumlah dukungan.
- `kode_provinsi`: string — Kode provinsi 2 digit.
- `nama_provinsi`: string — Nama provinsi.

**`LinimasaDto`** — Respons linimasa publik petisi (FR-45).
- `data`: ButirLinimasaDto[] — Daftar peristiwa urut kronologis.

**`ButirLinimasaDto`** — Satu butir linimasa publik petisi tanpa `oleh` (FR-45).
- `dari`?: string | null — Status sebelum peristiwa, bila berubah.
- `data`?: object | null — Data tambahan non-PII.
- `ke`: string — Status sesudah peristiwa.
- `peristiwa`: string — Kode peristiwa.
- `waktu`: string — Waktu kejadian (RFC 3339).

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

**`MetaHalamanDto`** — Metadata paginasi daftar petisi publik.
- `halaman`: integer — Halaman saat ini.
- `total`: integer — Total petisi yang cocok.
- `ukuran`: integer — Ukuran halaman.

## Mock

Mock GET /petitions/{number} sudah ada. Tambahkan mock /distribution dan /timeline, serta variasi data (ditanggapi dengan tanggapan, ditolak dengan penolakan, ditutup).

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-G03.md.
Kerjakan SCR-G03 / W06 / W06b / G07 (Detail Petisi (semua keadaan)) di branch rahma sesuai brief itu.
Ambil desain dari Figma node 255:708 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-g03): ...". Jangan tambahkan baris Co-Authored-By.
```
