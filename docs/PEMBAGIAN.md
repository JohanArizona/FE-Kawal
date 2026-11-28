# Pembagian Kerja Frontend Kawal

Dokumen ini adalah pegangan bersama FE 1 (Rahma, branch `rahma`) dan FE 2 (Johan, branch `johan`). Setiap layar punya brief sendiri di `docs/layar/`. Isinya rute, file yang dikerjakan, tautan frame Figma, isi layar, aturan, keadaan, endpoint API lengkap dengan skema, mock, kriteria selesai, dan prompt siap tempel untuk Claude Code.

Sumber kebenaran, urut dari yang paling menang:

1. **Kontrak API:** `openapi/openapi.json` (salinan dari BE-Kawal). Path dan nama isian di brief diambil otomatis dari sini.
2. **Desain:** Figma halaman Revisi · Web dan Revisi · Mobile · Responsif.
3. **Laporan:** Subbab 6.6 sampai 6.8 laporan brief untuk aturan layar dan mikrokopi.

Kalau ketiganya berbeda, ikuti urutan di atas dan catat bedanya di deskripsi PR.

## 1. Siapkan Claude Code (sekali per orang)

1. Pasang Claude Code (di PowerShell): `irm https://claude.ai/install.ps1 | iex`. Kalau `claude` tidak dikenali, tambahkan `%USERPROFILE%\.local\bin` ke PATH lalu buka terminal baru.
2. **Matikan baris Co-Authored-By supaya commit murni atas nama sendiri.** Buka atau buat file `%USERPROFILE%\.claude\settings.json` lalu isi:
   ```json
   {
     "attribution": { "commit": "", "pr": "", "sessionUrl": false }
   }
   ```
3. Pastikan identitas Git sesuai akun GitHub masing-masing:
   ```
   git config --global user.name "Nama Kamu"
   git config --global user.email "email-akun-github@contoh.com"
   ```
4. Opsional tapi sangat membantu: sambungkan Figma MCP ke Claude Code supaya Claude bisa membaca frame langsung dari node id di brief. Kalau tidak tersambung, kirim screenshot frame ke Claude.

## 2. Cara mengerjakan satu layar

```
git checkout johan            # FE 1: git checkout rahma
git pull origin main          # ambil perubahan terbaru dulu
npm install                   # kalau package.json berubah
npm run dev                   # biarkan jalan di terminal lain
claude                        # buka Claude Code di folder proyek
```

Lalu buka brief layar di `docs/layar/`, salin blok **Prompt untuk Claude Code** di bagian bawahnya, dan tempel ke Claude Code. Periksa hasilnya di peramban (web 1440 dan seluler 390, DevTools → toggle device), minta perbaikan bila perlu, lalu push:

```
git push origin johan
```

Buka Pull Request `johan → main` (atau `rahma → main`). Pemilik branch lain mereview, CI harus hijau, baru merge. Satu PR sebaiknya satu layar atau satu kelompok layar kecil.

## 3. Daftar tugas FE 1 (Rahma)

Fokus: fondasi dan komponen bersama, layar publik, info, dan panel Petugas.

