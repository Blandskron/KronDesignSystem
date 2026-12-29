// Reproduce los defectos medibles que registra docs/AUDIT.md. Cada uno figura como corregido cuando deja de ocurrir.
//   npm run build && node evals/defects.mjs [--strict]   (--strict termina con error si queda alguno abierto)
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const ROOT = path.join(import.meta.dirname, "..");
const read = (f) => readFileSync(path.join(ROOT, f), "utf8");
const link = (f) => pathToFileURL(path.join(ROOT, f)).href;
if (!existsSync(path.join(ROOT, "dist/kron.css"))) throw new Error("Falta dist. Ejecuta antes npm run build.");
const css = read("dist/kron.css");
const { default: tokens } = await import(link("dist/tokens.js"));

const temp = mkdtempSync(path.join(os.tmpdir(), "kds-defects-"));
const browser = await chromium.launch();
let count = 0;
async function open(body, { width = 1000, head = "", theme = "light", scheme = "light" } = {}) {
  const page = await browser.newPage({ viewport: { width, height: 700 }, colorScheme: scheme });
  const file = path.join(temp, `${++count}.html`);
  const attrs = `class="kron" data-brand="kronflow" data-theme="${theme}"`;
  writeFileSync(file, `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Prueba</title><link rel="stylesheet" href="${link("dist/kron.css")}">${head}</head><body ${attrs}>${body}</body></html>`);
  await page.goto(pathToFileURL(file).href);
  return page;
}
const luminance = (rgb) =>
  rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = ([fg, bg]) => {
  const [a, b] = [fg, bg].map((c) => luminance(c.match(/[\d.]+/g).slice(0, 3).map(Number))).sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
};
const colors = (el) => el.evaluate((n) => [getComputedStyle(n).color, getComputedStyle(n).backgroundColor]);

