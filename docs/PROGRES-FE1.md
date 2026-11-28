# Progres FE 1 (Rahma)

Checklist berurutan tugas FE 1. Centang setelah lint, typecheck, dan cek tampilan (1440 dan 390) lolos.
Screenshot pembanding: `node scripts/tangkap.mjs <path> <nama> [peran]` (hasil di `.tangkapan/`, tidak di-commit).

## Checklist

- [x] KOMPONEN (Skeleton, Upload, Tabs, Tabel): props sesuai kontrak PEMBAGIAN bagian 6, contoh di /dev/komponen. Tabel jadi daftar kartu di bawah 768px. Upload memvalidasi format, ukuran, dan jumlah sendiri; prop `galat` dari luar menimpa pesan lokal.
- [ ] MOD-03
- [ ] SCR-G01
- [ ] SCR-G02
- [ ] MOD-09
- [ ] SCR-W00
- [ ] MOD-08
- [ ] SCR-G03
- [ ] SCR-G05
- [ ] SCR-G06
- [ ] SCR-P01
- [ ] SCR-P02
- [ ] SCR-P04
- [ ] SCR-P05
- [ ] SCR-P06
- [ ] SCR-P08
- [ ] SCR-I

## TODO menunggu FE 2

Komponen milik FE 2 yang dipasang sebagai placeholder sementara (cari `TODO(FE 2)` di kode).

## Catatan perbedaan sumber

Perbedaan brief, Figma, dan kontrak API beserta keputusan yang diambil (urutan: OpenAPI > Figma > laporan).

- Nav di Figma (tinggi 72, badge peran Admin, nama staf di samping avatar) berbeda dari Nav sekarang (64/80). Disesuaikan di MOD-03.
- Halaman /dev/komponen di lebar 390 melebar 10px (lebar halaman 400). Perlu dicek sumbernya di MOD-03 atau sesudahnya.
