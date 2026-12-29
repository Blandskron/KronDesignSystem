#!/usr/bin/env node
// Copia la guía para agentes al proyecto actual. Cada cliente la busca en su propia carpeta.
//   npx @blandskron/design-system skill [--client claude|codex|gemini]
import { cpSync, existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const NAME = "kron-design-system";
const FOLDERS = { claude: ".claude/skills", codex: ".agents/skills", gemini: ".agents/skills" };
const [command, flag, client] = process.argv.slice(2);
const valid = command === "skill" && (!flag || (flag === "--client" && Object.hasOwn(FOLDERS, client)));
if (!valid) {
  console.error("Uso: npx @blandskron/design-system skill [--client claude|codex|gemini]");
  process.exit(2);
}
const source = fileURLToPath(new URL(`../skills/${NAME}`, import.meta.url));
const guide = readFileSync(path.join(source, "SKILL.md"), "utf8");
for (const folder of new Set(client ? [FOLDERS[client]] : Object.values(FOLDERS))) {
  const target = path.join(folder, NAME);
  const file = path.join(target, "SKILL.md");
  const before = existsSync(file) ? readFileSync(file, "utf8") : null;
  if (before !== guide) cpSync(source, target, { recursive: true });
  console.log(`${before === null ? "Creado" : before === guide ? "Al día" : "Actualizado"}: ${file.replaceAll("\\", "/")}`);
}
