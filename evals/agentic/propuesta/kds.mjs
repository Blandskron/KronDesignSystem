#!/usr/bin/env node
// Prototipo de `kds check`: abre una página y dice qué corregir. Salida breve, pensada para que un agente la lea y repita.
//   node kds.mjs check index.html [--json]
import { createRequire } from "node:module";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [command, target = "index.html", ...flags] = process.argv.slice(2);
if (command !== "check" || !existsSync(target)) {
  console.error("Uso: kds check <página.html> [--json]");
  process.exit(2);
}
const root = path.join(import.meta.dirname, "..");
const css = readFileSync(path.join(root, "dist/kron.css"), "utf8");
const known = {
  classes: new Set([...css.matchAll(/\.(k-[\w-]+)/g)].map((m) => m[1])),
  tokens: new Set([...css.matchAll(/(--kron-[\w-]+)\s*:/g)].map((m) => m[1])),
};
const problems = [];
const add = (rule, where, fix) => {
  if (!problems.some((p) => p.rule === rule && p.where === where)) problems.push({ rule, where, fix });
};

// 1 · Contrato: clases, tokens y colores, sin abrir el navegador.
const dir = path.dirname(path.resolve(target));
const sources = readdirSync(dir)
  .filter((f) => /\.(html|css|m?js)$/.test(f))
  .map((f) => [f, readFileSync(path.join(dir, f), "utf8")]);
for (const [file, text] of sources) {
  for (const [, value] of text.matchAll(/class(?:Name)?\s*=\s*["']([^"']+)["']/g))
    for (const name of value.split(/\s+/))
      if (name.startsWith("k-") && !known.classes.has(name)) add("clase-inexistente", `${file}: ${name}`, "Usa una clase de KDS o quita el prefijo k-.");
  for (const [, name] of text.matchAll(/var\((--kron-[\w-]+)/g))
    if (!known.tokens.has(name)) add("token-inexistente", `${file}: ${name}`, "Revisa el nombre en dist/tokens.css.");
  const styles = file.endsWith(".css") ? text : [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
  const raw = [...styles.matchAll(/:\s*[^;{}]*(#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\))/gi)].map((m) => m[1]);
  if (raw.length) add("color-fijo", `${file}: ${[...new Set(raw)].slice(0, 4).join(", ")}`, "Sustitúyelo por un token --kron-*: un color fijo falla en uno de los dos temas.");
}

// 2 · Resultado: la página abierta en claro, oscuro y móvil.
const require = createRequire(process.env.KDS_TOOLCHAIN ?? import.meta.url);
const { chromium } = require("@playwright/test");
const axe = require.resolve("axe-core/axe.min.js");
const browser = await chromium.launch();
const visit = async (scheme, width) => {
  const page = await browser.newPage({ colorScheme: scheme, viewport: { width, height: 800 }, reducedMotion: "reduce" });
  page.setDefaultTimeout(1500);
  page.on("pageerror", (e) => add("error-js", e.message.slice(0, 120), "Corrige el error: la página no funciona completa."));
  await page.route(/^https?:/, (r) => {
    add("red-externa", r.request().url(), "Incluye el recurso en el proyecto.");
    return r.abort();
  });
  await page.goto(pathToFileURL(path.resolve(target)).href);
  return page;
};
const measure = (el) => {
  const paint = (s) => {
    const c = document.createElement("canvas").getContext("2d");
    c.fillStyle = s;
    c.fillRect(0, 0, 1, 1);
    const d = c.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  let bg = [255, 255, 255];
  for (let n = el; n; n = n.parentElement) {
    if (getComputedStyle(n).backgroundImage !== "none") return 21;
    const c = paint(getComputedStyle(n).backgroundColor);
    if (c[3] > 0.99) { bg = c; break; }
  }
  const l = (c) => c.slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const [a, b] = [l(paint(getComputedStyle(el).color)), l(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
};
for (const scheme of ["light", "dark"]) {
  const name = scheme === "light" ? "claro" : "oscuro";
  const page = await visit(scheme, 1280);
  const theme = await page.evaluate(() => document.querySelector(".kron")?.dataset.theme ?? null);
  if (!(await page.locator(".kron").count())) add("sin-raiz", target, 'Añade class="kron" a <html>.');
  else if (scheme === "dark" && theme !== "dark") add("tema-sistema", ".kron", "Pon data-theme según prefers-color-scheme; el skill trae el script.");
  await page.addScriptTag({ path: axe });
  const found = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } })).violations.map((v) => [v.id, v.nodes[0].target.join(" "), v.nodes[0].failureSummary.split("\n")[1]?.trim() ?? v.help]));
  for (const [id, where, fix] of found) add(`axe:${id}`, `${where} (${name})`, fix);
  const items = page.locator("a[href],button:not([disabled]),[role=tab]");
  for (let i = 0; i < Math.min(await items.count(), 14); i++) {
    const el = items.nth(i);
    if (!(await el.isVisible()) || !(await el.innerText()).trim()) continue;
    await el.hover({ force: true }).catch(() => {});
    const ratio = await el.evaluate(measure);
    if (ratio < 4.5) add("contraste-hover", `«${(await el.innerText()).trim().slice(0, 24)}» (${name}) ${ratio.toFixed(2)}:1`, "Al pasar el cursor, el texto necesita 4.5:1.");
  }
  await page.close();
}
const mobile = await visit("light", 360);
const narrow = await mobile.evaluate(() => {
  const wide = document.documentElement.scrollWidth > 360 ? [...document.body.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().right > 361 && !e.closest(".k-scroll")).slice(0, 2).map((e) => e.tagName.toLowerCase() + (e.id ? "#" + e.id : e.className ? "." + String(e.className).split(" ")[0] : "")) : [];
  const split = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t = walk.nextNode(); t; t = walk.nextNode()) {
    if (t.parentElement.closest("script,style,code,pre,[hidden],option") || !t.parentElement.checkVisibility()) continue;
    for (const m of t.data.matchAll(/[\p{L}\p{N}]{4,}/gu)) {
      const r = document.createRange();
      r.setStart(t, m.index);
      r.setEnd(t, m.index + m[0].length);
      if (new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size > 1) split.push(m[0]);
    }
  }
  return { wide, split: split.slice(0, 4) };
});
if (narrow.wide.length) add("desborde-360", narrow.wide.join(", "), "Envuelve las tablas en .k-scroll y quita anchos fijos.");
if (narrow.split.length) add("palabras-partidas-360", narrow.split.join(", "), "Falta espacio: envuelve la tabla en .k-scroll o deja que la fila salte de línea.");
await browser.close();

if (flags.includes("--json")) console.log(JSON.stringify({ schema: "kds-check/0", target, problems }));
else if (!problems.length) console.log("Sin problemas. Falta comprobar el flujo de la tarea.");
else {
  console.log(`${problems.length} problemas:`);
  for (const p of problems) console.log(`- [${p.rule}] ${p.where}\n  → ${p.fix}`);
}
process.exit(problems.length ? 1 : 0);
