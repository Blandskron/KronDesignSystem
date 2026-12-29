// Evaluador oculto: mide la página que entregó el agente en un navegador real.
// No sabe qué condición la produjo ni comprueba si usa KDS; solo mira el resultado.
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const axePath = require.resolve("axe-core/axe.min.js");
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

export const check = (name, pass, detail = "") => ({
  name,
  pass: Boolean(pass),
  detail: String(detail).slice(0, 240),
});

// Funciones que corren dentro de la página.
const inPage = {
  // Contraste del texto de un elemento contra su fondo opaco más cercano.
  contrast(el) {
    const parse = (s) => {
      const c = document.createElement("canvas").getContext("2d");
      c.fillStyle = "#000";
      c.fillStyle = s;
      c.clearRect(0, 0, 1, 1);
      c.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = c.getImageData(0, 0, 1, 1).data;
      return [r, g, b, a / 255];
    };
    const over = (top, under) =>
      [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3]));
    const layers = [];
    for (let n = el; n; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.backgroundImage !== "none") return null;
      const bg = parse(s.backgroundColor);
      if (bg[3] > 0) layers.push(bg);
      if (bg[3] === 1) break;
    }
    let bg = [255, 255, 255];
    if (!layers.length && matchMedia("(prefers-color-scheme: dark)").matches) {
      if (getComputedStyle(document.documentElement).colorScheme.includes("dark"))
        bg = [18, 18, 18];
    }
    for (const l of layers.reverse()) bg = over(l, bg);
    const style = getComputedStyle(el);
    const fg = over(parse(style.color), bg);
    const lum = (c) =>
      c
        .map((v) => v / 255)
        .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
        .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
    const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
    const size = parseFloat(style.fontSize);
    const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
    return { ratio: (a + 0.05) / (b + 0.05), need: large ? 3 : 4.5 };
  },
  // Palabras visibles repartidas en más de una línea sin guion.
  brokenWords() {
    const out = [];
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let t = walk.nextNode(); t; t = walk.nextNode()) {
      const p = t.parentElement;
      if (!p || p.closest("script,style,noscript,code,pre,[hidden],option")) continue;
      if (!p.checkVisibility({ visibilityProperty: true })) continue;
      if (getComputedStyle(p).hyphens === "auto") continue;
      for (const m of t.data.matchAll(/[\p{L}\p{N}]{4,}/gu)) {
        const r = document.createRange();
        r.setStart(t, m.index);
        r.setEnd(t, m.index + m[0].length);
        const tops = new Set([...r.getClientRects()].map((x) => Math.round(x.top)));
        if (tops.size > 1) out.push(m[0]);
      }
    }
    return out;
  },
  async brightness(png) {
    const img = new Image();
    img.src = `data:image/png;base64,${png}`;
    await img.decode();
    const [w, h] = [64, 48];
    const c = Object.assign(document.createElement("canvas"), { width: w, height: h }).getContext("2d");
    c.drawImage(img, 0, 0, w, h);
    const { data } = c.getImageData(0, 0, w, h);
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) sum += data[i] + data[i + 1] + data[i + 2];
    return sum / (w * h * 765);
  },
  // Valores visuales que la página usa de verdad, para comparar pantallas entre sí.
  style() {
    const seen = { color: new Set(), font: new Set(), size: new Set(), radius: new Set(), gap: new Set(), control: new Set() };
    for (const el of document.body.querySelectorAll("*")) {
      if (!el.checkVisibility()) continue;
      const s = getComputedStyle(el);
      if ([...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) {
        seen.color.add(s.color);
        seen.font.add(s.fontFamily);
        seen.size.add(s.fontSize);
      }
      if (!/^rgba\(0, 0, 0, 0\)$|transparent/.test(s.backgroundColor)) seen.color.add(s.backgroundColor);
      if (s.borderTopLeftRadius !== "0px") seen.radius.add(s.borderTopLeftRadius);
      for (const v of [s.paddingTop, s.paddingLeft, s.marginBottom, s.rowGap])
        if (v !== "0px" && v !== "normal" && v !== "auto") seen.gap.add(v);
      if (/^(BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && !/checkbox|radio/.test(el.type))
        seen.control.add(`${Math.round(el.getBoundingClientRect().height)}px`);
    }
    return Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, [...v].sort()]));
  },
};

// Lleva transiciones y animaciones a su estado final y oculta la selección que Tab deja en un campo con texto.
const settle = (page) =>
  page.addStyleTag({
    content:
      "*,*::before,*::after{transition-duration:0s!important;transition-delay:0s!important;animation-duration:0s!important;animation-delay:0s!important}*::selection{background:transparent!important;color:inherit!important}",
  });

async function interactiveContrast(page) {
  const bad = [];
  const items = page.locator(
    "a[href],button:not([disabled]):not([aria-disabled=true]),[role=button],[role=tab],summary",
  );
  const total = Math.min(await items.count(), 14);
  for (let i = 0; i < total; i++) {
    const el = items.nth(i);
    if (!(await el.isVisible())) continue;
    const label = ((await el.innerText().catch(() => "")) || "").trim().slice(0, 24);
    if (!label) continue;
    for (const state of ["hover", "focus"]) {
      if (state === "hover") await el.hover({ timeout: 800, force: true }).catch(() => {});
      else {
        await page.mouse.move(0, 0);
        await el.focus({ timeout: 800 }).catch(() => {});
      }
      const r = await el.evaluate(inPage.contrast).catch(() => null);
      if (r && r.ratio < r.need - 0.01) bad.push(`${label} ${state} ${r.ratio.toFixed(2)}`);
    }
  }
  await page.mouse.move(0, 0);
  return bad;
}

