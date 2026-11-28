# Diskusi warga · Diskusi Warga (komentar)

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 2 | `johan` | 4 | `komponen di /petisi/[nomor]` | FR-57 sampai FR-62 |

**File yang dikerjakan:** `src/components/petisi/diskusi/*`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-W06 · Detail Petisi (bagian Diskusi): https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=277-3013  (node `277:3013`)
- SCR-W06 · Diskusi Kosong: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=396-7329  (node `396:7329`)
- MOD-10 · Modal Laporkan Komentar: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=386-6499  (node `386:6499`)
- MOD-11 · Modal Hapus Komentar: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=386-7043  (node `386:7043`)
- Komponen Comment Item, Comment Section, Utas Balasan di Revisi · Design System: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=384-654  (node `384:654`)

## Isi layar

- Judul Diskusi warga, jumlah komentar, keterangan "Diskusi tidak memengaruhi jumlah dukungan atau status petisi..."
- Urutan Teratas dan Terbaru (`sort=top|newest`)
- Daftar komentar, "Muat 20 komentar lagi"
- Kotak komentar dengan penghitung 0/1.000 dan centang Tampilkan label Pendukung
- Aksi Bermanfaat, Balas, Laporkan, serta Ubah dan Hapus pada komentar sendiri
- Balasan satu tingkat dengan Tampilkan atau Sembunyikan balasan
- Kartu Ikut berdiskusi (Guest) dengan tombol Masuk dan Daftar
- MOD-10 laporkan (lima alasan baku), MOD-11 hapus

## Aturan dan perilaku

- Ekspor `<Diskusi nomor status profil />`. FE 1 memasangnya di Detail Petisi.
- Guest: aksi apa pun membuka MOD-01. Petisi ditutup/ditolak: hanya baca dengan keterangan "Diskusi ditutup karena petisi ini sudah tidak menerima dukungan." Draf/menunggu pemeriksaan: tidak ada diskusi.
- Kirim nonaktif di bawah 5 karakter (5 sampai 1.000). Ubah hilang setelah 15 menit.
- Komentar disembunyikan: "Komentar ini disembunyikan Admin karena melanggar aturan diskusi." Dihapus: "Komentar ini telah dihapus penulis."
- Isi komentar teks polos. Jangan pakai dangerouslySetInnerHTML.
- Komentar tampil dengan nama depan, inisial, dan provinsi.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- Kosong: "Belum ada diskusi. Jadilah yang pertama menyampaikan pendapat."
- KOMENTAR_BATAS_LAJU: "Anda sudah mengirim 10 komentar dalam satu jam terakhir. Coba lagi nanti."
- KOMENTAR_PANJANG_SALAH
- KOMENTAR_BATAS_UBAH
- BUKAN_PENULIS
- LAPORAN_GANDA
- DISKUSI_DITUTUP
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `GET /api/v1/petitions/{number}/comments`
Daftar komentar utama dan cuplikan balasan petisi
Parameter:
- path `number` (wajib): string — Nomor publik petisi (KWL-YYYY-NNNNNN)
- query `sort`: string — Urutan: `top` (teratas, baku) atau `newest` (terbaru).
- query `page`: integer — Nomor halaman (>= 1, baku 1; 20 komentar utama per halaman).
Respons:
- `200` Daftar komentar utama beserta cuplikan 3 balasan pertama → `HalamanDiskusiDto`
- `304` Tidak berubah (ETag cocok, tanpa sesi)
- `404` TIDAK_DITEMUKAN: petisi tidak ada atau masih draf/menunggu pemeriksaan
- `422` VALIDASI_GAGAL: parameter sort atau page tidak sah
- `429` BATAS_LAJU
- `500` GALAT_INTERNAL

