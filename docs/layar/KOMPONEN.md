# KOMPONEN · Komponen bersama tambahan

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 1 | `rahma` | 1 | `komponen` | - |

**File yang dikerjakan:** `src/components/ui/Skeleton.tsx, Tabs.tsx, Upload.tsx, Tabel.tsx (+ ekspor di index.ts dan contoh di /dev/komponen)`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- Revisi · Design System (Upload): https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=252-596  (node `252:596`)
- Revisi · Design System (Chip Pilihan, untuk Tabs dan filter): https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=357-7789  (node `357:7789`)
- SCR-W10 · Petisi Saya (contoh Tabs): https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=263-1352  (node `263:1352`)
- SCR-A04 · Antrean Pemeriksaan (contoh Tabel): https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=265-1893  (node `265:1893`)

## Isi layar

- `Skeleton` (Sprint 1): blok abu beranimasi untuk keadaan memuat.
- `Upload` (awal Sprint 2): area seret-lepas dan tombol pilih berkas, pratinjau gambar atau nama PDF, tombol hapus per berkas, batas jumlah dan ukuran.
- `Tabs` (awal Sprint 3): tab bergaris bawah dengan jumlah opsional, berbasis tautan supaya tab tersimpan di URL.
- `Tabel` (awal Sprint 3): tabel data sederhana dengan kolom, baris, dan keadaan kosong, berubah jadi daftar kartu di seluler.

## Aturan dan perilaku

- Props mengikuti kontrak di docs/PEMBAGIAN.md bagian 6. FE 2 bergantung pada komponen ini.
- Setiap komponen baru diekspor dari `src/components/ui/index.ts` dan diberi contoh di `/dev/komponen`.

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- Galat lain: toast galat dengan id_permintaan.
## Mock

Tidak butuh mock.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/KOMPONEN.md.
Kerjakan KOMPONEN (Komponen bersama tambahan) di branch rahma sesuai brief itu.
Ambil desain dari Figma node 252:596 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(komponen): ...". Jangan tambahkan baris Co-Authored-By.
```
