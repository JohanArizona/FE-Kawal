# Progres FE 1 (Rahma)

Checklist berurutan tugas FE 1. Centang setelah lint, typecheck, dan cek tampilan (1440 dan 390) lolos.
Screenshot pembanding: `node scripts/tangkap.mjs <path> <nama> [peran]` (hasil di `.tangkapan/`, tidak di-commit).

## Checklist

- [x] KOMPONEN (Skeleton, Upload, Tabs, Tabel): props sesuai kontrak PEMBAGIAN bagian 6, contoh di /dev/komponen. Tabel jadi daftar kartu di bawah 768px. Upload memvalidasi format, ukuran, dan jumlah sendiri; prop `galat` dari luar menimpa pesan lokal.
- [x] MOD-03: Keluar di menu akun dan laci seluler membuka Modal Konfirmasi Keluar (web: modal dengan ikon, Batal dan Keluar sebaris; seluler: bottom sheet, Keluar di atas Batal). Tombol Keluar memuat, galat tampil sebagai toast lewat `pesanGalatUmum()` baru di `src/lib/api/errors.ts`. Menu akun OVL-01: Beranda saya, Petisi saya, Petisi yang saya dukung, Pengaturan notifikasi. Laci Guest: tombol "Daftar dengan KTP-el". Modal mendapat prop `ikonDesktopSaja`, judul modal di seluler kini `text-h2` sesuai frame.
- [x] SCR-G01: Hero merah dengan foto Istana (Nav on-brand otomatis di `/` untuk Guest), kotak cari besar dengan tombol kirim, chip Sedang ramai dari `topik_ramai`, pita berjalan "Baru dijawab" dari `/petitions/responded`, Sedang dikawal (1 kartu besar + 3 kecil, tanpa nomor), Cara kerja, ajakan Buat petisi. Kerangka memuat lewat Suspense, galat lewat komponen baru `GalatMuat`. Data mock publik di `src/mocks/data-publik.ts`, foto contoh di `public/contoh`.
- [x] SCR-G02: Jelajah petisi di `/petisi`. Kotak cari (filter lain ikut terkirim), chip Kategori/Instansi/Status dan Urutkan sebagai menu tautan (semua di URL), "Menampilkan 1–12 dari N", grid 12 kartu, Pagination di desktop dan "Muat N petisi lagi" di seluler (diuji: 12 → 18). Keadaan memuat (kerangka), kosong ("Belum ada petisi yang cocok." + Hapus filter/Buat petisi), VALIDASI_GAGAL, dan galat server. Sekalian diperbaiki: kartu petisi meluber di 390 (`min-w-0`) dan OtpInput terlalu lebar di 390.
- [x] MOD-09: `ModalSaring` generik di `src/components/petisi/ModalSaring.tsx` dengan props kontrak (`open`, `onClose`, `grup`, `nilai`, `onTerapkan`) plus opsional `grup[].semua`, `judul`, `deskripsi`. Chip radio per grup, Atur ulang dan Terapkan, bottom sheet di seluler. Dipasang di chip filter seluler G02 lewat `SaringSeluler` (diuji: pilih Pendidikan → URL `category=pendidikan`, 5 hasil).
- [x] SCR-W00: Beranda Warga di `/` saat masuk sebagai warga. Banner 3 slide (otomatis 4 detik, geser, panah, titik), web tiga kolom (menu, linimasa, ringkasan + lanjutkan draf + Sedang ramai + tautan kecil), seluler satu kolom dengan 3 angka dan pengingat draf. Chip filter di URL (`/?filter=`), kiriman per jenis (`petisi_baru`, `ambang_10000`, `tanggapan_terbit`, `perkembangan_didukung`), gulir tanpa akhir 10 per halaman dengan kursor + IntersectionObserver (diuji 10 → 19 + teks penutup), kosong per filter, galat dengan Coba lagi. Footer global disembunyikan di Beranda Warga. Bagikan membuka `ModalBagikan` (stub dengan props final, dilengkapi di MOD-08).
- [x] MOD-08: `ModalBagikan` (props kontrak `open`, `onClose`, `url`, `judul`) dengan kotak tautan + Salin, ubin WhatsApp, X, Facebook, Salin tautan (toast "Tautan petisi disalin"), bottom sheet di seluler. `TombolBagikan` memasang modal hanya saat dibuka. Contoh di `/dev/komponen` bersama ModalSaring. Modal kini memakai id judul unik (`useId`).
- [x] SCR-G03 (+W06, W06b, G07): satu rute `/petisi/[nomor]` untuk semua keadaan. Breadcrumb, status + Lewat Tenggat + Dipertimbangkan DPR, galeri dengan thumbnail, isi (`whitespace-pre-line`), kartu dukungan (10.000 merah, 100.000 navy, sisa waktu, sudah mendukung, ditutup, bagikan), sebaran per provinsi, linimasa peristiwa + tonggak 10.000, tanggapan resmi + lampiran + riwayat + blok DPR, kartu penolakan dan alasan (G07), karosel rekomendasi, `generateMetadata` dari `og`, `loading.tsx`, `notFound()`. Mock variasi di `src/mocks/data-detail.ts` (412 aktif, 405 sudah didukung warga, 377 ditanggapi, 366 lewat tenggat, 330 DPR, 290 ditutup, 587 ditolak).
- [x] SCR-G05: Petisi ditanggapi di `/ditanggapi`. Filter Instansi dan Sikap di URL (chip menu di desktop, MOD-09 di seluler), baris bergambar dengan sikap + "Ditanggapi {tanggal}", instansi, "Baca tanggapan lengkap" ke `#tanggapan`, seluruh baris bisa diklik, Pagination, kerangka, kosong (dengan/ tanpa filter), galat. Komponen baris bersama `BarisDaftar` dipakai juga di G06.
- [x] SCR-G06: Petisi ditolak di `/ditolak`. Info "Petisi ditolak tidak dapat didukung", baris bergambar dengan tag Ditolak + tanggal, judul, alasan, "Lihat detail penolakan" (ke `#alasan` di G07), seluruh baris menuju Detail, tanpa tombol Dukung, Pagination, kerangka, kosong, galat. Mock `GET /petitions/rejected`.
- [x] SCR-P01: Aktivasi di `/instansi/aktivasi?token=`. Layout auth Petugas kini latar merah + foto + kartu putih (`KartuStaf`) dan catatan akses khusus. Sandi baru + ulangi, indikator kekuatan 4 bilah, validasi klien (min. 12, huruf + angka, harus sama), keadaan berhasil (ke Masuk), TOKEN_TIDAK_SAH/tanpa token (minta undangan ulang), VALIDASI_GAGAL ke isian, galat lain toast. Mock: token `kedaluwarsa`/`dipakai` ditolak.
- [x] SCR-P02 (+P03, lupa sandi): halaman `/instansi/masuk`, `/instansi/otp`, `/instansi/lupa-sandi` memakai kartu dan judul sesuai Figma. Form dipasang sebagai placeholder karena `FormMasukStaf`, `FormOtpStaf`, `FormLupaSandi` milik FE 2. Di mode mock ada tautan ke Pilih peran supaya panel Petugas tetap bisa dicoba.
- [x] SCR-P04: Kotak masuk di `/instansi?tab=`. Tab Menunggu tanggapan, Ditanggapi, Dipertimbangkan DPR dengan jumlah; kartu dengan tag (Lewat Tenggat/status/DPR), tenggat, dukungan, chip sisa hari atau "Lewat n hari", tombol Tulis tanggapan (merah bila lewat tenggat) / Lanjutkan draf / Lihat tanggapan / Lihat detail; Muat lebih banyak berkursor; kosong per tab; galat. Nav staf kini memakai lencana Instansi/Admin, nama instansi petugas, dan label menu sesuai Figma. Mock panel Petugas dalam memori di `src/mocks/data-instansi.ts`.
- [x] SCR-P05: Detail Petisi Petugas di `/instansi/petisi/[id]`. Kembali ke Kotak masuk, status + Lewat Tenggat + DPR, banner tenggat (kuning; merah bila lewat) dengan tanggal panjang dan sisa hari, isi + gambar + meta, jumlah + 3 provinsi teratas, riwayat tanggapan (terbit/digantikan) dan info draf, diskusi hanya baca (jumlah + komentar teratas), tombol Tulis tanggapan/Lanjutkan draf/Perbarui tanggapan dan Catat tahap DPR (nonaktif + keterangan bila belum memenuhi). Keadaan AKSES_DITOLAK (id `lintas-instansi` di mock), 404, galat, `loading.tsx`.
- [ ] SCR-P06
- [ ] SCR-P08
- [ ] SCR-I

