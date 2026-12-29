// Abre páginas de productos que usan KDS con su copia actual y con la hoja candidata, y compara las capturas.
// Solo lee. La hoja candidata se sirve desde dist sin tocar el producto.
//   npm run build && node evals/consumers.mjs ../KronIAM/index.html ../KronRAG/index.html [--save carpeta]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const DIST = path.join(import.meta.dirname, "../dist");
const args = process.argv.slice(2);
const cut = args.indexOf("--save");
const save = cut < 0 ? null : args.splice(cut, 2)[1];
if (!args.length) {
  console.error("Uso: node evals/consumers.mjs <página.html>... [--save carpeta]");
  process.exit(2);
}
if (save) mkdirSync(save, { recursive: true });

const read = (name) => readFileSync(path.join(DIST, name), "utf8");
// Algún producto une el núcleo y su marca en un archivo con el nombre de la marca.
const sheet = (name) =>
  existsSync(path.join(DIST, name)) ? read(name) : existsSync(path.join(DIST, "brands", name)) ? read("core.css") + read("brands/" + name) : null;

const browser = await chromium.launch();
async function shoot(file, candidate, { width, theme, hover }) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: "reduce" });
  const replaced = new Set();
  await page.route(/^https?:/, (route) => route.abort());
  if (candidate)
    await page.route("**/*.{css,js}", (route) => {
      const url = decodeURIComponent(new URL(route.request().url()).pathname);
      const name = url.match(/\/kds\/(?:dist\/)?(.+)$/)?.[1];
      const own = name && sheet(name);
      if (!own) return route.continue();
      replaced.add(name);
      return route.fulfill({ body: own, contentType: name.endsWith(".css") ? "text/css" : "text/javascript" });
    });
  await page.goto(pathToFileURL(path.resolve(file)).href);
  await page.evaluate(() => document.fonts.ready);
  const link = page.locator("a.k-button:visible").first();
  if (hover && (await link.count())) await link.hover();
  const image = await page.screenshot({ fullPage: !hover, animations: "disabled" });
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  await page.close();
  return { image, wide, replaced: [...replaced] };
}
const judge = await browser.newPage();
const compare = (a, b) =>
  judge.evaluate(async (images) => {
    const [x, y] = await Promise.all(
      images.map(async (data) => {
        const bitmap = await createImageBitmap(await (await fetch("data:image/png;base64," + data)).blob());
        const canvas = new OffscreenCanvas(bitmap.width, bitmap.height).getContext("2d");
        canvas.drawImage(bitmap, 0, 0);
        return { w: bitmap.width, h: bitmap.height, d: canvas.getImageData(0, 0, bitmap.width, bitmap.height).data };
      }),
    );
    const [w, h] = [Math.min(x.w, y.w), Math.min(x.h, y.h)];
    let changed = 0;
    let [top, bottom] = [h, 0];
    for (let r = 0; r < h; r++)
      for (let c = 0; c < w; c++) {
        const [i, j] = [(r * x.w + c) * 4, (r * y.w + c) * 4];
        if (Math.max(...[0, 1, 2].map((k) => Math.abs(x.d[i + k] - y.d[j + k]))) > 8) {
          changed++;
          top = Math.min(top, r);
          bottom = Math.max(bottom, r);
        }
      }
    return { cambio: ((100 * changed) / (w * h)).toFixed(3) + " %", alto: y.h - x.h, zona: changed ? `${top}–${bottom} px` : "" };
  }, [a, b].map((image) => image.toString("base64")));

const views = [1280, 360].flatMap((width) => ["light", "dark"].map((theme) => ({ width, theme })));
views.push({ width: 1280, theme: "light", hover: true }, { width: 1280, theme: "dark", hover: true });
const rows = (
  await Promise.all(
    args.flatMap((file) =>
      views.map(async (view) => {
        const [before, after] = await Promise.all([shoot(file, false, view), shoot(file, true, view)]);
        if (!after.replaced.length) throw new Error(`${file} no carga ninguna hoja de una carpeta kds`);
        const name = `${path.basename(path.dirname(path.resolve(file)))} ${view.width} ${view.theme}${view.hover ? " cursor" : ""}`;
        if (save)
          for (const [when, { image }] of Object.entries({ antes: before, despues: after }))
            writeFileSync(path.join(save, `${name.replaceAll(" ", "-")}-${when}.png`), image);
        return { página: name, ...(await compare(before.image, after.image)), desborde: `${before.wide} → ${after.wide}`, hojas: after.replaced.join(", ") };
      }),
    ),
  )
).sort((a, b) => a.página.localeCompare(b.página));
await browser.close();
console.table(rows);