| Sprint | Kode | Layar | Rute | Brief |
| --- | --- | --- | --- | --- |
| 1 | KOMPONEN | Komponen bersama tambahan | `komponen` | [layar/KOMPONEN.md](layar/KOMPONEN.md) |
| 1 | MOD-03 | Modal Konfirmasi Keluar + Nav | `komponen` | [layar/MOD-03.md](layar/MOD-03.md) |
| 1 | MOD-09 | Modal Saring dan Urutkan | `komponen` | [layar/MOD-09.md](layar/MOD-09.md) |
| 1 | SCR-G01 | Beranda (Guest) | `/` | [layar/SCR-G01.md](layar/SCR-G01.md) |
| 1 | SCR-G02 | Hasil Pencarian | `/petisi?q=&category=&agency=&status=&sort=&page=` | [layar/SCR-G02.md](layar/SCR-G02.md) |
| 1 | SCR-W00 | Beranda Warga · Linimasa | `/ (setelah masuk)` | [layar/SCR-W00.md](layar/SCR-W00.md) |
| 2 | MOD-08 | Modal Bagikan Petisi | `komponen` | [layar/MOD-08.md](layar/MOD-08.md) |
| 2 | SCR-G03 / W06 / W06b / G07 | Detail Petisi (semua keadaan) | `/petisi/[nomor]` | [layar/SCR-G03.md](layar/SCR-G03.md) |
| 3 | SCR-G05 | Petisi Ditanggapi | `/ditanggapi?agency=&stance=&page=` | [layar/SCR-G05.md](layar/SCR-G05.md) |
| 3 | SCR-G06 | Petisi Ditolak | `/ditolak?page=` | [layar/SCR-G06.md](layar/SCR-G06.md) |
| 4 | SCR-P01 | Aktivasi Akun Petugas | `/instansi/aktivasi?token=` | [layar/SCR-P01.md](layar/SCR-P01.md) |
| 4 | SCR-P02 dan P03 | Masuk dan OTP Petugas | `/instansi/masuk, /instansi/otp` | [layar/SCR-P02.md](layar/SCR-P02.md) |
| 4 | SCR-P04 | Kotak Masuk Instansi | `/instansi?tab=` | [layar/SCR-P04.md](layar/SCR-P04.md) |
| 4 | SCR-P05 | Detail Petisi (Petugas) | `/instansi/petisi/[id]` | [layar/SCR-P05.md](layar/SCR-P05.md) |
| 4 | SCR-P06 dan P07 | Form dan Pratinjau Tanggapan | `/instansi/petisi/[id]/tanggapan, .../pratinjau` | [layar/SCR-P06.md](layar/SCR-P06.md) |
| 4 | SCR-P08 | Form Tahap DPR | `/instansi/petisi/[id]/dpr` | [layar/SCR-P08.md](layar/SCR-P08.md) |
| 5 | SCR-I01 sampai I10 | Halaman Info | `/info/[slug]` | [layar/SCR-I.md](layar/SCR-I.md) |

## 4. Daftar tugas FE 2 (Johan)

Fokus: akun warga, pengajuan petisi, alur dukung, area warga, diskusi, asisten, dan panel Admin.

| Sprint | Kode | Layar | Rute | Brief |
| --- | --- | --- | --- | --- |
| 1 | SCR-W01 | Daftar (Data Diri) | `/daftar` | [layar/SCR-W01.md](layar/SCR-W01.md) |
| 1 | SCR-W02 | Unggah Foto KTP | `/daftar/ktp` | [layar/SCR-W02.md](layar/SCR-W02.md) |
| 1 | SCR-W03 | Swafoto dan Verifikasi Wajah | `/daftar/swafoto` | [layar/SCR-W03.md](layar/SCR-W03.md) |
| 1 | SCR-W04 dan W05 | Verifikasi OTP dan Masuk Warga | `/daftar/otp, /masuk, /masuk/otp` | [layar/SCR-W04.md](layar/SCR-W04.md) |
| 2 | MOD-01, MOD-02, SCR-W07 | Alur Dukung | `komponen + /petisi/[nomor]/terima-kasih` | [layar/DUKUNG.md](layar/DUKUNG.md) |
| 2 | SCR-W08 | Form Buat Petisi | `/buat` | [layar/SCR-W08.md](layar/SCR-W08.md) |
| 2 | SCR-W09 | Pendukung Awal | `/saya/petisi/[id]/pendukung-awal` | [layar/SCR-W09.md](layar/SCR-W09.md) |
| 2 | SCR-W14 | Dukungan Awal (dibuka teman) | `/d/[token]` | [layar/SCR-W14.md](layar/SCR-W14.md) |
| 3 | SCR-A01, A02, A09, A09b | Masuk, OTP, dan Sandi Staf | `/admin/masuk, /admin/otp, /admin/lupa-sandi, /admin/atur-sandi` | [layar/SCR-A01.md](layar/SCR-A01.md) |
| 3 | SCR-A03 | Dasbor Admin | `/admin` | [layar/SCR-A03.md](layar/SCR-A03.md) |
| 3 | SCR-A04 dan A05 | Antrean dan Detail Pemeriksaan | `/admin/pemeriksaan, /admin/pemeriksaan/[id]` | [layar/SCR-A04.md](layar/SCR-A04.md) |
| 3 | SCR-W10 dan W11 | Petisi Saya dan Petisi yang Saya Dukung | `/saya/petisi?tab=, /saya/dukungan` | [layar/SCR-W10.md](layar/SCR-W10.md) |
| 3 | SCR-W12 dan W13 | Notifikasi dan Pengaturan Notifikasi | `/saya/notifikasi, /saya/pengaturan` | [layar/SCR-W12.md](layar/SCR-W12.md) |
| 4 | Diskusi warga | Diskusi Warga (komentar) | `komponen di /petisi/[nomor]` | [layar/DISKUSI.md](layar/DISKUSI.md) |
| 4 | SCR-A06 | Pengawasan Tanggapan | `/admin/pengawasan` | [layar/SCR-A06.md](layar/SCR-A06.md) |
| 4 | SCR-A07 dan A08 | Kelola dan Form Akun Petugas | `/admin/petugas, /admin/petugas/baru, /admin/petugas/[id]` | [layar/SCR-A07.md](layar/SCR-A07.md) |
| 5 | SCR-A10 | Moderasi Komentar | `/admin/komentar?tab=` | [layar/SCR-A10.md](layar/SCR-A10.md) |
| 5 | SCR-G04 / OVL-03 | Asisten Petisi | `panel di /petisi/[nomor] dan di linimasa` | [layar/ASISTEN.md](layar/ASISTEN.md) |

