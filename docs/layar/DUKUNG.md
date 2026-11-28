# MOD-01, MOD-02, SCR-W07 · Alur Dukung

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 2 | `johan` | 2 | `komponen + /petisi/[nomor]/terima-kasih` | FR-28, FR-29, FR-30 |

**File yang dikerjakan:** `src/components/petisi/TombolDukung.tsx, src/components/petisi/ModalAjakanMasuk.tsx, src/app/(warga)/petisi/[nomor]/terima-kasih/page.tsx`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- MOD-01 · Modal Ajakan Masuk: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=269-2314  (node `269:2314`)
- MOD-02 · Modal Konfirmasi Dukungan: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=269-2500  (node `269:2500`)
- SCR-W07 · Dukungan Tercatat: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=256-1249  (node `256:1249`)
- Mobile MOD-01: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=284-2138  (node `284:2138`)
- Mobile MOD-02: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=284-2326  (node `284:2326`)
- Mobile W07: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=271-1266  (node `271:1266`)

## Isi layar

- `TombolDukung`: menerima `petisi` (DetailPetisiDto) dan `profil` (ProfilDto atau null)
- MOD-01: pesan perlu masuk, tombol Masuk, Daftar, Nanti saja. Contoh lengkap sudah ada di /dev/komponen.
- MOD-02: judul petisi, nama warga, centang terima kabar (aktif bawaan), Dukung Sekarang, Batal
- W07: ikon berhasil, jumlah dukungan terbaru, tombol bagikan (MOD-08 dari FE 1), tautan kembali ke petisi

## Aturan dan perilaku

- Guest menekan Dukung → MOD-01. Masuk dan Daftar membawa `?lanjut=/petisi/{nomor}`.
- Warga → MOD-02 → POST supports dengan `kunciIdempotensi()`. Buat kunci SEKALI saat modal dibuka, pakai ulang bila diulang.
- Tombol Dukung Sekarang nonaktif (loading) selama permintaan berjalan supaya tidak terkirim dua kali.
- Berhasil → `/petisi/{nomor}/terima-kasih?jumlah=<jumlah_dukungan>` lalu tampilkan angka itu.
- SUDAH_MENDUKUNG → refresh halaman supaya tampil keadaan W06b.
- MOD-01 juga dipakai FE 1 untuk tombol Buat petisi Guest. Ekspor `ModalAjakanMasuk` dengan props `open`, `onClose`, `lanjut`, `judul`, `deskripsi`.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- PEMBUAT_TIDAK_BOLEH
- PETISI_TIDAK_MENERIMA_DUKUNGAN
- BATAS_LAJU
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `POST /api/v1/petitions/{id}/supports`
Dukung petisi publik
Parameter:
- path `id` (wajib): string — Id petisi
- header `Idempotency-Key` (wajib): string — Kunci idempoten UUID v4/v7 wajib
Body `application/json` → `DukunganMasukanDto`:
- `terima_kabar`?: boolean — Apakah warga bersedia menerima kabar pembaruan petisi (baku `true`).
Respons:
- `201` Dukungan tercatat → `HasilDukunganDto`
- `400` IDEMPOTENCY_KEY_WAJIB
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` TIDAK_DITEMUKAN: petisi tidak ada atau non-publik
- `409` SUDAH_MENDUKUNG (detail.tanggal_dukungan), PETISI_TIDAK_MENERIMA_DUKUNGAN, atau IDEMPOTENCY_SEDANG_DIPROSES
- `422` VALIDASI_GAGAL atau IDEMPOTENCY_KEY_BEDA_ISI
- `429` BATAS_LAJU
- `500` GALAT_INTERNAL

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

### Skema data

**`DukunganMasukanDto`** — Badan permintaan dukungan petisi (opsional; baku `terima_kabar = true`).
- `terima_kabar`?: boolean — Apakah warga bersedia menerima kabar pembaruan petisi (baku `true`).

**`HasilDukunganDto`** — Respons pencatatan dukungan publik (PRD §11).
- `dipertimbangkan_dpr`: boolean — Apakah petisi dipertimbangkan DPR (`true` sejak 100.000 dukungan).
- `jumlah_dukungan`: integer — Jumlah dukungan petisi setelah penambahan.
- `petisi_id`: string — Id petisi yang didukung.
- `status`: string — Status petisi saat ini.
- `tenggat_tanggapan`?: string | null — Tenggat tanggapan instansi (terisi saat ambang 10.000 tercapai).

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

## Mock

Tambahkan mock POST /petitions/{id}/supports (cek header Idempotency-Key).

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/DUKUNG.md.
Kerjakan MOD-01, MOD-02, SCR-W07 (Alur Dukung) di branch johan sesuai brief itu.
Ambil desain dari Figma node 269:2314 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(dukung): ...". Jangan tambahkan baris Co-Authored-By.
```
