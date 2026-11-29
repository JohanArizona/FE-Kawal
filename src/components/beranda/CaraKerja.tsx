/** Bagian "Cara kerja" berlatar merah: judul di kiri, tiga langkah (komponen Step) di kanan. */
const LANGKAH = [
  {
    no: "01",
    judul: "Tulis petisi",
    isi: "Masuk dengan NIK, tulis tuntutan yang jelas, lalu pilih instansi tujuan.",
  },
  {
    no: "02",
    judul: "Kumpulkan 10.000 dukungan",
    isi: "Satu NIK satu dukungan. Petisi tayang setelah lolos pemeriksaan admin.",
  },
  {
    no: "03",
    judul: "Instansi wajib menjawab",
    isi: "Tanggapan resmi terbit paling lambat 30 hari dan tercatat di rapor instansi.",
  },
];

export function CaraKerja() {
  return (
    <section id="cara-kerja" aria-labelledby="judul-cara-kerja" className="bg-brand text-white">
      <div className="kontainer grid gap-10 py-16 lg:grid-cols-[384px_1fr] lg:gap-6 lg:py-[140px]">
        <div className="flex flex-col gap-5">
          <p className="text-eyebrow text-brand-muted uppercase">Cara kerja</p>
          <h2 id="judul-cara-kerja" className="text-h2 lg:text-h1">
            Tiga langkah.
            <br className="hidden lg:block" /> Satu jawaban resmi.
          </h2>
        </div>
        <ol className="grid gap-8 sm:grid-cols-3 sm:gap-6">
          {LANGKAH.map((l) => (
            <li key={l.no} className="flex flex-col gap-3">
              <span className="text-eyebrow text-brand-muted">{l.no}</span>
              <h3 className="text-h3">{l.judul}</h3>
              <p className="text-body-s text-brand-muted">{l.isi}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