## TODO menunggu FE 2

Komponen milik FE 2 yang dipasang sebagai placeholder sementara (cari `TODO(FE 2)` di kode).

- SCR-W00 `KirimanLinimasa`: tombol Dukung seharusnya `TombolDukung` (butuh `DetailPetisiDto`). Sementara menuju Detail Petisi. Status "Sudah didukung" sudah dibaca dari `dukungan_saya`.
- SCR-W00 `KirimanLinimasa`: Tanya Asisten seharusnya `TombolAsisten varian="aksi"` (OVL-03). Sementara menuju `/petisi/[nomor]#asisten`.
- SCR-W00 mock `GET /me/petitions` dan `GET /me/supports` sementara ada di `publik.ts` untuk ringkasan. Bila FE 2 menambahkannya di `warga.ts`, hapus dari `publik.ts` (rute publik dibaca lebih dulu).
- SCR-G03 `SementaraFE2.tsx`: `DukungSementara` → `TombolDukung` (Guest sementara ke `/masuk?lanjut=`, warga toast "sedang disiapkan"), `AsistenSementara` → `TombolAsisten`, `DiskusiSementara` → `Diskusi`. Posisi dan props sudah sesuai kontrak.
- SCR-P02/P03 `FormStafSementara`: ganti dengan `<FormMasukStaf dasar="/instansi" />`, `<FormOtpStaf dasar="/instansi" />`, `<FormLupaSandi dasar="/instansi" />` dari `src/components/staf/`.
- SCR-G01 `AjakanBuat`: tombol Buat petisi untuk Guest seharusnya membuka `ModalAjakanMasuk` (MOD-01). Sementara menuju `/masuk?lanjut=/buat`.

