import { Skeleton } from "@/components/ui";

/** Kerangka Detail Petisi Petugas selama data dimuat. */
export default function Memuat() {
  return (
    <div className="bg-subtle" aria-busy="true" aria-label="Memuat petisi">
      <div className="kontainer pt-6 pb-16 lg:pt-8">
        <Skeleton className="hidden h-4 w-40 lg:block" />
        <div className="mt-5 flex flex-col gap-3">
          <Skeleton className="h-[26px] w-32 rounded-full" />
          <Skeleton className="h-10 w-4/5 lg:h-12" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <div className="mt-6 grid gap-4 lg:mt-10 lg:grid-cols-[minmax(0,792px)_384px] lg:justify-between">
          <div className="flex flex-col gap-4 rounded-lg bg-white p-5 lg:p-10">
            <Skeleton className="aspect-[610/428] w-full rounded-lg" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
          <div className="flex flex-col gap-4 rounded-lg bg-white p-7 lg:self-start">
            <Skeleton className="h-10 w-28" />
            <Skeleton className="h-1.5 w-full rounded-full" />
            <Skeleton className="h-1.5 w-full rounded-full" />
            <Skeleton className="h-12 w-full rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
