import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Tombol sesuai komponen "Button" di Figma.
 * Variant: primary (merah), dark (navy), outline, light (putih di atas merah), ghost.
 * Size: m (40px, label 13) dan l (52px, label 15).
 * Isi `href` untuk menjadikannya tautan (<Link>).
 *
 *   <Button>Buat petisi</Button>
 *   <Button variant="outline" size="l" iconRight={<ArrowRight />}>Jelajahi</Button>
 *   <Button href="/masuk" variant="ghost">Masuk</Button>
 */
export type ButtonVariant = "primary" | "dark" | "outline" | "light" | "ghost";
export type ButtonSize = "m" | "l";

const varian: Record<ButtonVariant, string> = {
  primary: "bg-brand text-white hover:bg-brand-hover",
  dark: "bg-inverse text-white hover:bg-navy-700",
  outline: "bg-white text-fg border border-line-strong hover:bg-subtle",
  light: "bg-white text-brand hover:bg-brand-subtle",
  ghost: "bg-transparent text-fg hover:bg-subtle",
};

const ukuran: Record<ButtonSize, string> = {
  m: "h-10 px-[18px] text-label-s [&_svg]:size-4",
  l: "h-[52px] px-6 text-label-m [&_svg]:size-[18px]",
};

type Common = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  /** Lebar penuh, dipakai di modal dan kartu dukungan. */
  block?: boolean;
  loading?: boolean;
};

type AsButton = Common & ComponentProps<"button"> & { href?: undefined };
type AsLink = Common & Omit<ComponentProps<typeof Link>, "className"> & { className?: string };

export function buttonClass({
  variant = "primary",
  size = "m",
  block,
  className,
}: Pick<Common, "variant" | "size" | "block"> & { className?: string }) {
  return cn(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-full whitespace-nowrap transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "[&_svg]:stroke-[1.75]",
    varian[variant],
    ukuran[size],
    block && "w-full",
    className,
  );
}

export function Button(props: AsButton | AsLink) {
  const { variant, size, iconLeft, iconRight, block, loading, className, children, ...rest } = props;
  const cls = buttonClass({ variant, size, block, className });
  const isi = (
    <>
      {loading ? <Loader2 className="animate-spin" aria-hidden /> : iconLeft}
      {children}
      {iconRight}
    </>
  );

  if ("href" in rest && rest.href !== undefined) {
    return (
      <Link className={cls} {...(rest as Omit<AsLink, keyof Common>)}>
        {isi}
      </Link>
    );
  }
  const btn = rest as ComponentProps<"button">;
  return (
    <button
      type={btn.type ?? "button"}
      className={cls}
      disabled={btn.disabled || loading}
      aria-busy={loading || undefined}
      {...btn}
    >
      {isi}
    </button>
  );
}

/** Tombol bulat hanya ikon (tutup modal, menu, notifikasi). Wajib isi `label` untuk pembaca layar. */
export function IconButton({
  label,
  className,
  children,
  ...rest
}: ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-full text-fg transition-colors hover:bg-subtle [&_svg]:size-5 [&_svg]:stroke-[1.75]",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
