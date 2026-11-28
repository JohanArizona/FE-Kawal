# SCR-A03 · Dasbor Admin

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 2 | `johan` | 3 | `/admin` | FR-49 |

**File yang dikerjakan:** `src/app/admin/(panel)/page.tsx`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-A03 · Dasbor Admin: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=265-1736  (node `265:1736`)

## Isi layar

- Kartu angka (antrean, menunggu tanggapan, lewat tenggat, menunggu tahap DPR)
- Daftar 5 petisi antrean terlama
- Daftar petisi lewat tenggat
- Pengingat moderasi berisi jumlah komentar dilaporkan dan tombol Tinjau komentar

## Aturan dan perilaku

- Kartu bisa diklik menuju halaman terkait.
- Pengingat moderasi tersembunyi bila tidak ada laporan menunggu.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `GET /api/v1/admin/dashboard`
Dasbor angka pengawasan Admin
Respons:
- `200` Angka dasbor pengawasan Admin → `DasborAdminDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK: khusus Admin
- `500` GALAT_INTERNAL

### Skema data

**`DasborAdminDto`** — Angka agregat dasbor pengawasan Admin (`GET /api/v1/admin/dashboard`, FR-49, B5).
- `antrean_pemeriksaan`: integer — Petisi menunggu pemeriksaan Admin.
- `komentar_dilaporkan`: integer — Komentar di antrean moderasi Admin (`dilaporkan` + `disembunyikan_otomatis`).
- `lewat_tenggat`: integer — Petisi `menunggu_tanggapan` yang sudah melewati tenggat.
- `menunggu_tahap_dpr`: integer — Petisi `ditanggapi` berlabel DPR yang belum dicatat tahap DPR-nya.
- `menunggu_tanggapan`: integer — Petisi berstatus `menunggu_tanggapan`.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-A03.md.
Kerjakan SCR-A03 (Dasbor Admin) di branch johan sesuai brief itu.
Ambil desain dari Figma node 265:1736 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-a03): ...". Jangan tambahkan baris Co-Authored-By.
```