Urutan sprint di sini sedikit lebih rinci dari kartu pembagian sebelumnya. Alur dukung dan Dukungan Awal maju ke Sprint 2 karena Detail Petisi FE 1 membutuhkannya di sprint yang sama.

## 5. Kepemilikan file

Supaya tidak saling menimpa, setiap folder punya satu pemilik. Mengubah file milik orang lain hanya lewat PR kecil yang disetujui pemiliknya.

| Folder atau file | Pemilik |
| --- | --- |
| `src/app/globals.css`, `src/components/ui/*`, `src/components/layout/*`, `src/lib/*` | FE 1 |
| `src/app/(publik)/*` (kecuali yang disebut untuk FE 2), `src/app/instansi/*`, `src/components/beranda/*`, `src/components/petisi/detail/*`, `src/components/petisi/PetitionCard.tsx`, `ModalBagikan.tsx`, `ModalSaring.tsx` | FE 1 |
| `src/mocks/rute/publik.ts`, `src/mocks/rute/instansi.ts` | FE 1 |
| `src/app/(akun)/*`, `src/app/(warga)/*`, `src/app/admin/*` | FE 2 |
| `src/components/akun/*`, `src/components/buat/*`, `src/components/staf/*`, `src/components/asisten/*`, `src/components/petisi/diskusi/*`, `src/components/petisi/TombolDukung.tsx`, `src/components/petisi/ModalAjakanMasuk.tsx` | FE 2 |
| `src/mocks/rute/akun.ts`, `src/mocks/rute/warga.ts`, `src/mocks/rute/admin.ts` | FE 2 |
| `src/mocks/data.ts` | bersama, tambah di bagian bawah saja |

## 6. Kontrak komponen antar pemilik

Beberapa komponen dibuat satu orang dan dipakai orang lain. Supaya tidak saling menunggu, **pembuat wajib push versi stub dengan props final paling lambat di awal sprint yang tertulis**. Stub boleh tampil sederhana, yang penting nama dan props sudah tetap. Pemakai langsung memasangnya, tampilan menyusul.

### Dibuat FE 2, dipakai FE 1

| Komponen | File | Props | Dipakai di | Stub paling lambat |
| --- | --- | --- | --- | --- |
| `TombolDukung` | `src/components/petisi/TombolDukung.tsx` | `petisi: DetailPetisiDto`, `profil: ProfilDto \| null`, `block?: boolean` | Detail Petisi, linimasa W00 | awal Sprint 2 |
| `ModalAjakanMasuk` (MOD-01) | `src/components/petisi/ModalAjakanMasuk.tsx` | `open`, `onClose`, `lanjut: string`, `judul?`, `deskripsi?` | Buat petisi Guest di G01, G07 | awal Sprint 2 |
| `Diskusi` | `src/components/petisi/diskusi/Diskusi.tsx` | `nomor: string`, `status: string`, `profil: ProfilDto \| null`, `jumlahAwal?: number` | Detail Petisi | awal Sprint 4 |
| `TombolAsisten` | `src/components/asisten/TombolAsisten.tsx` | `petisi: { id, nomor, judul, contoh_pertanyaan }`, `varian?: "tombol" \| "aksi"` | Detail Petisi, linimasa W00 | awal Sprint 4 |
| `FormMasukStaf`, `FormOtpStaf`, `FormLupaSandi`, `FormSandiBaru` | `src/components/staf/*` | `dasar: "/admin" \| "/instansi"` | P02, P03, lupa sandi petugas | awal Sprint 3 |

