// Cada estado de cada pieza, en las 10 marcas y ambos temas. Los ejemplos son los del contrato.
import { test, expect } from "@playwright/test";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";
import contracts from "../components/contracts.mjs";
import tokens from "../dist/tokens.js";

const axe = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const examples = contracts.map((c) => `<section id="ejemplo-${c.id}">${c.html}</section>`).join("\n");
const themes = ["light", "dark"];

async function open(page, body, attrs = "") {
  await page.setContent(
    `<!doctype html><html lang="es" class="kron" ${attrs}><head><meta name="viewport" content="width=device-width"><title>Prueba</title></head><body>${body}</body></html>`,
  );
  await page.addStyleTag({ path: "dist/kron.css" });
  await page.evaluate(() => {
    const paint = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgba = (color) => {
      paint.clearRect(0, 0, 1, 1);
      paint.fillStyle = color;
      paint.fillRect(0, 0, 1, 1);
      return [...paint.getImageData(0, 0, 1, 1).data];
    };
    const light = (color) =>
      color
        .slice(0, 3)
        .map((v) => v / 255)
        .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
        .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0.05);
    window.contrast = (a, b) => {
      const [x, y] = [light(rgba(a)), light(rgba(b))];
      return Math.max(x, y) / Math.min(x, y);
    };
    window.backdrop = (el) => {
      for (let n = el; n; n = n.parentElement) {
        const color = getComputedStyle(n).backgroundColor;
        if (rgba(color)[3] === 255) return color;
      }
      return "white";
    };
    window.legible = (el) => window.contrast(getComputedStyle(el).color, window.backdrop(el));
  });
}
const paint = (page, brand, theme) =>
  page.evaluate((data) => Object.assign(document.documentElement.dataset, data), { brand, theme });

// Un diálogo abierto y en su lugar permite probar también sus botones.
const body = examples.replace("<dialog", '<dialog open style="position:static"');
const ACTIONS = "section :is(a:not(.k-skip), button)";

test("text stays readable at rest, on hover and when pressed", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, body);
  const actions = page.locator(ACTIONS + ":visible");
  const count = await actions.count();
  expect(count).toBeGreaterThan(15);
  const low = [];
  for (const theme of themes) {
    await paint(page, "kronflow", theme);
    for (let i = 0; i < count; i++) {
      const el = actions.nth(i);
      await el.hover();
      const hover = await el.evaluate((n) => window.legible(n));
      await page.mouse.down();
      const active = await el.evaluate((n) => window.legible(n));
      await page.mouse.move(0, 0);
      await page.mouse.up();
      if (Math.min(hover, active) < 4.5) low.push([theme, await el.innerText(), hover, active]);
    }
  }
  expect(low).toEqual([]);
});

// La prueba anterior usa el puntero de verdad. Esta fuerza los mismos estados en todas las marcas sin tardar un minuto.
test("text stays readable in every state, brand and theme", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Forzar estados necesita el protocolo de Chromium.");
  await open(page, body);
  const cdp = await page.context().newCDPSession(page);
  for (const domain of ["DOM", "CSS"]) await cdp.send(domain + ".enable");
  const { root } = await cdp.send("DOM.getDocument");
  const { nodeIds } = await cdp.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: ACTIONS });
  expect(nodeIds.length).toBeGreaterThan(15);
  const low = [];
  for (const [state, forced] of Object.entries({ reposo: [], cursor: ["hover"], foco: ["focus", "focus-visible"], pulsado: ["hover", "active"] })) {
    for (const nodeId of nodeIds) await cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: forced });
    for (const brand of Object.keys(tokens.brands))
      for (const theme of themes) {
        await paint(page, brand, theme);
        const found = await page.evaluate(() =>
          [...document.querySelectorAll("section *")]
            .filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && el.checkVisibility())
            .map((el) => [el.textContent.trim().slice(0, 30), window.legible(el)])
            .filter(([, value]) => value < 4.5),
        );
        for (const item of found) low.push([state, brand, theme, ...item]);
      }
  }
  expect(low).toEqual([]);
});