const PROBES = {
  "A-01 · enlace con forma de botón ilegible al interactuar": async () => {
    const page = await open('<a class="k-button" href="#x">Explorar</a>');
    const a = page.locator("a");
    const bad = [];
    for (const brand of Object.keys(tokens.brands))
      for (const theme of ["light", "dark"]) {
        await page.evaluate(([b, t]) => Object.assign(document.body.dataset, { brand: b, theme: t }), [brand, theme]);
        await a.hover();
        const hover = ratio(await colors(a));
        await page.mouse.down();
        const active = ratio(await colors(a));
        await page.mouse.up();
        await page.mouse.move(900, 600);
        if (Math.min(hover, active) < 4.5) bad.push(Math.min(hover, active));
      }
    const total = Object.keys(tokens.brands).length * 2;
    return [bad.length, `${bad.length} de ${total} combinaciones de marca y tema${bad.length ? `, contraste mínimo ${Math.min(...bad).toFixed(2)}:1` : ""}`];
  },
  "A-02 · el paquete no lleva guía para agentes ni documentación": async () => {
    const files = JSON.parse(read("package.json")).files;
    const has = (name) => files.some((f) => f.startsWith(name) && existsSync(path.join(ROOT, f)));
    const missing = ["skills", "docs"].filter((f) => !has(f)).concat(existsSync(path.join(ROOT, "dist/llms.txt")) ? [] : ["llms.txt"]);
    return [missing.length, missing.length ? `falta ${missing.join(", ")}` : `files: ${files.join(" ")}`];
  },
  "A-03 · las tablas parten palabras": async () => {
    const heads = ["Documento", "Responsable", "Departamento", "Estado", "Actualizado", "Acciones"];
    const row = ["Manual de procedimientos", "Antonia Fuentes", "Administración", "Pendiente", "12/12/2026", '<button class="k-button">Editar</button>'];
    const table = `<table class="k-table"><caption>Documentos</caption><thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${`<tr>${row.map((c) => `<td>${c}</td>`).join("")}</tr>`.repeat(3)}</tbody></table>`;
    const measure = async (html, width) => {
      const page = await open(`<main class="k-container">${html}</main>`, { width });
      return page.evaluate(() => {
        let n = 0;
        for (const cell of document.querySelectorAll("th,td")) {
          const t = cell.firstChild;
          if (t?.nodeType !== 3) continue;
          for (const m of t.data.matchAll(/\S+/g)) {
            const r = document.createRange();
            r.setStart(t, m.index);
            r.setEnd(t, m.index + m[0].length);
            if (new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size > 1) n++;
          }
        }
        return n;
      });
    };
    // El marcado que recomienda el catálogo. Sin contenedor, a 390 px se siguen partiendo para no ensanchar la página.
    const inside = `<div class="k-scroll" tabindex="0" role="region" aria-label="Documentos">${table}</div>`;
    const [a, b, c, d] = await Promise.all([measure(inside, 390), measure(inside, 768), measure(table, 390), measure(table, 768)]);
    return [a + b + d, `con k-scroll ${a} a 390 px y ${b} a 768 px; sin él, ${c} y ${d}`];
  },
  "A-04 · interactions.js ignora contenido agregado después": async () => {
    const page = await open('<div id="app"></div>', { head: `<script defer src="${link("dist/interactions.js")}"></script>` });
    await page.evaluate(() => {
      document.getElementById("app").innerHTML = '<div data-k-tabs><nav class="k-nav" aria-label="Ejemplo"><a href="#a">A</a><a href="#b">B</a></nav><section id="a">A</section><section id="b">B</section></div>';
    });
    await page.waitForTimeout(150);
    const tabs = await page.locator("[role=tab]").count();
    return [tabs === 0, `${tabs} de 2 pestañas activadas`];
  },
  "A-05 · el estado ocupado no se ve": async () => {
    const page = await open('<button class="k-button">Guardar</button>');
    const b = page.locator("button");
    const before = await b.screenshot();
    await b.evaluate((n) => n.setAttribute("aria-busy", "true"));
    return [before.equals(await b.screenshot()), "se compara el botón con y sin aria-busy"];
  },
  "A-06 · el catálogo no dice qué clase usar": async () => {
    const classes = [...new Set([...css.matchAll(/\.(k-[\w-]+)/g)].map((m) => m[1]))];
    const catalog = read("docs/COMPONENT_CATALOG.md");
    const absent = classes.filter((c) => !catalog.includes(c));
    return [absent.length, `${absent.length} de ${classes.length} clases sin mencionar en COMPONENT_CATALOG.md`];
  },
  "A-11 · una raíz dentro de otra pierde la marca": async () => {
    const page = await open('<section class="kron" data-theme="light"><p>x</p></section>', { theme: "dark" });
    const color = await page.locator("section").evaluate((n) => getComputedStyle(n).getPropertyValue("--kron-brand-foreground").trim());
    const outer = await (await open("<p>x</p>")).evaluate(() => getComputedStyle(document.body).getPropertyValue("--kron-brand-foreground").trim());
    return [color !== outer, `marca exterior ${outer}, interior ${color}`];
  },
  "A-12 · tokens que ninguna hoja usa": async () => {
    const names = [...new Set([...css.matchAll(/(--kron-[\w-]+)\s*:/g)].map((m) => m[1]))];
    const idle = names.filter((n) => !css.includes(`var(${n})`) && !css.includes(`var(${n},`));
    return [idle.length, `${idle.length} de ${names.length}: ${idle.map((n) => n.replace("--kron-", "")).join(", ")}`];
  },
  "A-18 · no sigue el tema del sistema": async () => {
    const page = await open("<p>x</p>", { scheme: "dark", theme: "system" });
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    return [luminance(bg.match(/[\d.]+/g).slice(0, 3).map(Number)) > 0.5, `fondo ${bg} con preferencia oscura y data-theme="system"`];
  },
  "A-19 · un interruptor se ve igual que una casilla": async () => {
    const page = await open('<input type="checkbox" class="k-check" aria-label="x" checked>');
    const c = page.locator("input");
    const before = await c.screenshot();
    await c.evaluate((n) => n.setAttribute("role", "switch"));
    return [before.equals(await c.screenshot()), "se compara el mismo control con y sin role=switch"];
  },
  "A-23 · colores de texto ilegibles sobre alguna superficie": async () => {
    const roles = [["text", "secondary", "tertiary", "success", "warning", "error", "info"], ["bg", "canvas", "surface", "raised"]];
    const bad = [];
    for (const theme of ["light", "dark"]) {
      const page = await open("<p>x</p>", { theme });
      const pairs = await page.evaluate(([texts, backs]) => {
        const p = document.querySelector("p");
        return texts.flatMap((t) =>
          backs.map((b) => {
            p.style.cssText = `color:var(--kron-${t});background:var(--kron-${b})`;
            return [`${t} sobre ${b}`, getComputedStyle(p).color, getComputedStyle(p).backgroundColor];
          }),
        );
      }, roles);
      for (const [name, ...pair] of pairs) if (ratio(pair) < 4.5) bad.push(`${name} en ${theme} ${ratio(pair).toFixed(2)}:1`);
    }
    return [bad.length, bad.join(", ") || "todos los pares cumplen"];
  },
  "A-24 · las etiquetas de estado conservan el fondo de la marca": async () => {
    const page = await open(["", "success", "warning", "error"].map((s) => `<span class="k-badge"${s && ` data-status="${s}"`}>x</span>`).join(""));
    const backs = await page.locator("span").evaluateAll((all) => all.map((n) => getComputedStyle(n).backgroundColor));
    return [new Set(backs).size === 1, `sin estado, éxito, aviso y error: ${[...new Set(backs)].join(" · ")}`];
  },
};

const results = await Promise.all(
  Object.entries(PROBES).map(async ([name, probe]) => {
    const [found, detail] = await probe();
    return { name, open: Boolean(found), detail };
  }),
);
await browser.close();
rmSync(temp, { recursive: true, force: true });
for (const r of results) console.log(`${r.open ? "abierto  " : "corregido"} ${r.name}\n            ${r.detail}`);
const left = results.filter((r) => r.open).length;
console.log(`\n${left} de ${results.length} defectos abiertos`);
process.exit(process.argv.includes("--strict") && left ? 1 : 0);
