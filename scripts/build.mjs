import fs from "node:fs";
import { mix, palette, resolve, ratio } from "./tokens.mjs";
import { documents } from "./contracts.mjs";
const read = (p) => fs.readFileSync(p, "utf8").replaceAll("\r\n", "\n");
const json = (p) => JSON.parse(read(p));
const out = (p, v) => fs.writeFileSync("dist/" + p, v);
for (const dir of ["brands", "themes", "assets"])
  fs.mkdirSync("dist/" + dir, { recursive: true });
const primitives = json("tokens/primitives/base.json"),
  themes = json("tokens/semantic/themes.json"),
  components = json("tokens/components/controls.json"),
  brands = json("tokens/brands/registry.json");
const data = { themes: {}, brands: {} };
const rule = (sel, obj, prefix = "") =>
  sel +
  "{" +
  Object.entries(obj)
    .map(([k, v]) => "--kron-" + prefix + k + ":" + v + ";")
    .join("") +
  "}\n";
// The dark values also serve data-theme="system" when the device prefers dark.
const themed = (dark, tail, obj, prefix) =>
  dark
    ? rule(".kron[data-theme=dark]" + tail, obj, prefix) +
      "@media (prefers-color-scheme:dark){" +
      rule(".kron[data-theme=system]" + tail, obj, prefix).trimEnd() +
      "}\n"
    : rule(".kron" + tail, obj, prefix);
const layer = (css) => "@layer kron {\n" + css + "}\n";
let css = "",
  identities = "";
for (const mode of ["light", "dark"]) {
  const dark = mode === "dark";
  const controls = structuredClone(components);
  if (dark)
    Object.assign(controls.color, {
      "button-bg": "{white}",
      "button-text": "{black}",
    });
  const t = (data.themes[mode] = resolve(primitives, themes[mode], controls));
  for (const bg of ["bg", "surface", "canvas", "raised"])
    for (const k of [
      "text",
      "secondary",
      "tertiary",
      "error",
      "success",
      "warning",
      "info",
      "control",
      "series-a",
      "series-b",
    ])
      if (ratio(t[k], t[bg]) < (k === "control" ? 3 : 4.5))
        throw Error(k + " on " + bg);
  for (const k of ["success", "warning", "error", "info"]) {
    t[k + "-subtle"] = mix(t.bg, t[k], dark ? 0.16 : 0.1);
    if (ratio(t[k], t[k + "-subtle"]) < 4.5) throw Error(k + "-subtle");
  }
  css += themed(dark, "", t);
  out("themes/" + mode + ".css", layer(rule(".kron", t)));
}
for (const [name, base] of brands) {
  const id = name.toLowerCase();
  if (!/^[a-z][a-z0-9-]*$/.test(id) || Object.hasOwn(data.brands, id))
    throw Error(name);
  const entry = (data.brands[id] = { name });
  let block = "";
  for (const [mode, t] of Object.entries(data.themes)) {
    const dark = mode === "dark";
    const colors = (entry[mode] = palette(base, t, dark));
    if (id === "krondesignsystem") css += themed(dark, "", colors, "brand-");
    block += themed(dark, "[data-brand=" + id + "]", colors, "brand-");
  }
  out("brands/" + id + ".css", layer(block));
  identities += block;
}
const tokens = JSON.stringify(data, null, 2);
out("tokens.json", tokens);
out("tokens.js", "export default " + tokens + ";\n");
out(
  "tokens.d.ts",
  "declare const tokens: " + tokens + ";\nexport default tokens;\n",
);
out(
  "tokens.scss",
  Object.keys(data.themes.light)
    .concat(
      Object.keys(data.brands.krondesignsystem.light).map((k) => "brand-" + k),
    )
    .map((k) => "$kron-" + k + ": var(--kron-" + k + ");")
    .join("\n"),
);
let fonts = "";
for (const [id, name] of [
  ["inter", "Inter"],
  ["jetbrains-mono", "JetBrains Mono"],
]) {
  const folder = "node_modules/@fontsource-variable/" + id + "/";
  fs.copyFileSync(
    folder + "files/" + id + "-latin-wght-normal.woff2",
    "dist/assets/" + id + ".woff2",
  );
  out("assets/" + id + ".LICENSE", read(folder + "LICENSE"));
  fonts +=
    '@font-face{font-family:"' +
    name +
    '";src:url("./assets/' +
    id +
    '.woff2") format("woff2");font-display:swap;font-weight:100 800}\n';
}
const icons = json("node_modules/lucide-static/icon-nodes.json");
for (const key of [
  "layers",
  "check",
  "copy",
  "search",
  "arrow-right",
  "sun",
  "moon",
  "box",
  "code",
  "settings",
  "circle-check",
  "layout-grid",
  "plus",
  "x",
]) {
  const shapes = icons[key]
    .map(
      ([tag, attrs]) =>
        "<" +
        tag +
        " " +
        Object.entries(attrs)
          .map(([k, v]) => k + '="' + v + '"')
          .join(" ") +
        "/>",
    )
    .join("");
  out(
    "assets/" + key + ".svg",
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      shapes +
      "</svg>",
  );
}
out("assets/lucide.LICENSE", read("node_modules/lucide-static/LICENSE"));
const foundations = fonts + layer(read("foundations/base.css"));
const pieces = ["atoms", "molecules", "organisms"]
  .map((k) => layer(read("components/" + k + ".css")))
  .join("");
out("tokens.css", layer(css));
out("foundations.css", foundations);
out("components.css", pieces);
const core = layer(css) + foundations + pieces;
out("core.css", core);
out("kron.css", core + layer(identities));
out(
  "brands.js",
  'document.dispatchEvent(new CustomEvent("kron-brands",{detail:' +
    JSON.stringify(brands.map(([n]) => n)) +
    "}))",
);
console.log(brands.length, "brands validated");
out("interactions.js", read("components/interactions.js"));
const docs = documents(Object.keys(data.brands));
out("contracts.json", docs.json);
out("llms.txt", docs.llms);
fs.writeFileSync("docs/COMPONENT_CATALOG.md", docs.catalog);
