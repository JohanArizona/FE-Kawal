// Ambil screenshot halaman di lebar 1440 dan 390 untuk dibandingkan dengan Figma.
// Pakai: node scripts/tangkap.mjs <path> [nama] [peran] [--aksi=klik:selector]
//   node scripts/tangkap.mjs / beranda
//   node scripts/tangkap.mjs / linimasa warga
//   node scripts/tangkap.mjs / bagikan warga '--klik=article button:has-text("Bagikan")' --layar
// Hasil disimpan di .tangkapan/ (di-gitignore). Butuh `npm run dev` berjalan.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const [path = "/", nama = "halaman", peran, ...lain] = process.argv.slice(2);
const aksi = lain.filter((a) => a.startsWith("--klik=")).map((a) => a.slice(7));
// --layar: tangkap sebatas viewport (untuk modal dan elemen fixed), bukan seluruh halaman.
const layar = lain.includes("--layar");
const dasar = process.env.DASAR ?? "http://localhost:3000";
mkdirSync(".tangkapan", { recursive: true });

const browser = await chromium.launch();
for (const [lebar, tinggi, label] of [
  [1440, 900, "web"],
  [390, 844, "hp"],
]) {
  const ctx = await browser.newContext({ viewport: { width: lebar, height: tinggi }, deviceScaleFactor: 1 });
  if (peran && peran !== "-") {
    await ctx.addCookies([
      { name: "kawal_sesi", value: `mock-${peran}`, url: dasar },
      { name: "kawal_csrf", value: "mock-csrf", url: dasar },
    ]);
  }
  const page = await ctx.newPage();
  const galat = [];
  page.on("pageerror", (e) => galat.push(e.message));
  page.on("console", (m) => m.type() === "error" && galat.push(m.text()));
  await page.goto(dasar + path, { waitUntil: "networkidle" });
  for (const sel of aksi) {
    // Elemen yang tidak tampil di lebar ini (misalnya menu desktop di seluler) dilewati.
    await page
      .locator(sel)
      .filter({ visible: true })
      .first()
      .click({ timeout: 3000 })
      .then(() => page.waitForTimeout(400))
      .catch(() => {});
  }
  const file = `.tangkapan/${nama}-${label}.png`;
  await page.screenshot({ path: file, fullPage: !layar });
  console.log(file, galat.length ? `GALAT: ${galat.join(" | ")}` : "");
  await ctx.close();
}
await browser.close();
