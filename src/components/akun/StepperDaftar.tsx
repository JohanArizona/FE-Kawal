import { Stepper } from "@/components/ui";
import { cn } from "@/lib/cn";

const LANGKAH = ["Data diri", "KTP-el", "Swafoto", "Kode OTP"];

/**
 * Stepper 4 tahap pendaftaran. Di atas 640px memakai <Stepper> bersama,
 * di seluler memakai versi ringkas (teks "Langkah n dari 4" dan empat segmen) sesuai frame Mobile.
 */
export function StepperDaftar({ aktif }: { aktif: 1 | 2 | 3 | 4 }) {
  return (
    <>
      <div className="max-sm:hidden">
        <Stepper langkah={LANGKAH} aktif={aktif} />
      </div>
      <div className="flex flex-col gap-2 sm:hidden">
        <p className="flex justify-between text-label-s">
          <span className="text-fg">
            Langkah {aktif} dari {LANGKAH.length}
          </span>
          <span className="text-fg-secondary">{LANGKAH[aktif - 1]}</span>
        </p>
        <div className="flex gap-1.5" aria-hidden>
          {LANGKAH.map((l, i) => (
            <span
              key={l}
              className={cn(
                "h-1 flex-1 rounded-full",
                i + 1 < aktif ? "bg-brand" : i + 1 === aktif ? "bg-inverse" : "bg-muted",
              )}
            />
          ))}
        </div>
      </div>
    </>
  );
}
