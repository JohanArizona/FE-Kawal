import { Suspense } from "react";
import { DaftarKotakMasuk } from "@/components/instansi/DaftarKotakMasuk";
import { EmptyState, GalatMuat, Skeleton, Tabs } from "@/components/ui";
import { ApiError, unwrap } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { getProfil } from "@/lib/auth";
import { satu } from "@/lib/url";

export const metadata = { title: "Kotak masuk" };

type Tab = "menunggu" | "ditanggapi" | "dpr";

const TAB: { value: Tab; label: string }[] = [
  { value: "menunggu", label: "Menunggu tanggapan" },
  { value: "ditanggapi", label: "Ditanggapi" },
  { value: "dpr", label: "Dipertimbangkan DPR" },
];

const KOSONG: Record<Tab, { judul: string; keterangan: string }> = {
  menunggu: {
    judul: "Tidak ada petisi yang menunggu",
    keterangan: "Petisi yang mencapai 10.000 dukungan untuk instansi Anda akan masuk ke sini.",
  },
  ditanggapi: {
    judul: "Belum ada petisi yang ditanggapi",
    keterangan: "Tanggapan yang sudah terbit akan tercatat di sini.",
  },
  dpr: {
    judul: "Belum ada petisi di tahap DPR",
    keterangan: "Petisi yang mencapai 100.000 dukungan dan sudah ditanggapi akan diteruskan ke DPR.",
  },
};

/** Ambil daftar per tab. Tab DPR menggabungkan ditanggapi berlabel DPR dan yang sudah dijadwalkan. */
async function ambil(tab: Tab) {
  const api = await apiServer();
  const get = (status: string, limit = 20) =>
    api.GET("/api/v1/agency/inbox", { params: { query: { status, limit } } }).then(unwrap);
  if (tab === "menunggu")
    return get("menunggu_tanggapan").then((r) => ({ ...r, status: "menunggu_tanggapan" }));
  if (tab === "ditanggapi") return get("ditanggapi").then((r) => ({ ...r, status: "ditanggapi" }));
  const [a, b] = await Promise.all([get("ditanggapi", 50), get("dijadwalkan_dpr", 50)]);
  return {
    data: [...a.data.filter((x) => x.dipertimbangkan_dpr), ...b.data],
    meta: { kursor_berikut: null },
    status: null,
  };
}

/** SCR-P04 Kotak Masuk Instansi: tab di URL, urut tenggat terdekat, Muat lebih banyak berkursor. */
export default async function Page({ searchParams }: PageProps<"/instansi">) {
  const t = satu((await searchParams).tab);
  const tab: Tab = TAB.some((x) => x.value === t) ? (t as Tab) : "menunggu";
  const profil = await getProfil();

  return (
    <div className="kontainer flex flex-col gap-6 pt-8 pb-16 lg:gap-8 lg:pt-12 lg:pb-24">
      <header className="flex flex-col gap-2">
        <h1 className="text-m-h1 lg:text-h1">Kotak masuk</h1>
        <p className="text-body-m text-fg-secondary lg:text-body-l">
          {profil?.instansi?.nama ? `${profil.instansi.nama} · ` : ""}diurutkan dari tenggat terdekat
        </p>
      </header>
      <Suspense fallback={<Skeleton className="h-11 w-full max-w-[560px]" />}>
        <TabKotakMasuk aktif={tab} />
      </Suspense>
      <Suspense key={tab} fallback={<Kerangka />}>
        <Isi tab={tab} />
      </Suspense>
    </div>
  );
}

async function TabKotakMasuk({ aktif }: { aktif: Tab }) {
  const jumlah = await Promise.all(
    TAB.map((x) =>
      ambil(x.value)
        .then((r) => r.data.length)
        .catch(() => undefined),
    ),
  );
  return (
    <Tabs
      label="Status petisi"
      aktif={aktif}
      href={(v) => (v === "menunggu" ? "/instansi" : `/instansi?tab=${v}`)}
      tab={TAB.map((x, i) => ({ ...x, jumlah: jumlah[i] }))}
    />
  );
}

async function Isi({ tab }: { tab: Tab }) {
  let r;
  try {
    r = await ambil(tab);
  } catch (e) {
    return <GalatMuat idPermintaan={e instanceof ApiError ? e.idPermintaan : null} />;
  }
  if (r.data.length === 0) {
    return (
      <div className="rounded-lg bg-white">
        <EmptyState judul={KOSONG[tab].judul} keterangan={KOSONG[tab].keterangan} />
      </div>
    );
  }
  return (
    <DaftarKotakMasuk key={tab} awal={r.data} kursorAwal={r.meta.kursor_berikut ?? null} status={r.status} />
  );
}

function Kerangka() {
  return (
    <div className="flex flex-col gap-3" aria-busy="true" aria-label="Memuat kotak masuk">
      {[0, 1, 2].map((n) => (
        <div key={n} className="flex items-center justify-between gap-4 rounded-lg bg-white p-6">
          <div className="flex flex-1 flex-col gap-3">
            <Skeleton className="h-[26px] w-48 rounded-full" />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="hidden h-10 w-36 rounded-full sm:block" />
        </div>
      ))}
    </div>
  );
}
