# SCR-I01 sampai I10 · Halaman Info

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 1 | `rahma` | 5 | `/info/[slug]` | FR-14 |

**File yang dikerjakan:** `src/app/(publik)/info/[slug]/page.tsx dan konten di src/content/info/*.md(x)`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- INFO · Cara kerja: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=346-3722  (node `346:3722`)
- INFO · Aturan petisi: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=346-3900  (node `346:3900`)
- INFO · Rapor instansi: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=346-4072  (node `346:4072`)
- INFO · Tentang kami: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=346-4247  (node `346:4247`)
- INFO · Pusat bantuan: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=346-4419  (node `346:4419`)
- INFO · Hubungi kami: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=346-4594  (node `346:4594`)
- INFO · Panduan menanggapi: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=346-4766  (node `346:4766`)
- INFO · Syarat & ketentuan: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=346-4941  (node `346:4941`)
- INFO · Kebijakan privasi: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=346-5113  (node `346:5113`)
- INFO · Aksesibilitas: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=346-5285  (node `346:5285`)
- Mobile INFO · Cara kerja: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=347-2486  (node `347:2486`)

## Isi layar

- Judul dan subjudul
- Isi artikel (salin teks dari frame Figma)
- Daftar halaman info lain di samping (web) atau di bawah artikel (seluler)

## Aturan dan perilaku

- Satu layout untuk sepuluh halaman. Isi disimpan sebagai data atau file konten per slug.
- Cara kerja: enam langkah dari menulis petisi sampai dipertimbangkan DPR. Aturan petisi: syarat isi dan tujuh alasan penolakan baku.
- Rapor instansi (`/info/rapor-instansi`, SCR-I03) tidak lagi statis: angka per instansi diambil dari `GET /api/v1/agencies/report`. Tiap instansi menampilkan jumlah wajib dijawab, tepat waktu, lewat tenggat, dan masih berjalan. Bila `rata_hari_terlambat` tidak `null`, tampilkan rata-rata keterlambatan dalam hari. Penjelasan "Cara membaca rapor" tetap teks statis dari Figma.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- Slug tidak dikenal: 404 (sudah diatur)
- Rapor kosong (`data` kosong): Empty State "Belum ada instansi yang wajib menjawab."
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `GET /api/v1/agencies/report`
Rapor kepatuhan tanggapan seluruh instansi aktif (hanya untuk halaman Rapor instansi)
Respons:
- `200` Rapor kepatuhan seluruh instansi aktif (cache 60 detik) → `DaftarRaporInstansiDto`
- `304` Tidak berubah (ETag cocok)
- `429` BATAS_LAJU
- `500` GALAT_INTERNAL

### Skema data

**`DaftarRaporInstansiDto`** — Daftar rapor kepatuhan seluruh instansi aktif (`GET /api/v1/agencies/report`, SCR-I03).
- `data`: RaporInstansiDto[] — Rapor tiap instansi aktif.

**`RaporInstansiDto`** — Rapor kepatuhan satu instansi aktif (`SCR-I03`).
- `instansi`: InstansiDto — Identitas instansi.
- `wajib_dijawab`: integer — Jumlah petisi yang masuk kewajiban tanggapan (>= 10.000 dukungan).
- `tepat_waktu`: integer — Jumlah petisi ditanggapi tepat waktu.
- `lewat_tenggat`: integer — Jumlah petisi lewat tenggat (belum dijawab atau dijawab terlambat).
- `masih_berjalan`: integer — Jumlah petisi masih menunggu tanggapan dan belum lewat tenggat.
- `rata_hari_terlambat`?: number | null — Rata-rata hari keterlambatan WIB untuk petisi lewat tenggat (`null` bila tidak ada keterlambatan).

**`InstansiDto`** — Satu instansi.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

## Mock

Tambahkan mock `GET /api/v1/agencies/report` di `src/mocks/rute/publik.ts` dengan bentuk `DaftarRaporInstansiDto`. Halaman info lain tidak butuh mock.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-I.md.
Kerjakan SCR-I01 sampai I10 (Halaman Info) di branch rahma sesuai brief itu.
Ambil desain dari Figma node 346:3722 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-i): ...". Jangan tambahkan baris Co-Authored-By.
```
