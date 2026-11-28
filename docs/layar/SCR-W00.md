# SCR-W00 · Beranda Warga · Linimasa

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 1 | `rahma` | 1 | `/ (setelah masuk)` | FR-13, FR-33, FR-39 |

**File yang dikerjakan:** `src/app/(publik)/page.tsx (cabang peran warga) dan src/components/beranda/*`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-W00 · Beranda Warga (Sudah Masuk): https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=338-3624  (node `338:3624`)
- SCR-W00 · Filter Hampir 10.000: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=350-4022  (node `350:4022`)
- SCR-W00 · Filter Baru ditanggapi: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=350-4434  (node `350:4434`)
- SCR-W00 · Filter Petisi baru: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=350-4846  (node `350:4846`)
- Mobile SCR-W00: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=339-2469  (node `339:2469`)

## Isi layar

- Web tiga kolom. Kiri berisi profil dan menu pintas, tengah berisi linimasa, kanan berisi ringkasan, draf yang perlu dilanjutkan, dan Sedang ramai.
- Kotak ajakan "Apa yang ingin kamu kawal hari ini" menuju `/buat`.
- Chip filter Terbaru, Hampir 10.000, Baru ditanggapi, Petisi baru (`filter=newest|near_10000|newly_responded|new_petitions`).
- Kiriman linimasa: kepala kiriman, isi, kartu petisi dengan gambar dan kemajuan, baris aksi Dukung, Bagikan, Tanya Asisten.
- Banner tiga slide di atas linimasa, berganti otomatis tiap 4 detik dan bisa digeser manual.
- Kerangka memuat di bawah untuk gulir tanpa akhir.

## Aturan dan perilaku

- Kiriman dimuat 10 per halaman memakai kursor (`after`, `limit=10`, lanjut dari `meta.kursor_berikut`, null berarti habis). Pakai IntersectionObserver.
- Seluler satu kolom dengan ringkasan tiga angka dan pengingat draf di atas linimasa.
- Bagikan membuka MOD-08 (FE 1). Dukung memakai komponen `TombolDukung` dari FE 2. Tanya Asisten membuka OVL-03 dari FE 2 (web) atau menuju panel penuh (seluler).
- Filter tersimpan di URL (`/?filter=near_10000`).

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- Memuat: skeleton kiriman
- Linimasa kosong untuk filter tertentu: Empty State
- Akhir daftar: teks kecil penutup
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `GET /api/v1/me/feed`
Linimasa kronologis Beranda Warga
Parameter:
- query `filter`: string — Filter linimasa: `newest` (baku), `near_10000`, `newly_responded`, atau `new_petitions`.
- query `after`: string — Kursor dari `meta.kursor_berikut`.
- query `limit`: integer — Jumlah item per halaman (1..=50, baku 20).
Respons:
- `200` Daftar peristiwa linimasa warga urut waktu terbaru → `HalamanFeedWargaDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK
- `422` VALIDASI_GAGAL
- `500` GALAT_INTERNAL

#### `GET /api/v1/me/petitions`
Daftar petisi buatan sendiri
Parameter:
- query `after`: string — Kursor dari `meta.kursor_berikut` halaman sebelumnya.
- query `limit`: integer — Jumlah item per halaman (1..=50, baku 20).
Respons:
- `200` Daftar petisi buatan warga → `HalamanPetisiSayaDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK
- `422` VALIDASI_GAGAL
- `500` GALAT_INTERNAL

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

**`HalamanFeedWargaDto`** — Halaman linimasa kronologis Beranda Warga.
- `data`: ButirFeedWargaDto[] — Daftar butir urut kronologis terbaru (`waktu DESC`).
- `meta`: MetaKursorDto — Metadata kursor.

**`ButirFeedWargaDto`** — Satu butir linimasa kronologis Beranda Warga (`GET /api/v1/me/feed`, FR-13).
- `dukungan_saya`?: null | DukunganSayaRingkasDto
- `jenis`: string — Jenis peristiwa (`petisi_baru`, `ambang_10000`, `tanggapan_terbit`, `perkembangan_didukung`).
- `petisi`: RingkasanPetisiDto — Ringkasan petisi terkait.
- `waktu`: string — Waktu kejadian (RFC 3339).

**`DukunganSayaRingkasDto`** — Status dukungan pribadi warga terhadap petisi ini (FR-15).
- `tanggal`: string — Waktu dukungan dicatat.
- `terima_kabar`: boolean — Apakah menerima kabar pembaruan.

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

**`MetaKursorDto`** — Metadata paginasi berbasis kursor.
- `kursor_berikut`?: string | null — Kursor untuk mengambil halaman berikutnya, atau `null` bila halaman terakhir.

**`HalamanPetisiSayaDto`** — Halaman daftar "Petisi Saya".
- `data`: PetisiSayaDto[] — Daftar petisi buatan sendiri.
- `meta`: MetaKursorDto — Metadata kursor.

**`PetisiSayaDto`** — Satu butir pada daftar "Petisi Saya". `Debug` tidak memuat `tautan_draf`.
- `dibuat_pada`: string — Waktu dibuat.
- `dipertimbangkan_dpr`: boolean — Apakah dipertimbangkan DPR.
- `gambar_utama`?: string | null — Tautan gambar utama (`/api/v1/files/{id}`), bila ada.
- `id`: string — Id petisi.
- `instansi`: InstansiDto — Instansi tujuan.
- `judul`: string — Judul petisi.
- `jumlah_dukungan`: integer — Jumlah dukungan.
- `jumlah_pendukung_awal`: integer — Jumlah pendukung awal.
- `kategori`: KategoriDto — Kategori.
- `nomor`: string — Nomor publik.
- `penolakan`?: null | PenolakanRingkasDto
- `status`: string — Status siklus hidup.
- `tanggal_aktif`?: string | null — Waktu aktif.
- `tanggal_tutup`?: string | null — Batas akhir dukungan.
- `tautan_draf`?: string | null — Tautan draf pribadi bila status masih `draf` atau `menunggu_pemeriksaan`.

**`PenolakanRingkasDto`** — Blok alasan penolakan ringkas pada daftar "Petisi Saya" (FR-33).
- `alasan`: string[] — Daftar kode alasan penolakan.
- `alasan_teks`: string[] — Daftar teks alasan penolakan berbahasa Indonesia.
- `catatan`?: string | null — Catatan tambahan Admin, bila ada.

**`BerandaDto`** — Ringkasan Beranda publik (FR-13, A7).
- `sedang_dikawal`: RingkasanPetisiDto[] — Maksimal 6 petisi `menunggu_tanggapan` atau `ditanggapi`, urut aktivitas terbaru.
- `topik_ramai`: TopikRamaiDto[] — Maksimal 5 kategori dengan dukungan terbanyak dalam 7 hari terakhir (kosong hingga Tahap 5).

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-W00.md.
Kerjakan SCR-W00 (Beranda Warga · Linimasa) di branch rahma sesuai brief itu.
Ambil desain dari Figma node 338:3624 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-w00): ...". Jangan tambahkan baris Co-Authored-By.
```
