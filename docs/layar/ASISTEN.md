# SCR-G04 / OVL-03 · Asisten Petisi

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 2 | `johan` | 5 | `panel di /petisi/[nomor] dan di linimasa` | FR-34 sampai FR-38 |

**File yang dikerjakan:** `src/components/asisten/*`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- SCR-G04 · Panel Asisten Petisi: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=256-768  (node `256:768`)
- Mobile G04: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=271-946  (node `271:946`)

## Isi layar

- Judul panel dan keterangan AI
- 3 contoh pertanyaan (`contoh_pertanyaan` dari detail)
- Riwayat tanya jawab sesi ini
- Kolom pertanyaan dengan penghitung 500 karakter
- Rujukan bagian data dan label AI
- Tombol Membantu dan Tidak Membantu

## Aturan dan perilaku

- Ekspor `<TombolAsisten petisi />` yang membuka panel samping kanan (web, OVL-03) atau layar penuh (seluler).
- Kirim `sesi_anonim`: string acak 16-64 karakter yang disimpan di localStorage (try/catch).
- Tampilkan `label_teks` bila `label_ai` true.
- Penilaian hanya sekali (PENILAIAN_SUDAH_ADA). Toast "Terima kasih atas penilaianmu".

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- BATAS_ASISTEN: "Anda telah mencapai batas 20 pertanyaan per jam."
- ASISTEN_TIDAK_TERSEDIA: "Asisten Petisi sedang tidak tersedia. Silakan coba beberapa saat lagi."
- Galat lain: toast galat dengan id_permintaan.

## API

Semua path sudah memakai awalan `/api/v1`. Di komponen klien pakai `api` dari `@/lib/api/client`, di Server Component pakai `apiServer()` dari `@/lib/api/server`. Tipe otomatis dari `@/lib/api/schema`.

#### `POST /api/v1/petitions/{id}/assistant`
Tanya Asisten Petisi untuk satu petisi publik
Parameter:
- path `id` (wajib): string — Id petisi publik
Body `application/json` → `TanyaAsistenDto`:
- `pertanyaan`: string — Pertanyaan warga (1–500 karakter).
- `sesi_anonim`: string — Pengenal sesi anonim acak dari `localStorage` (16–64 karakter ASCII tanpa spasi).
Respons:
- `200` Jawaban Asisten Petisi → `JawabanAsistenDto`
- `404` TIDAK_DITEMUKAN: petisi tidak ada atau non-publik
- `422` VALIDASI_GAGAL: pertanyaan (>500 karakter/kosong) atau sesi_anonim tidak sah
- `429` BATAS_ASISTEN (20/jam per sesi) atau BATAS_LAJU (per IP)
- `503` ASISTEN_TIDAK_TERSEDIA: kunci API kosong, timeout 15 detik, atau balasan model tak sah

#### `POST /api/v1/assistant/{conversation_id}/rating`
Nilai jawaban Asisten Petisi (sekali per percakapan)
Parameter:
- path `conversation_id` (wajib): string — Id percakapan Asisten
Body `application/json` → `PenilaianAsistenDto`:
- `penilaian`: string — Penilaian warga: `membantu` atau `tidak_membantu`.
- `sesi_anonim`: string — Pengenal sesi anonim pemilik percakapan (16–64 karakter).
Respons:
- `200` Penilaian tercatat → `HasilPenilaianDto`
- `403` AKSES_DITOLAK: bukan pemilik sesi anonim percakapan
- `404` TIDAK_DITEMUKAN: percakapan tidak ada
- `409` PENILAIAN_SUDAH_ADA: percakapan sudah pernah dinilai
- `422` VALIDASI_GAGAL: isian tidak sah

### Skema data

**`TanyaAsistenDto`** — Badan permintaan pertanyaan ke Asisten Petisi (`FR-34`, `FR-38`).
`Debug` manual menyembunyikan `pertanyaan` dan `sesi_anonim`.
- `pertanyaan`: string — Pertanyaan warga (1–500 karakter).
- `sesi_anonim`: string — Pengenal sesi anonim acak dari `localStorage` (16–64 karakter ASCII tanpa spasi).

**`JawabanAsistenDto`** — Respons jawaban Asisten Petisi (`FR-35`, `FR-37`).
- `id`: string — Id percakapan untuk mengirim penilaian (`FR-38`).
- `jawaban`: string — Teks jawaban netral berbahasa Indonesia (maksimal 120 kata).
- `label_ai`: boolean — `true` bila pertanyaan menyangkut dampak petisi/kebijakan.
- `label_teks`?: string | null — Teks label penanda AI (`"Jawaban AI, bukan sikap resmi pemerintah"`) bila `label_ai = true`.
- `rujukan`: string[] — Daftar label blok konteks sah yang dirujuk (`[JUDUL]`, `[ISI]`, `[STATUS]`, `[PREDIKSI]`, `[TANGGAPAN]`, `[LINIMASA]`, `[SEBARAN]`, `[PANDUAN]`).

**`PenilaianAsistenDto`** — Badan penilaian jawaban Asisten Petisi (`FR-38`).
`Debug` manual menyembunyikan `sesi_anonim`.
- `penilaian`: string — Penilaian warga: `membantu` atau `tidak_membantu`.
- `sesi_anonim`: string — Pengenal sesi anonim pemilik percakapan (16–64 karakter).

**`HasilPenilaianDto`** — Respons pencatatan penilaian jawaban Asisten (`FR-38`).
- `id`: string — Id percakapan yang dinilai.
- `penilaian`: string — Nilai penilaian yang tercatat (`membantu` atau `tidak_membantu`).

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/ASISTEN.md.
Kerjakan SCR-G04 / OVL-03 (Asisten Petisi) di branch johan sesuai brief itu.
Ambil desain dari Figma node 256:768 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(asisten): ...". Jangan tambahkan baris Co-Authored-By.
```