#### `POST /api/v1/petitions/{number}/comments`
Tulis komentar atau balasan pada petisi
Parameter:
- path `number` (wajib): string — Nomor publik petisi (KWL-YYYY-NNNNNN)
Body `application/json` → `TulisKomentarDto`:
- `induk_id`?: string | null — Id komentar induk bila membalas (opsional).
- `isi`: string — Isi teks polos (5–1.000 karakter setelah trim).
- `tampilkan_label_pendukung`?: boolean — Apakah penulis ingin menampilkan label Pendukung (baku `false`).
Respons:
- `201` Komentar tersimpan → `KomentarBalasanDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK (khusus warga) atau CSRF_TIDAK_SAH
- `404` TIDAK_DITEMUKAN atau KOMENTAR_TIDAK_DITEMUKAN
- `409` DISKUSI_DITUTUP: diskusi dalam keadaan hanya baca
- `422` KOMENTAR_PANJANG_SALAH: panjang di luar 5–1.000 karakter
- `429` KOMENTAR_BATAS_LAJU: melebihi 10 komentar per jam
- `500` GALAT_INTERNAL

#### `GET /api/v1/comments/{id}/replies`
Daftar semua balasan dari satu komentar utama
Parameter:
- path `id` (wajib): string — Id komentar utama
Respons:
- `200` Seluruh balasan urut dibuat_pada ASC → `DaftarBalasanDto`
- `304` Tidak berubah (ETag cocok, tanpa sesi)
- `404` KOMENTAR_TIDAK_DITEMUKAN atau TIDAK_DITEMUKAN
- `429` BATAS_LAJU
- `500` GALAT_INTERNAL

#### `PATCH /api/v1/comments/{id}`
Ubah isi komentar milik sendiri dalam 15 menit
Parameter:
- path `id` (wajib): string — Id komentar
Body `application/json` → `UbahKomentarDto`:
- `isi`: string — Isi teks polos baru (5–1.000 karakter setelah trim).
Respons:
- `200` Komentar diperbarui → `KomentarBalasanDto`
- `401` BELUM_MASUK
- `403` BUKAN_PENULIS, AKSES_DITOLAK, atau CSRF_TIDAK_SAH
- `404` KOMENTAR_TIDAK_DITEMUKAN
- `409` KOMENTAR_BATAS_UBAH: melewati batas 15 menit
- `422` KOMENTAR_PANJANG_SALAH
- `500` GALAT_INTERNAL

#### `DELETE /api/v1/comments/{id}`
Hapus komentar milik sendiri
Parameter:
- path `id` (wajib): string — Id komentar
Respons:
- `204` Komentar dihapus atau ditandai dihapus
- `401` BELUM_MASUK
- `403` BUKAN_PENULIS, AKSES_DITOLAK, atau CSRF_TIDAK_SAH
- `404` KOMENTAR_TIDAK_DITEMUKAN
- `500` GALAT_INTERNAL

#### `PUT /api/v1/comments/{id}/helpful`
Tandai komentar bermanfaat (idempoten)
Parameter:
- path `id` (wajib): string — Id komentar
Respons:
- `200` Tanda Bermanfaat tercatat → `HasilBermanfaatDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` KOMENTAR_TIDAK_DITEMUKAN
- `500` GALAT_INTERNAL

#### `DELETE /api/v1/comments/{id}/helpful`
Batalkan tanda komentar bermanfaat (idempoten)
Parameter:
- path `id` (wajib): string — Id komentar
Respons:
- `200` Tanda Bermanfaat dibatalkan → `HasilBermanfaatDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` KOMENTAR_TIDAK_DITEMUKAN
- `500` GALAT_INTERNAL

#### `POST /api/v1/comments/{id}/reports`
Laporkan komentar yang melanggar aturan diskusi
Parameter:
- path `id` (wajib): string — Id komentar
Body `application/json` → `LaporkanKomentarDto`:
- `alasan`: string — Kode alasan laporan: `sara_kebencian`, `fitnah_hoaks`, `spam_promosi`, `data_pribadi`, `di_luar_topik`.
Respons:
- `201` Laporan tercatat; status dapat berubah menjadi disembunyikan_otomatis pada pelapor ke-3 → `HasilLaporanDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK (melaporkan komentar sendiri atau bukan warga) atau CSRF_TIDAK_SAH
- `404` KOMENTAR_TIDAK_DITEMUKAN
- `409` LAPORAN_GANDA: warga sudah melaporkan komentar ini
- `422` VALIDASI_GAGAL: kode alasan tidak dikenal
- `500` GALAT_INTERNAL

### Skema data

**`HalamanDiskusiDto`** — Respons daftar komentar utama pada satu petisi (FR-57).
- `data`: KomentarUtamaDto[] — Daftar komentar utama halaman ini.
- `jumlah_komentar`: integer — Jumlah seluruh komentar dan balasan berstatus `tampil`.
- `keadaan_diskusi`: string — Keadaan diskusi (`terbuka` atau `hanya_baca`).
- `meta`: MetaHalamanDto — Metadata paginasi komentar utama.