// Recorre la página con Tab y compara lo que se ve con y sin el foco, sea cual sea la técnica usada para mostrarlo.
async function focusVisible(page) {
  const missing = [];
  let stops = 0;
  for (; stops < 9; stops++) {
    await page.keyboard.press("Tab");
    const name = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      return el.getAttribute("aria-label") || el.id || el.textContent.trim().slice(0, 24) || el.tagName;
    });
    if (name === null) break;
    const focused = await page.screenshot();
    const el = await page.evaluateHandle(() => {
      const n = document.activeElement;
      n.blur();
      return n;
    });
    if (focused.equals(await page.screenshot())) missing.push(name);
    await el.evaluate((n) => n.focus());
  }
  return stops ? [!missing.length, missing.join(", ")] : [false, "nada recibe el foco"];
}

const axe = async (page) => {
  await page.addScriptTag({ path: axePath });
  const found = await page.evaluate(
    async (values) =>
      (await window.axe.run(document, { runOnly: { type: "tag", values } })).violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.length,
      })),
    TAGS,
  );
  return {
    nodes: found.reduce((s, v) => s + v.nodes, 0),
    result: [!found.length, found.map((v) => `${v.id}×${v.nodes}`).join(", ")],
  };
};

// Abre la página en un contexto limpio y registra errores y peticiones externas.
export async function open(
  browser,
  dir,
  { width = 1280, height = 900, scheme = "light", mobile = false } = {},
) {
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme: scheme,
    reducedMotion: "reduce",
    locale: "es-CL",
    ...(mobile && { isMobile: true, hasTouch: true }),
  });
  const page = await context.newPage();
  const issues = [];
  page.on("pageerror", (e) => issues.push(`error: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && issues.push(`consola: ${m.text()}`));
  await page.route(/^https?:/, (r) => {
    issues.push(`red: ${r.request().url()}`);
    return r.abort();
  });
  page.setDefaultTimeout(2500);
  await page.goto(pathToFileURL(path.join(dir, "index.html")).href);
  await page.evaluate(() => document.fonts.ready);
  return { page, issues, close: () => context.close() };
}

export async function grade(browser, item, dir, shots) {
  if (!existsSync(path.join(dir, "index.html")))
    return { checks: [check("existe index.html", false)], axe: null, style: null };
  const checks = [];
  const safe = async (name, fn) => {
    try {
      const [pass, detail] = [await fn()].flat();
      checks.push(check(name, pass, detail));
    } catch (e) {
      checks.push(check(name, false, String(e.message).split("\n")[0]));
    }
  };
  const nodes = { light: 0, dark: 0 };
  const audit = async (page, scheme) => {
    const { nodes: n, result } = await axe(page);
    nodes[scheme] += n;
    return result;
  };
  let style = null;
  for (const scheme of ["light", "dark"]) {
    const label = scheme === "light" ? "claro" : "oscuro";
    const view = await open(browser, dir, { scheme });
    await settle(view.page);
    const png = await view.page.screenshot(shots ? { path: `${shots}-${scheme}.png` } : {});
    await safe(`axe sin infracciones (${label})`, () => audit(view.page, scheme));
    await safe(`sigue el tema del sistema (${label})`, async () => {
      const light = await view.page.evaluate(inPage.brightness, png.toString("base64"));
      return [scheme === "light" ? light > 0.6 : light < 0.4, light.toFixed(2)];
    });
    if (scheme === "light") {
      style = await view.page.evaluate(inPage.style);
      await safe("foco visible con teclado", () => focusVisible(view.page));
    }
    await safe(`contraste al interactuar (${label})`, async () => {
      const bad = await interactiveContrast(view.page);
      return [!bad.length, bad.join("; ")];
    });
    await view.close();
    // El estado difícil de la tarea: errores visibles, diálogo abierto o elemento atenuado.
    const hard = await open(browser, dir, { scheme });
    await settle(hard.page);
    await safe(`axe en el estado difícil (${label})`, async () => {
      await item.state(hard.page);
      if (shots) await hard.page.screenshot({ path: `${shots}-${scheme}-estado.png` });
      return audit(hard.page, scheme);
    });
    await hard.close();
  }
  const mobile = await open(browser, dir, { width: 360, height: 740, mobile: true });
  await safe("sin desborde horizontal a 360 px", async () => {
    const w = await mobile.page.evaluate(() => document.documentElement.scrollWidth);
    return [w <= 360, w];
  });
  await safe("sin palabras partidas a 360 px", async () => {
    const words = await mobile.page.evaluate(inPage.brokenWords);
    return [!words.length, `${words.length}: ${words.slice(0, 5).join(", ")}`];
  });
  if (shots) await mobile.page.screenshot({ path: `${shots}-movil.png` });
  await safe("sin errores ni red externa", () => [!mobile.issues.length, mobile.issues.join("; ")]);
  await mobile.close();
  // Comprobaciones propias de la tarea, cada una en una página nueva.
  for (const [name, fn] of Object.entries(item.checks)) {
    const view = await open(browser, dir);
    await safe(name, () => fn(view.page, dir));
    await view.close();
  }
  return { checks, axe: nodes, style };
}
