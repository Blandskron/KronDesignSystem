import { mkdirSync, cpSync } from "node:fs";
mkdirSync("site/examples", { recursive: true });
for (const item of [
  "index.html",
  "home.css",
  "home.js",
  "dist",
  "showcase",
  "templates",
  "examples/index.html",
  "examples/preferences.js",
  "LICENSE",
  "THIRD_PARTY_NOTICES.md",
])
  cpSync(item, "site/" + item, { recursive: true });
// Los agentes buscan este archivo en la raíz del sitio.
cpSync("dist/llms.txt", "site/llms.txt");
