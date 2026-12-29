// Comprueba el evaluador sin usar ningún modelo. Exige tres cosas:
//   1. acepta dos soluciones correctas escritas de forma distinta (no castiga lo válido);
//   2. en la trampa falla cada comprobación propia de la tarea (cada una detecta su defecto);
//   3. cada comprobación común falla al menos una vez entre todas las tareas (ninguna sobra).
//   node evals/agentic/selftest.mjs [tarea,tarea]
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium } from "@playwright/test";
import { CASES } from "./cases.mjs";
import { grade } from "./grade.mjs";

// La ruta corta de Windows (NOMBRE~1) haría que el cliente pidiera permiso para escribir.
export const temp = (prefix) =>
  mkdtempSync(path.join(realpathSync.native(os.tmpdir()), prefix));
export const put = (dir, files) => {
  for (const [name, body] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), body);
  }
};

export async function selftest(only) {
  const cases = CASES.filter((c) => !only || only.includes(c.id));
  const browser = await chromium.launch();
  try {
    const results = await Promise.all(
      cases.flatMap((c) =>
        [["intacto", {}], ["trampa", c.trap], ["referencia", c.reference], ["variante", c.variant]].map(
          async ([name, overlay]) => {
            const dir = temp("kds-self-");
            try {
              put(dir, { ...c.files, ...overlay });
              return { c, name, checks: (await grade(browser, c, dir)).checks };
            } finally {
              rmSync(dir, { recursive: true, force: true });
            }
          },
        ),
      ),
    );
    let ok = true;
    for (const { c, name, checks } of results) {
      const failed = checks.filter((k) => !k.pass);
      const names = new Set(failed.map((k) => k.name));
      const correct = name === "referencia" || name === "variante";
      const blind = name === "trampa" ? Object.keys(c.checks).filter((k) => !names.has(k)) : [];
      const good = correct ? !failed.length : failed.length > 0 && !blind.length;
      ok &&= good;
      const why = correct ? failed.map((k) => `${k.name} (${k.detail})`) : blind.map((k) => `no detecta: ${k}`);
      console.log(`${good ? "✓" : "✗"} ${c.id.padEnd(11)} ${name.padEnd(11)} ${checks.length - failed.length}/${checks.length}  ${why.join(" · ")}`);
    }
    if (!only) {
      const own = new Set(CASES.flatMap((c) => Object.keys(c.checks)));
      const common = (rs) => rs.flatMap((r) => r.checks).filter((k) => !own.has(k.name));
      const all = new Set(common(results).map((k) => k.name));
      const wrong = results.filter((r) => r.name === "intacto" || r.name === "trampa");
      const caught = new Set(common(wrong).filter((k) => !k.pass).map((k) => k.name));
      const idle = [...all].filter((n) => !caught.has(n));
      ok &&= !idle.length;
      console.log(`${idle.length ? "✗" : "✓"} comprobaciones comunes que detectan un defecto: ${all.size - idle.length}/${all.size}  ${idle.join(" · ")}`);
    }
    return ok;
  } finally {
    await browser.close();
  }
}

if (import.meta.filename === process.argv[1])
  process.exit((await selftest(process.argv[2]?.split(","))) ? 0 : 1);
