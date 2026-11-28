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

## Keadaan yang wajib ada

- Memuat: skeleton (kerangka abu-abu) sesuai bentuk konten, atau tombol loading untuk aksi.
- Slug tidak dikenal: 404 (sudah diatur)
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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/SCR-I.md.
Kerjakan SCR-I01 sampai I10 (Halaman Info) di branch rahma sesuai brief itu.
Ambil desain dari Figma node 346:3722 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(scr-i): ...". Jangan tambahkan baris Co-Authored-By.
```
