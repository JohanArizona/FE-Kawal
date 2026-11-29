"use client";

import { useState, type ReactNode } from "react";
import { ArrowRight, Lock, Plus } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { ModalBagikan } from "@/components/petisi/ModalBagikan";
import { ModalSaring } from "@/components/petisi/ModalSaring";
import { PetitionCard } from "@/components/petisi/PetitionCard";
import {
  Avatar,
  Button,
  Card,
  Checkbox,
  EmptyState,
  Input,
  Modal,
  OtpInput,
  Pagination,
  Progress,
  RadioCard,
  SearchBox,
  Select,
  Stat,
  Skeleton,
  StatusTag,
  Stepper,
  Tabel,
  Tabs,
  Tag,
  Textarea,
  Toggle,
  Upload,
  useToast,
} from "@/components/ui";
import { STATUS_PETISI } from "@/lib/status";
import { kategori, petisi } from "@/mocks/data";

/**
 * Katalog semua komponen dasar beserta cara memakainya.
 * Buka http://localhost:3000/dev/komponen. Tambahkan contoh di sini setiap membuat komponen bersama baru.
 */
function Bagian({ judul, kode, children }: { judul: string; kode: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t border-line py-10">
      <div className="flex flex-col gap-1">
        <h2 className="text-h3">{judul}</h2>
        <code className="rounded-sm bg-subtle px-2 py-1 text-body-s text-fg-secondary">{kode}</code>
      </div>
      <div className="flex flex-wrap items-start gap-4">{children}</div>
    </section>
  );
}

