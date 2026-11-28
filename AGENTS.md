<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Aturan proyek Kawal

Baca `README.md` dan `docs/PEMBAGIAN.md` sebelum mengubah kode. Setiap layar punya brief di `docs/layar/`.

- Bahasa antarmuka Indonesia. Nama komponen, fungsi, dan variabel boleh Indonesia seperti kode yang sudah ada.
- Pakai komponen dari `@/components/ui` dan token di `src/app/globals.css` (`bg-brand`, `text-fg-secondary`, `border-line`, `rounded-md`, `text-h2`, dan seterusnya). Jangan menulis warna hex, ukuran font, atau radius manual.
- Gabungkan className dengan `cn()` dari `@/lib/cn`. Bila menambah token `--text-*` baru, daftarkan juga di `src/lib/cn.ts`.
- Data dari API memakai tipe `@/lib/api/schema` (hasil generate, jangan diedit). Klien: `api` dari `@/lib/api/client`. Server: `apiServer()` dari `@/lib/api/server`. Ubah hasil dengan `unwrap()` dan tangani `ApiError.kode`.
- Peramban hanya memanggil `/api/v1/...`. Jangan memanggil `https://api.kawal.site` langsung.
- Mock ditulis di `src/mocks/rute/<area>.ts` milik pemilik layar. Bentuk data mengikuti skema.
- Jangan mengubah file milik pemilik lain (tabel kepemilikan di `docs/PEMBAGIAN.md` bagian 5).
- Seluler dirancang sesuai frame Revisi · Mobile, bukan desktop yang dikecilkan.
- Sebelum selesai: `npm run lint` dan `npm run typecheck` harus lolos.
- Pesan commit: `feat(scr-xxx): ...`, `fix(...): ...`, atau `chore: ...`. Jangan menambahkan baris Co-Authored-By atau atribusi lain di commit dan PR.
