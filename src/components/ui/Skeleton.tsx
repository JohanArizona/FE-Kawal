import { cn } from "@/lib/cn";

/**
 * Kerangka abu beranimasi untuk keadaan memuat. Atur bentuknya lewat className.
 *
 *   <Skeleton className="h-6 w-2/3" />
 *   <Skeleton className="aspect-[16/9] w-full rounded-lg" />
 */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-md bg-muted", className)} />;
}
