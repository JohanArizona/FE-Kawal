# SCR-W09 · Pendukung Awal

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 2 | `johan` | 2 | `/saya/petisi/[id]/pendukung-awal` | FR-21 |

**File yang dikerjakan:** `src/app/(warga)/saya/petisi/[id]/pendukung-awal/page.tsx`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-W09 · Pendukung Awal: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=260-1381  (node `260:1381`)
- Mobile W09: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=273-1351  (node `273:1351`)

## Isi layar

- Hitungan x dari 5
- Tautan pribadi (`tautan_draf`) dan tombol salin
- Tombol bagikan (MOD-08)
- Daftar nama depan pendukung awal

## Aturan dan perilaku

- Tidak ada GET detail per id. Ambil dari GET /me/petitions lalu cari id-nya.
- Setelah 5 pendukung, berubah menjadi keterangan menunggu pemeriksaan.
- Draf bisa diubah atau dibatalkan hanya sebelum ada pendukung awal (409 DRAF_TERKUNCI).
- Salin tautan memunculkan toast "Tautan pribadi disalin".

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- DRAF_TERKUNCI
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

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

#### `PATCH /api/v1/me/petitions/{id}`
Ubah draf petisi sebelum ada pendukung awal
Parameter:
- path `id` (wajib): string — Id petisi
Body `application/json` → `UbahDrafDto`:
- `instansi`?: string | null — Kode instansi baru, opsional.
- `isi`?: string | null — Isi baru (100–3.000 karakter), opsional.
- `judul`?: string | null — Judul baru (10–80 karakter), opsional.
- `kategori`?: string | null — Kode kategori baru, opsional.
Respons:
- `204` Draf berhasil diperbarui
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` TIDAK_DITEMUKAN
- `409` DRAF_TERKUNCI: sudah ada pendukung awal atau bukan draf
- `422` VALIDASI_GAGAL
- `429` BATAS_LAJU
- `500` GALAT_INTERNAL

#### `DELETE /api/v1/me/petitions/{id}`
Batalkan draf petisi sebelum ada pendukung awal
Parameter:
- path `id` (wajib): string — Id petisi
Respons:
- `204` Draf dan gambarnya dihapus
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` TIDAK_DITEMUKAN
- `409` DRAF_TERKUNCI: sudah ada pendukung awal atau bukan draf
- `429` BATAS_LAJU
- `500` GALAT_INTERNAL

### Skema data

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

**`InstansiDto`** — Satu instansi.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`KategoriDto`** — Satu kategori isu.
- `kode`: string — Kode stabil huruf kecil `snake_case`.
- `nama`: string — Nama tampilan dalam bahasa Indonesia.

**`PenolakanRingkasDto`** — Blok alasan penolakan ringkas pada daftar "Petisi Saya" (FR-33).
- `alasan`: string[] — Daftar kode alasan penolakan.
- `alasan_teks`: string[] — Daftar teks alasan penolakan berbahasa Indonesia.
- `catatan`?: string | null — Catatan tambahan Admin, bila ada.

**`MetaKursorDto`** — Metadata paginasi berbasis kursor.
- `kursor_berikut`?: string | null — Kursor untuk mengambil halaman berikutnya, atau `null` bila halaman terakhir.

**`UbahDrafDto`** — Perubahan sebagian pada draf petisi (FR-65). Field tak dikenal ditolak.
- `instansi`?: string | null — Kode instansi baru, opsional.
- `isi`?: string | null — Isi baru (100–3.000 karakter), opsional.
- `judul`?: string | null — Judul baru (10–80 karakter), opsional.
- `kategori`?: string | null — Kode kategori baru, opsional.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-W09.md.
Kerjakan SCR-W09 (Pendukung Awal) di branch johan sesuai brief itu.
Ambil desain dari Figma node 260:1381 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-w09): ...". Jangan tambahkan baris Co-Authored-By.
```
