import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui";

/**
 * Ajakan "Punya keresahan? Jadikan petisi." di Beranda Guest.
 * TODO(FE 2): Untuk Guest, "Buat petisi" seharusnya membuka ModalAjakanMasuk (MOD-01) buatan FE 2.
 * Sementara diarahkan ke /masuk?lanjut=/buat sesuai brief SCR-G01.
 */
export function AjakanBuat({ masuk }: { masuk: boolean }) {
  return (
    <section aria-labelledby="judul-ajakan" className="bg-white">
      <div className="kontainer flex flex-col items-center gap-6 py-16 text-center lg:gap-8 lg:py-[180px]">
        <h2 id="judul-ajakan" className="max-w-[560px] text-m-h1 lg:text-display-l">
          Punya keresahan? Jadikan petisi.
        </h2>
        <p className="max-w-[540px] text-body-m text-fg-secondary lg:text-body-l">
          Lima menit untuk menulis. Kami kawal sampai instansi menjawab.
        </p>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Button href={masuk ? "/buat" : "/masuk?lanjut=/buat"} size="l" iconRight={<ArrowRight />}>
            Buat petisi
          </Button>
          <Button href="/info/aturan" size="l" variant="outline">
            Baca aturan petisi
          </Button>
        </div>
      </div>
    </section>
  );
}
