# SCR-A10 · Moderasi Komentar

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 2 | `johan` | 5 | `/admin/komentar?tab=` | FR-63 |

**File yang dikerjakan:** `src/app/admin/(panel)/komentar/page.tsx`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-A10 · Moderasi Komentar: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=386-6324  (node `386:6324`)
- Tab Disembunyikan otomatis: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=396-7917  (node `396:7917`)
- Tab Disembunyikan: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=396-8080  (node `396:8080`)
- Tab Dipulihkan: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=396-8243  (node `396:8243`)
- MOD-12 · Modal Sembunyikan Komentar: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=386-7572  (node `386:7572`)

## Isi layar

- Tab Dilaporkan, Disembunyikan otomatis, Disembunyikan, Dipulihkan dengan jumlah (`tab=reported|auto_hidden|hidden|restored`)
- Tabel Komentar, Petisi, Laporan (jumlah dan alasan terbanyak), Status, Aksi
- Tombol Sembunyikan (MOD-12), Pulihkan, Abaikan

## Aturan dan perilaku

- Pulihkan hanya untuk komentar tersembunyi.
- MOD-12: kutipan komentar, alasan baku wajib, catatan untuk penulis.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- Kosong: "Belum ada komentar yang perlu ditinjau."
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `GET /api/v1/admin/comments`
Daftar moderasi komentar per tab (dilaporkan, sembunyi otomatis, disembunyikan, dipulihkan)
Parameter:
- query `tab`: string — Tab moderasi: `reported` (baku), `auto_hidden`, `hidden`, atau `restored`.
- query `after`: string — Kursor dari `meta.kursor_berikut` halaman sebelumnya.
- query `limit`: integer — Jumlah item per halaman (1..=50, baku 20).
Respons:
- `200` Halaman moderasi komentar beserta jumlah tiap tab → `HalamanModerasiKomentarDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK
- `422` VALIDASI_GAGAL: tab, after, atau limit tidak sah
- `500` GALAT_INTERNAL

#### `POST /api/v1/admin/comments/{id}/hide`
Sembunyikan komentar melanggar aturan beserta notifikasi wajib ke penulis
Parameter:
- path `id` (wajib): string — Id komentar
Body `application/json` → `SembunyikanKomentarDto`:
- `alasan`?: string | null — Kode alasan penyembunyian (wajib).
- `catatan`?: string | null — Catatan moderasi opsional (maksimal 500 karakter).
Respons:
- `200` Komentar disembunyikan → `HasilModerasiKomentarDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` KOMENTAR_TIDAK_DITEMUKAN
- `422` VALIDASI_GAGAL: alasan wajib atau catatan melebihi 500 karakter
- `500` GALAT_INTERNAL

#### `POST /api/v1/admin/comments/{id}/restore`
Pulihkan komentar tersembunyi menjadi tampil kembali
Parameter:
- path `id` (wajib): string — Id komentar
Respons:
- `200` Komentar dipulihkan ke status tampil → `HasilModerasiKomentarDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` KOMENTAR_TIDAK_DITEMUKAN
- `422` VALIDASI_GAGAL: komentar tidak dalam status tersembunyi
- `500` GALAT_INTERNAL

#### `POST /api/v1/admin/comments/{id}/dismiss`
Abaikan laporan menunggu pada komentar tanpa menyembunyikannya
Parameter:
- path `id` (wajib): string — Id komentar
Respons:
- `200` Laporan menunggu diabaikan → `HasilModerasiKomentarDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` KOMENTAR_TIDAK_DITEMUKAN
- `500` GALAT_INTERNAL

### Skema data

**`HalamanModerasiKomentarDto`** — Halaman antrean moderasi komentar Admin (FR-63).
- `data`: ButirModerasiDto[] — Daftar komentar pada tab ini.
- `meta`: MetaModerasiKomentarDto — Metadata kursor dan jumlah tiap tab.

**`ButirModerasiDto`** — Satu butir antrean moderasi komentar Admin (FR-63).
- `alasan_sembunyi`?: string | null — Alasan penyembunyian oleh Admin, bila ada.
- `catatan_sembunyi`?: string | null — Catatan moderasi Admin, bila ada.
- `dibuat_pada`: string — Waktu komentar dibuat.
- `dipulihkan_pada`?: string | null — Waktu terakhir dipulihkan, bila ada.
- `disembunyikan_pada`?: string | null — Waktu disembunyikan, bila ada.
- `id`: string — Id komentar.
- `induk_id`?: string | null — Id komentar utama bila ini balasan.
- `isi`: string — Isi teks polos komentar.
- `jumlah_laporan`: integer — Total laporan warga masuk.
- `penulis_nama`: string — Nama tampilan penulis.
- `penulis_provinsi`: string — Provinsi penulis.
- `petisi`: RingkasanPetisiModerasiDto — Ringkasan petisi tempat komentar berada.
- `rincian_alasan`: RincianAlasanDto[] — Rincian jumlah laporan per alasan (tanpa identitas pelapor).
- `status`: string — Status komentar saat ini.

**`RingkasanPetisiModerasiDto`** — Ringkasan petisi pada antrean moderasi komentar Admin.
- `id`: string — Id petisi.
- `judul`: string — Judul petisi.
- `nomor`: string — Nomor publik petisi.

**`RincianAlasanDto`** — Jumlah laporan per alasan tanpa identitas pelapor (FR-63).
- `alasan`: string — Kode alasan laporan.
- `jumlah`: integer — Jumlah laporan dengan alasan ini.

**`MetaModerasiKomentarDto`** — Metadata paginasi dan jumlah tab moderasi Admin.
- `jumlah_tab`: HitunganTabModerasiDto — Jumlah komentar di keempat tab moderasi.
- `kursor_berikut`?: string | null — Kursor halaman berikutnya, atau `null`.

**`HitunganTabModerasiDto`** — Jumlah komentar pada setiap tab moderasi Admin (FR-63).
- `dilaporkan`: integer — Tab `reported`.
- `dipulihkan`: integer — Tab `restored`.
- `disembunyikan`: integer — Tab `hidden`.
- `disembunyikan_otomatis`: integer — Tab `auto_hidden`.

**`SembunyikanKomentarDto`** — Badan permintaan sembunyikan komentar oleh Admin (FR-63).
- `alasan`?: string | null — Kode alasan penyembunyian (wajib).
- `catatan`?: string | null — Catatan moderasi opsional (maksimal 500 karakter).

**`HasilModerasiKomentarDto`** — Respons aksi moderasi komentar oleh Admin (FR-63).
- `id`: string — Id komentar.
- `status`: string — Status komentar setelah aksi moderasi.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-A10.md.
Kerjakan SCR-A10 (Moderasi Komentar) di branch johan sesuai brief itu.
Ambil desain dari Figma node 386:6324 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-a10): ...". Jangan tambahkan baris Co-Authored-By.
```
