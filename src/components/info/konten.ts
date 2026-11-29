/**
 * Isi Halaman Info (SCR-I01 sampai I10), disalin dari frame INFO di Figma halaman Revisi · Web.
 * Satu layout untuk sepuluh halaman; tambah atau ubah isi di sini saja.
 */
export type HalamanInfo = {
  slug: string;
  kode: string;
  judul: string;
  subjudul: string;
  bagian: { judul: string; isi: string }[];
};

export const HALAMAN_INFO: HalamanInfo[] = [
  {
    slug: "cara-kerja",
    kode: "SCR-I01",
    judul: "Cara kerja",
    subjudul: "Dari keresahan menjadi jawaban resmi dalam enam langkah.",
    bagian: [
      {
        judul: "1. Tulis petisi",
        isi: "Warga yang sudah terverifikasi menulis judul, isi tuntutan, kategori, instansi tujuan, dan gambar pendukung bila ada.",
      },
      {
        judul: "2. Kumpulkan 5 pendukung awal",
        isi: "Bagikan tautan pribadi kepada teman. Petisi perlu 5 pendukung awal dalam 30 hari sebelum diperiksa.",
      },
      {
        judul: "3. Diperiksa Admin Kawal",
        isi: "Admin memeriksa kesesuaian dengan aturan petisi. Petisi yang lolos menjadi Aktif, yang tidak lolos ditolak beserta alasannya.",
      },
      {
        judul: "4. Kumpulkan dukungan selama 6 bulan",
        isi: "Petisi Aktif terbuka untuk didukung warga terverifikasi. Satu warga hanya dapat mendukung satu kali.",
      },
      {
        judul: "5. 10.000 dukungan, instansi wajib menjawab",
        isi: "Instansi tujuan wajib menerbitkan tanggapan resmi paling lambat 30 hari, pukul 23.59 WIB pada hari terakhir.",
      },
      {
        judul: "6. 100.000 dukungan, dipertimbangkan DPR",
        isi: "Petisi diberi label Dipertimbangkan DPR dan tahap pembahasannya dicatat secara terbuka.",
      },
    ],
  },
  {
    slug: "aturan",
    kode: "SCR-I02",
    judul: "Aturan petisi",
    subjudul: "Petisi harus meminta tindakan yang jelas kepada pemerintah pusat.",
    bagian: [
      {
        judul: "Yang boleh",
        isi: "Meminta kebijakan, aturan, atau tindakan nyata dari kementerian atau lembaga pemerintah pusat, ditulis dengan sopan dan berdasarkan fakta.",
      },
      {
        judul: "Alasan penolakan",
        isi: "Petisi ditolak bila sama dengan petisi yang sudah ada, tidak meminta tindakan yang jelas, bukan wewenang pemerintah pusat, menyangkut perkara yang sedang berjalan di pengadilan, menyebut nama pegawai selain pejabat pimpinan, mengandung SARA atau fitnah, atau memuat informasi bohong.",
      },
      {
        judul: "Gambar pendukung",
        isi: "Maksimal 3 gambar JPG atau PNG dengan ukuran paling besar 2 MB per gambar. Gambar tidak boleh memuat data pribadi orang lain.",
      },
      {
        judul: "Satu warga, satu suara",
        isi: "Setiap akun terhubung dengan satu NIK. Akun ganda atau dukungan palsu akan dinonaktifkan.",
      },
    ],
  },
  {
    slug: "rapor-instansi",
    kode: "SCR-I03",
    judul: "Rapor instansi",
    subjudul: "Kepatuhan instansi dalam menjawab petisi yang mencapai 10.000 dukungan.",
    bagian: [
      {
        judul: "Kementerian Kesehatan",
        isi: "8 petisi wajib dijawab. 7 dijawab tepat waktu, 1 masih berjalan.",
      },
      { judul: "Kementerian Lingkungan Hidup", isi: "5 petisi wajib dijawab. 5 dijawab tepat waktu." },
      {
        judul: "Kementerian Perhubungan",
        isi: "4 petisi wajib dijawab. 3 dijawab tepat waktu, 1 lewat tenggat.",
      },
      {
        judul: "Kementerian Agama",
        isi: "3 petisi wajib dijawab. 2 dijawab tepat waktu, 1 lewat tenggat 9 hari.",
      },
      {
        judul: "Cara membaca rapor",
        isi: "Tepat waktu berarti tanggapan terbit sebelum tenggat. Lewat tenggat ditandai merah di halaman petisi sampai tanggapan terbit.",
      },
    ],
  },
  {
    slug: "tentang",
    kode: "SCR-I04",
    judul: "Tentang kami",
    subjudul: "Kawal adalah kanal petisi resmi agar aspirasi warga dijawab secara terbuka.",
    bagian: [
      {
        judul: "Mengapa Kawal",
        isi: "Banyak masalah baru ditangani setelah viral. Kawal memberi jalur resmi dengan kewajiban terukur, yaitu 10.000 dukungan wajib dijawab instansi dalam 30 hari.",
      },
      {
        judul: "Netral dan terbuka",
        isi: "Linimasa diurutkan berdasarkan waktu, bukan algoritma. Semua tanggapan dan penolakan dapat dibaca publik.",
      },
      {
        judul: "Tim pengembang",
        isi: "Prototipe ini dikembangkan oleh Ketut Bagus Wedanta, Rahma Aliyyah, dan Johan Arizona untuk mata kuliah Rekayasa Perangkat Lunak, Fakultas Ilmu Komputer, Universitas Brawijaya.",
      },
      {
        judul: "Kredit foto",
        isi: "Sebagian foto contoh berlisensi Creative Commons, termasuk foto Istana karya Adisurahman (CC BY-SA 4.0).",
      },
    ],
  },
  {
    slug: "bantuan",
    kode: "SCR-I05",
    judul: "Pusat bantuan",
    subjudul: "Jawaban untuk pertanyaan yang paling sering diajukan.",
    bagian: [
      {
        judul: "Mengapa harus mendaftar dengan KTP-el?",
        isi: "Agar setiap dukungan berasal dari warga nyata. Foto KTP-el dan swafoto hanya dipakai untuk verifikasi dan tidak disimpan.",
      },
      {
        judul: "Kode OTP tidak masuk ke email",
        isi: "Periksa folder spam, lalu tekan Kirim ulang setelah 60 detik. Kode berlaku 5 menit.",
      },
      {
        judul: "Bisakah saya menarik dukungan?",
        isi: "Dukungan tidak dapat ditarik agar jumlah dukungan tetap dapat dipercaya.",
      },
      {
        judul: "Petisi saya ditolak, apa yang bisa dilakukan?",
        isi: "Baca alasan penolakan, lalu dukung petisi serupa yang sudah ada atau buat petisi baru yang memenuhi aturan.",
      },
      {
        judul: "Apa itu Asisten Petisi?",
        isi: "Asisten AI yang menjawab pertanyaan tentang satu petisi berdasarkan data Kawal. Jawabannya bukan sikap resmi pemerintah.",
      },
    ],
  },
  {
    slug: "kontak",
    kode: "SCR-I06",
    judul: "Hubungi kami",
    subjudul: "Tim Kawal siap membantu pada hari dan jam kerja.",
    bagian: [
      { judul: "Email", isi: "bantuan@kawal.site (contoh)" },
      { judul: "Jam layanan", isi: "Senin sampai Jumat, pukul 08.00 sampai 16.00 WIB." },
      {
        judul: "Laporan masalah teknis",
        isi: "Sertakan nomor petisi, peramban yang dipakai, dan tangkapan layar agar tim dapat menelusuri masalah lebih cepat.",
      },
      {
        judul: "Untuk instansi",
        isi: "Petugas instansi yang belum menerima undangan aktivasi dapat menghubungi Admin Kawal melalui email resmi instansi.",
      },
    ],
  },
  {
    slug: "panduan-instansi",
    kode: "SCR-I07",
    judul: "Panduan menanggapi",
    subjudul: "Panduan bagi petugas instansi dalam menjawab petisi.",
    bagian: [
      {
        judul: "1. Pantau Kotak Masuk",
        isi: "Petisi yang mencapai 10.000 dukungan masuk ke Kotak Masuk instansi beserta tenggatnya. Pengingat dikirim H-7 dan H-1.",
      },
      {
        judul: "2. Tulis tanggapan",
        isi: "Pilih sikap Ditindaklanjuti, Dipertimbangkan, atau Ditolak, lalu tulis penjelasan minimal 300 karakter dengan bahasa yang mudah dipahami.",
      },
      {
        judul: "3. Lampirkan dokumen",
        isi: "Tambahkan paling banyak 3 lampiran PDF, masing masing paling besar 10 MB, misalnya surat edaran atau kajian.",
      },
      {
        judul: "4. Pratinjau lalu terbitkan",
        isi: "Tanggapan yang sudah terbit tidak dapat diubah. Bila Admin meminta tanggapan ulang, instansi memiliki 14 hari untuk memperbaikinya.",
      },
      {
        judul: "5. Catat tahap DPR",
        isi: "Untuk petisi berlabel Dipertimbangkan DPR, catat jadwal atau alasan tidak dibahas, lalu tautkan hasil pembahasan.",
      },
    ],
  },
  {
    slug: "syarat",
    kode: "SCR-I08",
    judul: "Syarat & ketentuan",
    subjudul: "Ketentuan penggunaan Kawal bagi warga dan instansi.",
    bagian: [
      {
        judul: "Akun",
        isi: "Satu NIK hanya dapat memiliki satu akun. Pengguna bertanggung jawab menjaga kerahasiaan email dan kode OTP.",
      },
      {
        judul: "Konten petisi",
        isi: "Pengguna bertanggung jawab atas isi petisi yang dibuat. Petisi yang melanggar aturan dapat ditolak atau dinonaktifkan.",
      },
      { judul: "Dukungan", isi: "Dukungan bersifat final dan tidak dapat ditarik kembali." },
      {
        judul: "Perubahan ketentuan",
        isi: "Ketentuan dapat diperbarui. Perubahan penting diberitahukan melalui email.",
      },
    ],
  },
  {
    slug: "privasi",
    kode: "SCR-I09",
    judul: "Kebijakan privasi",
    subjudul: "Bagaimana Kawal memproses data pribadi sesuai UU Nomor 27 Tahun 2022.",
    bagian: [
      {
        judul: "Data yang dikumpulkan",
        isi: "NIK dalam bentuk tersandi, nama, tanggal lahir, jenis kelamin, email, dan provinsi dari NIK.",
      },
      {
        judul: "Foto KTP-el dan swafoto",
        isi: "Diproses di peramban untuk verifikasi dan tidak pernah disimpan di server.",
      },
      {
        judul: "Yang ditampilkan ke publik",
        isi: "Hanya jumlah dukungan dan sebaran per provinsi. Identitas pendukung tidak pernah ditampilkan.",
      },
      {
        judul: "Asisten Petisi",
        isi: "Percakapan disimpan tanpa identitas selama 90 hari untuk perbaikan layanan.",
      },
    ],
  },
  {
    slug: "aksesibilitas",
    kode: "SCR-I10",
    judul: "Aksesibilitas",
    subjudul: "Kawal dirancang agar dapat dipakai semua warga.",
    bagian: [
      {
        judul: "Standar",
        isi: "Antarmuka mengikuti WCAG 2.1 tingkat AA dengan kontras teks minimal 4,5 banding 1.",
      },
      {
        judul: "Navigasi papan ketik",
        isi: "Semua fungsi dapat dijangkau dengan papan ketik dan fokus selalu terlihat.",
      },
      { judul: "Pembaca layar", isi: "Setiap ikon dan gambar memiliki label teks alternatif." },
      {
        judul: "Masukan",
        isi: "Temukan hambatan aksesibilitas? Kirim masukan ke bantuan@kawal.site (contoh).",
      },
    ],
  },
];

export const cariInfo = (slug: string) => HALAMAN_INFO.find((h) => h.slug === slug);
