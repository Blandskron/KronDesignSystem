import { mkdirSync, cpSync, writeFileSync } from "node:fs";
mkdirSync("site/examples", { recursive: true });
for (const item of [
  "dist",
  "showcase",
  "templates",
  "examples/index.html",
  "examples/preferences.js",
  "LICENSE",
  "THIRD_PARTY_NOTICES.md",
])
  cpSync(item, "site/" + item, { recursive: true });
writeFileSync(
  "site/index.html",
  '<!doctype html><html lang="es"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=showcase/"><title>KronDesignSystem</title><a href="showcase/">Catálogo</a></html>',
);
