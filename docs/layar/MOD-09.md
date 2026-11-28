# MOD-09 · Modal Saring dan Urutkan

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 1 | `rahma` | 1 | `komponen` | FR-14 |

**File yang dikerjakan:** `src/components/petisi/ModalSaring.tsx`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- MOD-09 · Modal Saring dan Urutkan: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=345-3668  (node `345:3668`)
- Mobile MOD-09: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=345-6193  (node `345:6193`)

## Isi layar

- Grup pilihan Kategori, Instansi, Status, Urutkan
- Tombol Atur ulang dan Terapkan

## Aturan dan perilaku

- Pakai `<Modal>` (bottom sheet otomatis di seluler).
- Dipakai di G02 dan G05 (FE 1) serta A04 dan A06 (FE 2). Buat generik: terima daftar grup lewat props, kembalikan nilai lewat callback, lalu halaman menulis ke URL.
- Pilihan tersimpan di URL.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/MOD-09.md.
Kerjakan MOD-09 (Modal Saring dan Urutkan) di branch rahma sesuai brief itu.
Ambil desain dari Figma node 345:3668 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(mod-09): ...". Jangan tambahkan baris Co-Authored-By.
```