export function Katalog() {
  const toast = useToast();
  const [modal, setModal] = useState(false);
  const [otp, setOtp] = useState("");
  const [gambar, setGambar] = useState<File[]>([]);
  const [bagikan, setBagikan] = useState(false);
  const [saring, setSaring] = useState(false);
  const [nilaiSaring, setNilaiSaring] = useState<Record<string, string>>({ category: "", sort: "newest" });
  const [dokumen, setDokumen] = useState<File[]>([]);

  return (
    <div className="kontainer py-12">
      <div className="flex flex-col gap-3 pb-6">
        <Logo />
        <h1 className="text-h1 max-sm:text-m-h1">Katalog komponen</h1>
        <p className="max-w-[640px] text-body-m text-fg-secondary">
          Semua komponen di <code>@/components/ui</code>. Token warna, radius, dan gaya teks ada di{" "}
          <code>src/app/globals.css</code>, disalin dari Figma halaman Revisi · Design System.
        </p>
      </div>

      <Bagian
        judul="Gaya teks"
        kode='className="text-h1 | text-h2 | text-h3 | text-h4 | text-body-l | text-body-m | text-body-s | text-label-m | text-label-s | text-eyebrow"'
      >
        <div className="flex flex-col gap-2">
          <p className="text-display-l max-lg:text-m-display">Display L</p>
          <p className="text-h1">Heading H1</p>
          <p className="text-h2">Heading H2</p>
          <p className="text-h3">Heading H3</p>
          <p className="text-h4">Heading H4</p>
          <p className="text-body-l">Body L untuk paragraf utama petisi.</p>
          <p className="text-body-m">Body M untuk teks umum.</p>
          <p className="text-body-s text-fg-secondary">Body S untuk keterangan.</p>
          <p className="text-label-m">Label M</p>
          <p className="text-label-s">Label S</p>
          <p className="text-eyebrow text-fg-tertiary uppercase">Eyebrow</p>
          <p className="text-number-l">9.874</p>
        </div>
      </Bagian>

      <Bagian
        judul="Warna"
        kode="bg-brand, bg-inverse, bg-subtle, bg-muted, text-fg, text-fg-secondary, text-fg-tertiary, border-line"
      >
        {[
          ["bg-brand", "brand #BF3027"],
          ["bg-brand-hover", "brand-hover"],
          ["bg-brand-subtle", "brand-subtle"],
          ["bg-inverse", "inverse #001C42"],
          ["bg-subtle", "subtle"],
          ["bg-muted", "muted"],
          ["bg-success", "success"],
          ["bg-warning", "warning"],
        ].map(([c, n]) => (
          <div key={c} className="flex w-32 flex-col gap-2">
            <div className={`h-14 rounded-md border border-line ${c}`} />
            <span className="text-body-s text-fg-secondary">{n}</span>
          </div>
        ))}
      </Bagian>

      <Bagian
        judul="Button"
        kode='<Button variant="primary|dark|outline|light|ghost" size="m|l" iconRight={<ArrowRight />} href? loading? block?>'
      >
        <Button>Buat petisi</Button>
        <Button iconRight={<ArrowRight />}>Buat petisi</Button>
        <Button variant="dark">Dark</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button size="l" iconLeft={<Plus />}>
          Ukuran L
        </Button>
        <Button size="l" loading>
          Menyimpan
        </Button>
        <div className="rounded-md bg-brand p-3">
          <Button variant="light">Light di atas merah</Button>
        </div>
      </Bagian>

      <Bagian judul="Status Tag" kode='<StatusTag status="aktif" />  (nilai mentah dari API)'>
        {Object.keys(STATUS_PETISI).map((s) => (
          <StatusTag key={s} status={s} />
        ))}
        <StatusTag status="ditindaklanjuti" />
        <StatusTag status="dipertimbangkan" />
        <StatusTag status="lewat_tenggat" />
        <StatusTag status="dipertimbangkan_dpr" />
      </Bagian>

      <Bagian judul="Tag" kode='<Tag tone="neutral|brand|on-brand">'>
        <Tag>Batas usia kerja</Tag>
        <Tag tone="brand">Ketenagakerjaan</Tag>
        <div className="rounded-md bg-brand p-3">
          <Tag tone="on-brand">Di atas merah</Tag>
        </div>
      </Bagian>

      <Bagian
        judul="Field"
        kode="<Input label bantuan? error? />  <Select options />  <Textarea maxLength />"
      >
        <Input
          className="w-full max-w-[400px]"
          label="Email"
          type="email"
          placeholder="nama@email.com"
          bantuan="Kode masuk dikirim ke email ini."
        />
        <Input
          className="w-full max-w-[400px]"
          label="NIK"
          placeholder="16 digit"
          error="NIK harus 16 digit."
        />
        <Select
          className="w-full max-w-[400px]"
          label="Kategori"
          placeholder="Pilih kategori"
          options={kategori.map((k) => ({ value: k.kode, label: k.nama }))}
        />
        <Textarea
          className="w-full max-w-[400px]"
          label="Isi petisi"
          placeholder="Jelaskan masalahnya"
          maxLength={3000}
        />
      </Bagian>

      <Bagian
        judul="Checkbox, Toggle, Radio Card"
        kode="<Checkbox label />  <Toggle label />  <RadioCard judul keterangan name />"
      >
        <Checkbox label="Saya menyetujui Syarat dan Kebijakan Privasi" defaultChecked />
        <Toggle label="Kabari saya" defaultChecked />
        <div className="flex w-full max-w-[400px] flex-col gap-3">
          <RadioCard
            name="contoh"
            judul="Ya, kabari saya"
            keterangan="Terima kabar perkembangan petisi ini."
            defaultChecked
          />
          <RadioCard name="contoh" judul="Tidak usah" />
        </div>
      </Bagian>

      <Bagian judul="OTP Input" kode="<OtpInput value onChange />">
        <OtpInput value={otp} onChange={setOtp} />
      </Bagian>

      <Bagian judul="Stepper" kode='<Stepper langkah={["Data diri", "KTP", "Swafoto", "OTP"]} aktif={2} />'>
        <div className="w-full max-w-[624px]">
          <Stepper langkah={["Data diri", "KTP", "Swafoto", "OTP"]} aktif={2} />
        </div>
      </Bagian>

      <Bagian judul="Progress dan Stat" kode="<Progress value max />  <Stat angka keterangan />">
        <div className="w-[280px]">
          <Progress value={9874} max={10000} label="9.874 dari 10.000 dukungan" />
        </div>
        <Stat angka="1.284" keterangan="petisi aktif saat ini" />
      </Bagian>

      <Bagian
        judul="Avatar dan Search"
        kode='<Avatar nama="Rani Saraswati" />  <SearchBox size="compact|hero" />'
      >
        <Avatar nama="Rani Saraswati" />
        <SearchBox className="w-[220px]" />
        <SearchBox size="hero" className="w-full max-w-[560px]" />
      </Bagian>

      <Bagian judul="Petition Card" kode='<PetitionCard petisi={ringkasan} layout="standar|ringkas" />'>
        <div className="grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {petisi.slice(0, 3).map((p) => (
            <PetitionCard key={p.nomor} petisi={p} />
          ))}
        </div>
        <PetitionCard petisi={petisi[4]} layout="ringkas" className="w-full max-w-[560px]" />
      </Bagian>

      <Bagian judul="Card" kode='<Card tone="putih|abu">'>
        <Card className="w-64 p-6">Kartu putih</Card>
        <Card tone="abu" className="w-64 p-6">
          Kartu abu
        </Card>
      </Bagian>

      <Bagian
        judul="Modal dan Toast"
        kode='<Modal open onClose judul deskripsi ikon aksi />   const toast = useToast(); toast("Tersimpan")'
      >
        <Button variant="outline" onClick={() => setModal(true)}>
          Buka modal (MOD-01)
        </Button>
        <Button variant="outline" onClick={() => toast("Pengaturan notifikasi tersimpan.")}>
          Toast sukses
        </Button>
        <Button variant="outline" onClick={() => toast("Gagal menyimpan. Coba lagi.", "error")}>
          Toast galat
        </Button>
        <Button variant="outline" onClick={() => toast("Tautan disalin.", "info")}>
          Toast info
        </Button>
        <Modal
          open={modal}
          onClose={() => setModal(false)}
          ikon={<Lock />}
          judul="Masuk untuk mendukung"
          deskripsi="Dukungan harus berasal dari warga terverifikasi. Masuk atau daftar dulu, lalu kembali ke petisi ini."
          aksi={
            <>
              <Button size="l" block href="/masuk">
                Masuk
              </Button>
              <Button size="l" block variant="outline" href="/daftar">
                Daftar
              </Button>
              <button
                type="button"
                onClick={() => setModal(false)}
                className="text-label-s text-fg-secondary"
              >
                Nanti saja
              </button>
            </>
          }
        />
      </Bagian>

      <Bagian judul="Empty State" kode="<EmptyState judul keterangan aksi />">
        <Card className="w-full">
          <EmptyState
            judul="Belum ada petisi"
            keterangan="Anda belum membuat petisi. Sampaikan masalah yang ingin diperbaiki pemerintah."
            aksi={<Button href="/buat">Buat petisi</Button>}
          />
        </Card>
      </Bagian>

      <Bagian judul="Pagination" kode="<Pagination halaman total ukuran href={(h) => `/petisi?page=${h}`} />">
        <Pagination halaman={2} total={140} ukuran={12} href={(h) => `/dev/komponen?page=${h}`} />
      </Bagian>

      <Bagian
        judul="Modal Bagikan (MOD-08) dan Modal Saring (MOD-09)"
        kode="<ModalBagikan open onClose url judul />  <ModalSaring open onClose grup nilai onTerapkan />"
      >
        <Button variant="outline" onClick={() => setBagikan(true)}>
          Buka Modal Bagikan
        </Button>
        <Button variant="outline" onClick={() => setSaring(true)}>
          Buka Modal Saring
        </Button>
        <code className="self-center text-body-s text-fg-secondary">
          nilai: {JSON.stringify(nilaiSaring)}
        </code>
        <ModalBagikan
          open={bagikan}
          onClose={() => setBagikan(false)}
          url="https://kawal.site/petisi/KWL-2026-000412"
          judul="Hapus syarat batas usia pada lowongan kerja"
        />
        <ModalSaring
          open={saring}
          onClose={() => setSaring(false)}
          nilai={nilaiSaring}
          onTerapkan={setNilaiSaring}
          grup={[
            {
              nama: "Kategori",
              kunci: "category",
              semua: "Semua",
              opsi: kategori.map((k) => ({ value: k.kode, label: k.nama })),
            },
            {
              nama: "Urutkan",
              kunci: "sort",
              opsi: [
                { value: "newest", label: "Terbaru" },
                { value: "most_supported", label: "Dukungan terbanyak" },
              ],
            },
          ]}
        />
      </Bagian>

      <Bagian judul="Skeleton" kode='<Skeleton className="h-6 w-2/3" />'>
        <div className="flex w-full max-w-[384px] flex-col overflow-hidden rounded-lg border border-line">
          <Skeleton className="aspect-[16/9] w-full rounded-none" />
          <div className="flex flex-col gap-3 p-5">
            <Skeleton className="h-[26px] w-24 rounded-full" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-1 w-full rounded-full" />
          </div>
        </div>
      </Bagian>

      <Bagian judul="Tabs" kode="<Tabs tab={[{ value, label, jumlah }]} aktif href={(v) => `?tab=${v}`} />">
        <Tabs
          className="w-full"
          aktif="semua"
          href={(v) => `/dev/komponen?tab=${v}`}
          tab={[
            { value: "semua", label: "Semua", jumlah: 4 },
            { value: "draf", label: "Draf", jumlah: 1 },
            { value: "menunggu_pemeriksaan", label: "Menunggu Pemeriksaan", jumlah: 1 },
            { value: "aktif", label: "Aktif", jumlah: 1 },
            { value: "ditolak", label: "Ditolak", jumlah: 1 },
          ]}
        />
      </Bagian>

      <Bagian judul="Upload" kode="<Upload accept maks ukuranMaksMb berkas onChange galat? />">
        <Upload
          className="w-full max-w-[690px]"
          label="Gambar pendukung (opsional, maksimal 3)"
          accept="image/jpeg,image/png"
          maks={3}
          ukuranMaksMb={5}
          berkas={gambar}
          onChange={setGambar}
        />
        <Upload
          className="w-full max-w-[520px]"
          label="Dokumen pendukung (PDF)"
          accept="application/pdf"
          maks={1}
          ukuranMaksMb={10}
          berkas={dokumen}
          onChange={setDokumen}
          galat={dokumen.length ? undefined : "Contoh galat dari luar: dokumen wajib diunggah."}
        />
      </Bagian>

      <Bagian judul="Tabel" kode="<Tabel kolom={[{ kunci, label, lebar? }]} baris kosong? />">
        <Tabel
          className="w-full"
          label="Antrean pemeriksaan"
          kolom={[
            { kunci: "nomor", label: "No.", lebar: "120px" },
            { kunci: "judul", label: "Judul" },
            { kunci: "instansi", label: "Instansi tujuan", lebar: "26%" },
            { kunci: "aksi", label: "", lebar: "100px" },
          ]}
          baris={petisi.slice(0, 4).map((p) => ({
            id: p.nomor,
            nomor: p.nomor.replace("KWL-", ""),
            judul: <span className="text-label-m text-fg">{p.judul}</span>,
            instansi: p.instansi.nama,
            aksi: (
              <a
                href={`/petisi/${p.nomor}`}
                className="inline-flex items-center gap-1 text-label-s text-brand"
              >
                Periksa <ArrowRight className="size-3.5" aria-hidden />
              </a>
            ),
          }))}
        />
        <Tabel
          className="w-full"
          kolom={[{ kunci: "a", label: "Kolom" }]}
          baris={[]}
          kosong={<EmptyState judul="Antrean kosong" keterangan="Semua petisi sudah diperiksa." />}
        />
      </Bagian>
    </div>
  );
}