test("controls, focus and errors keep 3:1 in every brand and theme", async ({ page }) => {
  await open(page, examples);
  const low = [];
  for (const brand of Object.keys(tokens.brands))
    for (const theme of themes) {
      await paint(page, brand, theme);
      const bad = await page.evaluate(() => {
        const out = [];
        const check = (name, a, b) => window.contrast(a, b) < 3 && out.push(name);
        for (const el of document.querySelectorAll("[role=switch], .k-input")) {
          check(el.className + " borde", getComputedStyle(el).borderTopColor, window.backdrop(el.parentElement));
          if (el.type === "checkbox")
            for (const on of [true, false]) {
              el.checked = on;
              check("perilla " + on, getComputedStyle(el, "::before").backgroundColor, getComputedStyle(el).backgroundColor);
            }
        }
        const root = getComputedStyle(document.documentElement);
        for (const back of ["bg", "canvas", "surface", "raised"])
          check("foco sobre " + back, root.getPropertyValue("--kron-brand-focus"), root.getPropertyValue("--kron-" + back));
        return out;
      });
      for (const item of bad) low.push([brand, theme, item]);
    }
  expect(low).toEqual([]);
});

test("busy, switch and status do not rely on color or motion alone", async ({ page, browserName }) => {
  for (const forcedColors of browserName === "chromium" ? ["none", "active"] : ["none"]) {
    await page.emulateMedia({ reducedMotion: "reduce", forcedColors });
    await open(page, '<div style="padding:9px"><button class="k-button">Guardar</button> <input type="checkbox" class="k-check" aria-label="x" checked></div>');
    const differs = async (selector, attribute, value) => {
      const el = page.locator(selector);
      const before = await el.screenshot();
      await el.evaluate((n, [a, v]) => n.setAttribute(a, v), [attribute, value]);
      expect(before.equals(await el.screenshot()), `${attribute} ${forcedColors}`).toBe(false);
    };
    await differs("button", "aria-busy", "true");
    await differs("input", "role", "switch");
    const on = await page.locator("input").screenshot();
    await page.locator("input").uncheck();
    expect(on.equals(await page.locator("input").screenshot())).toBe(false);
  }
  await page.emulateMedia({ forcedColors: "none" });
  await open(page, ["", "success", "warning", "error", "info"].map((s) => `<span class="k-badge" data-status="${s}">x</span>`).join(""));
  const backs = await page.locator("span").evaluateAll((all) => all.map((n) => getComputedStyle(n).backgroundColor));
  expect(new Set(backs).size).toBe(5);
});

test("a wide table keeps its words and never widens the page", async ({ page }) => {
  const heads = ["Documento", "Responsable", "Departamento", "Estado", "Actualizado", "Acciones"];
  const row = ["Manual de procedimientos", "Antonia Fuentes", "Administración", "Pendiente", "12/12/2026", '<button class="k-button">Editar <span class="k-sr-only">Manual de procedimientos</span></button>'];
  const table = `<table class="k-table"><caption>Documentos</caption><thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${`<tr>${row.map((c) => `<td>${c}</td>`).join("")}</tr>`.repeat(3)}</tbody></table>`;
  const broken = () =>
    page.evaluate(() => {
      let n = 0;
      for (const cell of document.querySelectorAll("th, td"))
        for (const m of cell.firstChild.data?.matchAll(/\S+/g) ?? []) {
          const range = document.createRange();
          range.setStart(cell.firstChild, m.index);
          range.setEnd(cell.firstChild, m.index + m[0].length);
          if (new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1) n++;
        }
      return n;
    });
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const scroll = `<div class="k-scroll" tabindex="0" role="region" aria-label="Documentos">${table}</div>`;
  await open(page, `<main class="k-container">${scroll}<section class="k-card k-stack">${scroll}</section><div class="k-row">${scroll}</div></main>`);
  const outside = () =>
    page.locator(".k-scroll").evaluateAll((all) =>
      all.filter((el) => el.getBoundingClientRect().right > el.parentElement.getBoundingClientRect().right + 1).length,
    );
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 700 });
    expect([width, await broken(), await overflow(), await outside()]).toEqual([width, 0, 0, 0]);
  }
  // Sin contenedor las palabras pueden partirse, pero la página nunca se ensancha. La fuente ancha imita la de otros sistemas.
  await open(page, `<main class="k-container" style="font-family:monospace">${table.replaceAll("k-sr-only", "")}</main>`);
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 700 });
    expect(await overflow(), `sin contenedor a ${width}`).toBeLessThanOrEqual(0);
  }
});

test("an error does not stretch the other fields in the row", async ({ page }) => {
  const field = (extra = "") => `<label class="k-field">Nombre<input class="k-input">${extra}</label>`;
  await open(page, `<div class="k-grid">${field()}${field('<span class="k-error">Falta el nombre</span>')}</div>`);
  const heights = await page.locator("input").evaluateAll((all) => all.map((n) => n.getBoundingClientRect().height));
  expect(heights).toEqual([44, 44]);
});

