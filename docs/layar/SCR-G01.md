# SCR-G01 · Beranda (Guest)

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 1 | `rahma` | 1 | `/` | FR-13 |

**File yang dikerjakan:** `src/app/(publik)/page.tsx`

> Versi awal halaman ini sudah ada sebagai contoh alur data. Sempurnakan sesuai Figma.

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- Web / Beranda · Revisi: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=175-136  (node `175:136`)
- Mobile / Beranda · Revisi: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=177-139  (node `177:139`)

## Isi layar

- Navigasi atas sudah ada (komponen Nav). Di hero merah, Figma memakai Nav theme on-brand. Atur supaya Beranda Guest memakai `<Nav theme="on-brand">` (boleh lewat layout terpisah atau prop).
- Hero "Apa yang ingin kamu kawal?" dengan kotak pencarian besar (`<SearchBox size="hero">`) dan foto latar tipis.
- Banner tiga slide (komponen Banner di Figma) bila ada di frame.
- Topik "Sedang ramai" berupa chip dari `topik_ramai` (klik menuju `/petisi?category=<kode>`).
- Kartu "Sedang dikawal" dari `sedang_dikawal` memakai `<PetitionCard>`.
- Bagian "Cara kerja" tiga langkah berlatar merah (komponen Step di Figma).
- Ajakan Buat petisi dan Footer.

## Aturan dan perilaku

- Kartu petisi tidak menampilkan nomor petisi (nomor hanya di Detail Petisi).
- Tombol Buat petisi untuk Guest membuka MOD-01 (Modal Ajakan Masuk) buatan FE 2. Sebelum MOD-01 siap, arahkan ke `/masuk?lanjut=/buat`.
- Bila pengguna sudah masuk sebagai warga, halaman `/` menampilkan SCR-W00 (sudah diatur di page.tsx).

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- Memuat: skeleton kartu
- Galat server: pesan "Terjadi kesalahan. Coba lagi. Kode {id_permintaan}."
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `GET /api/v1/home`
Beranda publik: topik sedang ramai dan petisi sedang dikawal
Respons:
- `200` Data beranda publik (cache 60 detik) → `BerandaDto`
- `304` Tidak berubah (ETag cocok)
- `429` BATAS_LAJU
- `500` GALAT_INTERNAL

#### `GET /api/v1/stats`
Statistik petisi publik beranda
Respons:
- `200` Statistik publik → `StatistikDto`
- `304` Tidak berubah (ETag cocok)
- `429` BATAS_LAJU
- `500` GALAT_INTERNAL

### Skema data

**`BerandaDto`** — Ringkasan Beranda publik (FR-13, A7).
- `sedang_dikawal`: RingkasanPetisiDto[] — Maksimal 6 petisi `menunggu_tanggapan` atau `ditanggapi`, urut aktivitas terbaru.
- `topik_ramai`: TopikRamaiDto[] — Maksimal 5 kategori dengan dukungan terbanyak dalam 7 hari terakhir (kosong hingga Tahap 5).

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

**`TopikRamaiDto`** — Satu kategori pada blok "Sedang ramai" di Beranda publik (FR-13).
- `jumlah_dukungan`: integer — Jumlah dukungan baru dalam 7 hari terakhir.
- `kode`: string — Kode kategori.
- `nama`: string — Nama kategori.

**`StatistikDto`** — Statistik publik beranda (FR-13).
- `petisi_aktif`: integer — Total petisi berstatus `aktif`.
- `petisi_ditanggapi`: integer — Total petisi berstatus `ditanggapi`.
- `petisi_publik`: integer — Total petisi publik.
- `total_dukungan`: integer — Total dukungan seluruh petisi publik.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-G01.md.
Kerjakan SCR-G01 (Beranda (Guest)) di branch rahma sesuai brief itu.
Ambil desain dari Figma node 175:136 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-g01): ...". Jangan tambahkan baris Co-Authored-By.
```
