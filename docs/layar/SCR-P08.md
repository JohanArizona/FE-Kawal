# SCR-P08 · Form Tahap DPR

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 1 | `rahma` | 4 | `/instansi/petisi/[id]/dpr` | FR-47, FR-48 |

**File yang dikerjakan:** `src/app/instansi/(panel)/petisi/[id]/dpr/page.tsx`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-P08 · Form Tahap DPR: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=268-2306  (node `268:2306`)

## Isi layar

- Pilihan Dijadwalkan atau Tidak Dibahas
- Tanggal pembahasan
- Alat kelengkapan DPR (misalnya "Komisi IX")
- Alasan
- Catatan (opsional)
- Tautan hasil (setelah tanggal lewat)

## Aturan dan perilaku

- Isian muncul sesuai pilihan.
- `alat_kelengkapan` 2 sampai 120 karakter: wajib bila Dijadwalkan, opsional bila Tidak dibahas.
- `catatan` opsional, maksimal 1.000 karakter, untuk kedua pilihan. Kirim `null` bila kosong.
- Alat kelengkapan dan catatan yang tersimpan (`PembahasanDprDto`) ditampilkan di Detail Petisi petugas (SCR-P05) dan di form hasil.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- TRANSISI_TIDAK_SAH
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `POST /api/v1/agency/petitions/{id}/dpr`
Catat keputusan tahap DPR
Parameter:
- path `id` (wajib): string — Id petisi
Body `application/json` → `CatatDprDto`:
- `alasan`?: string | null — Alasan tidak dibahas (10–1.000 karakter), wajib bila `tidak_dibahas`.
- `alat_kelengkapan`?: string | null — Nama alat kelengkapan DPR (mis. `"Komisi IX"`, 2–120 karakter); wajib bila `dijadwalkan`, opsional bila `tidak_dibahas`.
- `catatan`?: string | null — Catatan tambahan opsional (maksimal 1.000 karakter).
- `keputusan`: string — Keputusan DPR: `dijadwalkan` atau `tidak_dibahas`.
- `tanggal`?: string | null — Tanggal jadwal pembahasan format `YYYY-MM-DD` (WIB), wajib bila `dijadwalkan`.
Respons:
- `200` Tahap DPR tercatat → `PembahasanDprDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` TIDAK_DITEMUKAN
- `409` TRANSISI_TIDAK_SAH: belum ditanggapi atau tidak berlabel DPR
- `422` VALIDASI_GAGAL: tanggal/alasan tidak sah
- `500` GALAT_INTERNAL

#### `POST /api/v1/agency/petitions/{id}/dpr/result`
Catat hasil pembahasan DPR
Parameter:
- path `id` (wajib): string — Id petisi
Body `application/json` → `HasilDprDto`:
- `tautan`: string — Tautan resmi hasil pembahasan (`https://...`).
Respons:
- `200` Hasil DPR tercatat dan status menjadi selesai → `PembahasanDprDto`
- `401` BELUM_MASUK
- `403` AKSES_DITOLAK atau CSRF_TIDAK_SAH
- `404` TIDAK_DITEMUKAN
- `409` TRANSISI_TIDAK_SAH: bukan dijadwalkan_dpr
- `422` VALIDASI_GAGAL: tanggal pembahasan belum lewat atau tautan bukan https
- `500` GALAT_INTERNAL

### Skema data

**`CatatDprDto`** — Badan permintaan pencatatan tahap DPR (`POST /api/v1/agency/petitions/{id}/dpr`, FR-47, SCR-P08).
- `alasan`?: string | null — Alasan tidak dibahas (10–1.000 karakter), wajib bila `tidak_dibahas`.
- `alat_kelengkapan`?: string | null — Nama alat kelengkapan DPR (mis. `"Komisi IX"`, 2–120 karakter); wajib bila `dijadwalkan`, opsional bila `tidak_dibahas`.
- `catatan`?: string | null — Catatan tambahan opsional (maksimal 1.000 karakter).
- `keputusan`: string — Keputusan DPR: `dijadwalkan` atau `tidak_dibahas`.
- `tanggal`?: string | null — Tanggal jadwal pembahasan format `YYYY-MM-DD` (WIB), wajib bila `dijadwalkan`.

**`PembahasanDprDto`** — Status pembahasan DPR pada satu petisi (FR-47, FR-48, SCR-P08).
- `alasan`?: string | null — Alasan bila `tidak_dibahas`.
- `alat_kelengkapan`?: string | null — Alat kelengkapan DPR yang membahas (mis. `"Komisi IX"`), bila ada.
- `catatan`?: string | null — Catatan tambahan opsional tahap DPR, bila ada.
- `diubah_pada`: string — Waktu terakhir diubah (RFC 3339).
- `status`: string — Status DPR (`dijadwalkan`, `tidak_dibahas`, `selesai`).
- `tanggal_pembahasan`?: string | null — Tanggal jadwal pembahasan (YYYY-MM-DD WIB), bila ada.
- `tautan_hasil`?: string | null — Tautan hasil `https://` bila `selesai`.

**`HasilDprDto`** — Badan permintaan pencatatan hasil pembahasan DPR (`POST /api/v1/agency/petitions/{id}/dpr/result`, FR-48).
- `tautan`: string — Tautan resmi hasil pembahasan (`https://...`).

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-P08.md.
Kerjakan SCR-P08 (Form Tahap DPR) di branch rahma sesuai brief itu.
Ambil desain dari Figma node 268:2306 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-p08): ...". Jangan tambahkan baris Co-Authored-By.
```