test("data-theme=system follows the device and the rest do not", async ({ page }) => {
  await open(page, "<p>x</p>");
  const background = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  const set = (theme) => page.evaluate((t) => (t ? (document.documentElement.dataset.theme = t) : delete document.documentElement.dataset.theme), theme);
  const [white, black] = ["rgb(255, 255, 255)", "rgb(13, 13, 13)"];
  for (const [colorScheme, expected] of [["light", [white, white, black, white]], ["dark", [white, white, black, black]]]) {
    await page.emulateMedia({ colorScheme });
    const seen = [];
    for (const theme of [null, "light", "dark", "system"]) {
      await set(theme);
      seen.push(await background());
    }
    expect(seen, colorScheme).toEqual(expected);
  }
  const values = () => page.evaluate(() => {
    const style = getComputedStyle(document.documentElement);
    return ["bg", "text", "button-bg", "error-subtle", "brand-foreground", "brand-selected"].map((k) => style.getPropertyValue("--kron-" + k));
  });
  await paint(page, "kronlearn", "dark");
  const dark = await values();
  await paint(page, "kronlearn", "system");
  expect(await values()).toEqual(dark);
});

test("the examples pass axe in both themes", async ({ page }) => {
  await open(page, `<main><h1>Ejemplos</h1>${examples.replaceAll("<main", "<div").replaceAll("</main>", "</div>").replace("<dialog", "<dialog open")}</main>`);
  await page.addScriptTag({ path: axe });
  for (const theme of themes) {
    await paint(page, "kronflow", theme);
    const found = await page.evaluate(async () =>
      (await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } })).violations.map((v) => [v.id, v.nodes.map((n) => n.target.join(" "))]),
    );
    expect(found, theme).toEqual([]);
  }
});

test("interactions reach content rendered later by React", async ({ page }) => {
  await open(page, '<div id="app"></div>');
  await page.addScriptTag({ path: "dist/interactions.js" });
  const app = `
    import React, { useState } from "react";
    import { createRoot } from "react-dom/client";
    const e = React.createElement;
    function App() {
      const [shown, show] = useState(false);
      const [extra, more] = useState(false);
      return e("div", null,
        e("button", { id: "alternar", onClick: () => show(!shown) }, "Alternar"),
        e("button", { id: "agregar", onClick: () => more(true) }, "Agregar"),
        shown && e("div", { "data-k-tabs": "" },
          e("nav", { "aria-label": "Recursos" }, e("a", { href: "#a" }, "A"), e("a", { href: "#b" }, "B"), extra && e("a", { href: "#c" }, "C")),
          e("section", { id: "a" }, "Panel A"), e("section", { id: "b" }, "Panel B"), extra && e("section", { id: "c" }, "Panel C")),
        shown && e("span", { "data-k-tip": "" }, e("button", { id: "ayuda" }, "?"), e("span", { role: "tooltip" }, "Ayuda")),
        shown && e("div", { "data-k-commands": "" }, e("input", { "aria-label": "Buscar" }), e("a", { href: "#x" }, "Ver tokens"), e("a", { href: "#y" }, "Instalar"), e("output")));
    }
    createRoot(document.getElementById("app")).render(e(App));`;
  const { outputFiles } = buildSync({ stdin: { contents: app, resolveDir: process.cwd() }, bundle: true, write: false, define: { "process.env.NODE_ENV": '"production"' } });
  await page.addScriptTag({ content: outputFiles[0].text });
  const tabs = page.getByRole("tab");
  for (let round = 0; round < 2; round++) {
    await page.locator("#alternar").click();
    await expect(tabs).toHaveCount(2);
    await expect(page.getByRole("tabpanel")).toHaveText(["Panel A"]);
    await tabs.first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tabpanel")).toHaveText(["Panel B"]);
    if (round === 0) {
      await page.locator("#alternar").click();
      await expect(tabs).toHaveCount(0);
    }
  }
  await page.locator("#agregar").click();
  await expect(tabs).toHaveCount(3);
  await expect(page.getByRole("tabpanel")).toHaveText(["Panel B"]);
  await tabs.nth(1).press("End");
  await expect(page.getByRole("tabpanel")).toHaveText(["Panel C"]);
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await page.locator("#ayuda").focus();
  await expect(page.getByRole("tooltip")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await page.locator("[data-k-commands] input").fill("tok");
  await expect(page.locator("[data-k-commands] a:visible")).toHaveCount(1);
});
