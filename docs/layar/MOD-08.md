# MOD-08 · Modal Bagikan Petisi

| Pemilik | Branch | Sprint | Rute | Kebutuhan |
| --- | --- | --- | --- | --- |
| FE 1 | `rahma` | 2 | `komponen` | FR-17 |

**File yang dikerjakan:** `src/components/petisi/ModalBagikan.tsx`

## Desain di Figma

File Figma: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal (halaman **Revisi · Web** dan **Revisi · Mobile · Responsif**).

- MOD-08 · Modal Bagikan Petisi: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=345-3612  (node `345:3612`)
- Mobile MOD-08: https://www.figma.com/design/4VbetLmVsHNgdH1M1YCCGP/Kawal?node-id=345-6149  (node `345:6149`)

## Isi layar

- Tautan petisi dan tombol Salin
- Pilihan WhatsApp, X, Facebook, Salin tautan
- Tombol Tutup

## Aturan dan perilaku

- Bottom sheet di seluler (otomatis dari `<Modal>`).
- Salin memunculkan toast "Tautan petisi disalin". Bila `navigator.share` tersedia di seluler, boleh dipakai.
- Dipakai di Detail Petisi, linimasa W00 (FE 1), dan halaman terima kasih W07 serta Pendukung Awal W09 (FE 2). Props: `url`, `judul`, `open`, `onClose`.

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
Baca AGENTS.md, docs/PEMBAGIAN.md, dan docs/layar/MOD-08.md.
Kerjakan MOD-08 (Modal Bagikan Petisi) di branch rahma sesuai brief itu.
Ambil desain dari Figma node 345:3612 dan frame lain yang disebut di brief (pakai Figma MCP kalau tersambung; kalau tidak, minta saya kirim screenshot frame-nya).
Pakai komponen dari @/components/ui dan token globals.css. Tambahkan mock yang dibutuhkan.
Jangan ubah file milik pemilik lain (lihat tabel kepemilikan di docs/PEMBAGIAN.md).
Setelah selesai jalankan npm run lint dan npm run typecheck, perbaiki sampai lolos, lalu tunjukkan ringkasan perubahan.
Commit dengan pesan "feat(mod-08): ...". Jangan tambahkan baris Co-Authored-By.
```