## Catatan perbedaan sumber

Perbedaan brief, Figma, dan kontrak API beserta keputusan yang diambil (urutan: OpenAPI > Figma > laporan).

- Nav di Figma (tinggi 72, badge peran Admin, nama staf di samping avatar) berbeda dari Nav sekarang (64/80). Disesuaikan di MOD-03.
- MOD-03: teks deskripsi berbeda antara frame web ("Untuk masuk kembali, Anda perlu memasukkan kode yang kami kirim ke email.") dan seluler ("Anda perlu masuk lagi dengan email dan kode OTP untuk mendukung atau membuat petisi."). Dipakai teks web di semua ukuran supaya satu sumber.
- MOD-03: frame OVL-01/OVL-02 tidak punya node id di brief, isi menu mengikuti teks brief.
- SCR-G01: chip "Sedang ramai" di Figma berisi kata kunci (Batas usia kerja, Halte bus), tetapi API hanya memberi kategori (`topik_ramai`). Mengikuti API: chip berisi nama kategori menuju `/petisi?category=`.
- SCR-G01: `BerandaDto` tidak punya data pita "Baru dijawab". Diambil dari `GET /petitions/responded?per_page=6`.
- SCR-G01: foto hero dari Figma berlisensi CC BY-SA 4.0, jadi kredit ditampilkan kecil di pojok hero.
- MOD-08: ikon merek (WhatsApp, X, Facebook) ditulis sebagai SVG kecil di `ModalBagikan.tsx` karena lucide tidak menyediakan ikon merek. `navigator.share` tidak dipakai supaya tampilan sama dengan frame.
- SCR-W00: Figma menampilkan cuplikan isi petisi, "dibuat oleh Rani S.", tenggat tanggapan, dan kutipan tanggapan di kiriman. `ButirFeedWargaDto` hanya memuat `RingkasanPetisiDto` (tanpa isi, pembuat, tenggat, atau penjelasan tanggapan; BR-16 melarang identitas pembuat), jadi bagian itu tidak ditampilkan. Kalimat ambang memakai "paling lambat 30 hari sejak ambang tercapai".
- SCR-W00: "Sisa 26 hari" pada draf dihitung dari `dibuat_pada` + 30 hari karena API tidak memberi tanggal kedaluwarsa draf.
- SCR-W00: "Sedang ramai" di kolom kanan diambil dari `GET /petitions?status=aktif&sort=most_supported&per_page=3` karena `topik_ramai` hanya berisi kategori.
- SCR-G03: Figma menulis "Dibuat oleh Rani S." dan "No. 2026-0412". `DetailPetisiDto` tidak memuat pembuat (BR-16), jadi baris pembuat tidak ditampilkan; nomor ditampilkan utuh (`No. KWL-2026-000412`) sesuai API.
- SCR-G03: kode `peristiwa` di `/timeline` tidak didokumentasikan di OpenAPI. Label dipetakan dari status `ke` (draf, aktif, menunggu_tanggapan, ...) dengan cadangan kode yang dirapikan.
- SCR-G03: dengan `loading.tsx`, `notFound()` merender halaman 404 yang benar tetapi kode HTTP tetap 200 karena halaman dialirkan (perilaku Next.js).
- SCR-G03: rekomendasi diambil dari kategori sama, lalu instansi sama, lalu petisi terbaru bila kurang dari 4.
- SCR-G05: Figma menampilkan kutipan tanggapan di tiap baris, tetapi `ButirPetisiDitanggapiDto` tidak memuat penjelasan tanggapan. Kutipan tidak ditampilkan; isi lengkap ada di Detail Petisi.
- SCR-G06: tautan "Lihat petisi serupa" per baris tidak ditampilkan karena `ButirPetisiDitolakDto` tidak memuat petisi serupa (hanya ada di detail `penolakan.petisi_serupa`). Tautan itu tersedia di halaman G07.
- SCR-P01: Figma menampilkan Nama dan Instansi terkunci, tetapi API tidak punya endpoint untuk membaca data undangan dari token (hanya `POST /staff/activate` dengan `token` + `sandi`). Kedua isian tidak ditampilkan.
- SCR-P04: API tidak punya status "dipertimbangkan DPR" untuk filter. Tab DPR menggabungkan `status=ditanggapi` berlabel `dipertimbangkan_dpr` dan `status=dijadwalkan_dpr` (tanpa kursor lanjutan). Jumlah tab dihitung dari halaman pertama (maks 20/50).
- SCR-P05: brief menyebut "alasan minta ulang" (Admin minta revisi), tetapi `DetailPetisiPetugasDto` tidak memuat data itu. Bagian tersebut tidak ditampilkan. Baris "Pembuat" di Figma juga tidak ada di DTO.
- Dev server: HMR sisi server kadang tidak memperbarui komponen klien yang di-SSR sehingga muncul hydration mismatch. Restart `npm run dev` menyelesaikannya.
- Halaman /dev/komponen di lebar 390 melebar 10px: penyebabnya OtpInput 6x56px, sudah diperbaiki di SCR-G02.
- SCR-G02: kartu di Figma menulis "Dibuat {tanggal}", tetapi `RingkasanPetisiDto` hanya punya `tanggal_aktif` (waktu petisi aktif). Ditampilkan "Tayang {tanggal}" supaya sesuai data.
- SCR-G02: Figma seluler memakai "Muat 12 petisi lagi", brief menyebut Pagination. Mengikuti Figma di seluler, Pagination di desktop.
- MOD-09: frame seluler hanya punya Kategori, Status, Urutkan. Di G02 grup Instansi tetap dimasukkan karena filter `agency` ada di API dan brief.
