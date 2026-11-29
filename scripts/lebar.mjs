// Cari elemen yang lebih lebar dari viewport seluler (penyebab scroll ke samping).
// Pakai: node scripts/lebar.mjs <path> [peran]
import { chromium } from "playwright";
const [path = "/", peran] = process.argv.slice(2);
const dasar = process.env.DASAR ?? "http://localhost:3000";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
if (peran && peran !== "-")
  await ctx.addCookies([{ name: "kawal_sesi", value: `mock-${peran}`, url: dasar }]);
const p = await ctx.newPage();
await p.goto(dasar + path, { waitUntil: "networkidle" });
const hasil = await p.evaluate(() => {
  const out = [];
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (r.right > window.innerWidth + 1 && r.width > 0) {
      let a = el.parentElement, terpotong = false;
      while (a) { const o = getComputedStyle(a).overflowX; if (o === "auto" || o === "hidden" || o === "scroll") { terpotong = true; break; } a = a.parentElement; }
      if (!terpotong) out.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 90)} right=${Math.round(r.right)}`);
    }
  }
  return { lebar: document.documentElement.scrollWidth, out: out.slice(0, 12) };
});
console.log(hasil.lebar, "\n" + hasil.out.join("\n"));
await b.close();