**`KomentarUtamaDto`** — Representasi komentar utama beserta jumlah balasan dan cuplikan 3 balasan pertama (FR-57).
- `cuplikan_balasan`: KomentarBalasanDto[] — Maksimal 3 balasan pertama urut `dibuat_pada ASC`.
- `dapat_diubah`?: boolean | null — Hanya dikirim bila ada sesi warga.
- `dibuat_pada`: string — Waktu komentar dibuat.
- `diubah_pada`?: string | null — Waktu terakhir diubah penulis, bila pernah.
- `id`: string — Id komentar utama.
- `isi`?: string | null — Isi teks polos komentar, atau `null` bila tersembunyi/dihapus.
- `jumlah_balasan`: integer — Jumlah total balasan pada komentar ini.
- `jumlah_bermanfaat`: integer — Jumlah tanda Bermanfaat.
- `keterangan`?: string | null — Keterangan pengganti bila komentar tersembunyi atau dihapus.
- `label_pendukung`: boolean — `true` hanya bila penulis memilih tampilkan label DAN memang mendukung petisi ini.
- `milik_saya`?: boolean | null — Hanya dikirim bila ada sesi warga.
- `penulis_nama`: string — Nama tampilan publik penulis (nama depan + inisial nama belakang).
- `penulis_provinsi`: string — Nama provinsi penulis.
- `status`: string — Status komentar.
- `sudah_bermanfaat`?: boolean | null — Hanya dikirim bila ada sesi warga.
- `sudah_dilaporkan`?: boolean | null — Hanya dikirim bila ada sesi warga.

**`KomentarBalasanDto`** — Representasi balasan atau komentar tunggal pada tampilan diskusi publik (FR-57, BR-26).
- `dapat_diubah`?: boolean | null — Hanya dikirim bila ada sesi warga.
- `dibuat_pada`: string — Waktu komentar dibuat.
- `diubah_pada`?: string | null — Waktu terakhir diubah penulis, bila pernah.
- `id`: string — Id komentar.
- `induk_id`?: string | null — Id komentar utama bila ini balasan; `null` bila komentar utama.
- `isi`?: string | null — Isi teks polos komentar, atau `null` bila tersembunyi/dihapus.
- `jumlah_bermanfaat`: integer — Jumlah tanda Bermanfaat.
- `keterangan`?: string | null — Keterangan pengganti bila komentar tersembunyi atau dihapus.
- `label_pendukung`: boolean — `true` hanya bila penulis memilih tampilkan label DAN memang mendukung petisi ini.
- `milik_saya`?: boolean | null — Hanya dikirim bila ada sesi warga.
- `penulis_nama`: string — Nama tampilan publik penulis (nama depan + inisial nama belakang).
- `penulis_provinsi`: string — Nama provinsi penulis.
- `status`: string — Status komentar (`tampil`, `disembunyikan_otomatis`, `disembunyikan`, `dihapus`).
- `sudah_bermanfaat`?: boolean | null — Hanya dikirim bila ada sesi warga.
- `sudah_dilaporkan`?: boolean | null — Hanya dikirim bila ada sesi warga.

**`MetaHalamanDto`** — Metadata paginasi daftar petisi publik.
- `halaman`: integer — Halaman saat ini.
- `total`: integer — Total petisi yang cocok.
- `ukuran`: integer — Ukuran halaman.

**`TulisKomentarDto`** — Badan permintaan tulis komentar atau balasan (FR-58, FR-59).
- `induk_id`?: string | null — Id komentar induk bila membalas (opsional).
- `isi`: string — Isi teks polos (5–1.000 karakter setelah trim).
- `tampilkan_label_pendukung`?: boolean — Apakah penulis ingin menampilkan label Pendukung (baku `false`).

**`DaftarBalasanDto`** — Respons daftar seluruh balasan dari satu komentar utama (FR-57).
- `data`: KomentarBalasanDto[] — Seluruh balasan urut `dibuat_pada ASC`.

**`UbahKomentarDto`** — Badan permintaan ubah komentar (FR-61).
- `isi`: string — Isi teks polos baru (5–1.000 karakter setelah trim).

**`HasilBermanfaatDto`** — Respons tanda Bermanfaat (FR-60).
- `jumlah_bermanfaat`: integer — Jumlah tanda Bermanfaat terkini pada komentar.
- `sudah_bermanfaat`: boolean — Apakah warga ini saat ini menandai Bermanfaat.

**`LaporkanKomentarDto`** — Badan permintaan pelaporan komentar oleh warga (FR-62).
- `alasan`: string — Kode alasan laporan: `sara_kebencian`, `fitnah_hoaks`, `spam_promosi`, `data_pribadi`, `di_luar_topik`.

**`HasilLaporanDto`** — Respons pelaporan komentar (FR-62).
- `status_komentar`: string — Status komentar setelah laporan dicatat.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/DISKUSI.md.
Kerjakan Diskusi warga (Diskusi Warga (komentar)) di branch johan sesuai brief itu.
Ambil desain dari Figma node 277:3013 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(diskusi): ...". Jangan tambahkan baris Co-Authored-By.
```