### Dibuat FE 1, dipakai FE 2

| Komponen | File | Props | Dipakai di | Stub paling lambat |
| --- | --- | --- | --- | --- |
| `ModalBagikan` (MOD-08) | `src/components/petisi/ModalBagikan.tsx` | `open`, `onClose`, `url: string`, `judul: string` | W07, W09 | awal Sprint 2 |
| `ModalSaring` (MOD-09) | `src/components/petisi/ModalSaring.tsx` | `open`, `onClose`, `grup: { nama, kunci, opsi: {value,label}[] }[]`, `nilai`, `onTerapkan(nilai)` | A04, A06 | awal Sprint 3 |
| `Tabs` | `src/components/ui/Tabs.tsx` | `tab: {value,label,jumlah?}[]`, `aktif`, `href(value)` | W10, A10 | awal Sprint 3 |
| `Upload` | `src/components/ui/Upload.tsx` | `accept`, `maks`, `ukuranMaksMb`, `berkas: File[]`, `onChange(berkas)`, `galat?` | W08 | awal Sprint 2 |
| `Tabel` | `src/components/ui/Tabel.tsx` | `kolom: {kunci,label,lebar?}[]`, `baris`, `kosong?` | A04, A06, A07, A10 | awal Sprint 3 |
| `Skeleton` | `src/components/ui/Skeleton.tsx` | `className` | semua layar | Sprint 1 |

Kalau pemakai butuh komponen dasar yang belum ada dan pemiliknya belum sempat, pemakai boleh membuatnya di `components/ui` lewat PR kecil terpisah, lalu mengabari pemilik.

## 7. Aturan teknis singkat

- Server Component untuk halaman yang datanya bisa diambil saat render (`apiServer()`), komponen klien (`"use client"`) hanya untuk bagian interaktif (`api` dari `@/lib/api/client`).
- Semua panggilan dari peramban ke `/api/v1/...` (same-origin). Jangan memanggil `api.kawal.site` langsung.
- `X-CSRF-Token` otomatis. `Idempotency-Key` wajib di dukungan, dukungan awal, setujui/tolak pemeriksaan, dan terbitkan tanggapan (`kunciIdempotensi()`, satu kunci per aksi).
- Galat: pilih tampilan dari `ApiError.kode`. `VALIDASI_GAGAL` → `e.galatIsian()` ke prop `error` isian.
- Tanggal tampil dalam WIB lewat `formatTanggal()` dan `formatTanggalJam()`. Angka lewat `formatAngka()`.
- Daftar publik memakai halaman (`page`, `per_page`). Daftar pribadi dan admin memakai kursor (`after`, `limit`, lanjut dari `meta.kursor_berikut`).
- Teks pengguna (isi petisi, komentar) dirender sebagai teks polos. Jangan `dangerouslySetInnerHTML`.
- Toast hilang otomatis. Teks toast mengikuti daftar di laporan (contoh: "Tautan petisi disalin", "Komentar terkirim").

## 8. Definisi selesai (berlaku untuk semua layar)

- Sesuai frame web dan seluler, semua keadaan ada, galat tertangani.
- Hanya token dan komponen bersama, tanpa hex dan ukuran manual.
- Lint dan typecheck lolos, CI hijau di PR.
- Diuji di mode mock. Begitu endpoint backend siap, dicoba sekali dengan `API_MOCK=0`.
- Direview pemilik branch lain sebelum merge ke `main`.

## 9. Kalau backend berubah

Salin `docs/openapi.json` terbaru dari repo BE-Kawal ke `openapi/openapi.json`, jalankan `npm run api:types`, lalu `npm run typecheck`. TypeScript akan menunjukkan kode yang perlu disesuaikan. Brief di `docs/layar` bisa dibuat ulang oleh FE 1 bila kontrak berubah besar.
