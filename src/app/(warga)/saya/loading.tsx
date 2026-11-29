/** Kerangka abu-abu selama halaman /saya memuat data dari server. */
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Memuat" className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <span className="block h-12 w-72 max-w-full animate-pulse rounded-md bg-muted" />
        <span className="block h-5 w-[28rem] max-w-full animate-pulse rounded-md bg-muted" />
      </div>
      {Array.from({ length: 4 }, (_, i) => (
        <span key={i} className="block h-24 animate-pulse rounded-lg bg-muted" />
      ))}
    </div>
  );
}
