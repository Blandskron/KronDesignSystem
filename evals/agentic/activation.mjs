// ¿Se activa cada skill cuando debería? Una petición natural por skill, escrita sin nombrarlo, y dos que no deben activar ninguno.
//   node evals/agentic/activation.mjs --runs 3 --budget 0.5 --out evals/results/<fecha>
// Guarda cada respuesta: si se interrumpe, la misma orden continúa donde quedó.
// Mide el repositorio KDS con sus 12 skills copiados donde Claude Code los lee. Consume la cuenta con sesión iniciada.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ask, discard, exec, skillsRead, skillsUsed } from "./client.mjs";
import { temp } from "./selftest.mjs";

const args = process.argv.slice(2);
const opt = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const ROOT = path.join(import.meta.dirname, "../..");
const model = opt("--model", "claude-haiku-5-5");
const budget = Number(opt("--budget", 0.5));
const maxUsage = Number(opt("--max-usage", 0.85));

const REQUESTS = {
  "kron-design-system": "Crea en preferencias.html una pantalla de preferencias con los componentes de este sistema de diseño.",
  "frontend-integration": "Quiero usar este sistema de diseño en mi aplicación de Vue. ¿Cómo lo agrego sin que afecte al resto de mis estilos?",
  "interaction-design": "Define qué debe pasar en cada estado de un botón que guarda, tarda y puede fallar.",
  "accessibility-wcag": "Revisa si templates/index.html se puede usar con teclado y lector de pantalla, y dime qué falla.",
  "responsive-design": "La tabla del catálogo se ve mal en un celular angosto. Revisa por qué y propón el arreglo.",
  "motion-design": "Agrega una animación de entrada al diálogo del sistema.",
  "ui-ux-pro-max": "¿Qué mejorarías en la jerarquía visual y la usabilidad de templates/index.html?",
  "atomic-design": "Necesito un componente nuevo en la biblioteca: una etiqueta con un botón para quitarla.",
  "design-tokens": "Aumenta la escala de espaciado del sistema de 4 a 5 px.",
  "kron-branding": "Agrega una marca nueva para KronMCP con el color #2F6FED.",
  "visual-quality-assurance": "Cambié el CSS de las tarjetas. Comprueba que el aspecto del catálogo no haya cambiado en lo demás.",
  "design-system-governance": "Quiero eliminar la clase k-toolbar en la próxima versión. ¿Qué debo hacer?",
  "(ninguno) a": "¿Qué versión de Node usa la integración continua de este proyecto?",
  "(ninguno) b": "Resume en dos líneas qué licencia tiene este repositorio.",
};

const guides = temp("kds-act-src-");
await exec("git", ["-C", ROOT, "archive", "-o", path.join(guides, "repo.tar"), opt("--guides", "980c122")]);
mkdirSync(path.join(guides, "repo"));
await exec("tar", ["-xf", "../repo.tar"], { cwd: path.join(guides, "repo") });
const names = Object.keys(REQUESTS).filter((n) => !n.startsWith("("));

const file = opt("--out") && path.join(opt("--out"), `activation-${model}.json`);
const rows = file && existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).rows.filter((r) => !r.invalid) : [];
const plan = Array.from({ length: Number(opt("--runs", 1)) }, (_, i) => Object.entries(REQUESTS).map(([skill, prompt]) => ({ skill, prompt, n: i + 1 }))).flat().filter((j) => !rows.some((r) => r.skill === j.skill && r.n === j.n));
let halt = null;
const tally = () => {
  const ok = rows.filter((r) => !r.invalid);
  return Object.fromEntries(Object.keys(REQUESTS).map((skill) => {
    const own = ok.filter((r) => r.skill === skill);
    const others = [...new Set(own.flatMap((r) => [...r.used, ...r.read]))].filter((s) => s !== skill);
    const by = (key) => own.filter((r) => r[key].includes(skill)).length;
    return [skill, { ejecuciones: own.length, "lo activó": by("used"), "lo leyó como archivo": own.filter((r) => !r.used.includes(skill) && r.read.includes(skill)).length, "abrió otros": others.join(", ") }];
  }));
};
const save = () => {
  if (!file) return;
  mkdirSync(opt("--out"), { recursive: true });
  writeFileSync(file, JSON.stringify({ schema: "kds-activation/1", model: rows[0]?.model, client: rows[0]?.client, guides: opt("--guides", "980c122"), requests: REQUESTS, table: tally(), rows }, null, 2) + "\n");
};
await Promise.all(
  Array.from({ length: Number(opt("--concurrency", 4)) }, async () => {
    for (let job = plan.shift(); job && !halt; job = plan.shift()) {
      if (rows.reduce((s, r) => s + r.costUsd, 0) > budget - 0.1) return void (halt = "tope de gasto");
      const cwd = temp("kds-act-");
      cpSync(path.join(guides, "repo"), cwd, { recursive: true });
      cpSync(path.join(cwd, ".agents/skills"), path.join(cwd, ".claude/skills"), { recursive: true });
      // Basta con ver los primeros pasos: un skill se abre antes de trabajar, no al final.
      const r = await ask({ cwd, prompt: job.prompt, model, tools: "Read,Glob,Grep,Edit,Write,Skill", maxUsd: 0.06, timeout: 180000, extra: ["--max-turns", "6"] });
      await discard(cwd);
      const invalid = /max_turns|max_budget/.test(r.end?.subtype ?? "") ? null : r.invalid;
      const row = { skill: job.skill, n: job.n, model: r.model, client: r.client, invalid, used: skillsUsed(r.uses).filter((s) => names.includes(s)), read: skillsRead(r.uses, names), costUsd: r.costUsd };
      rows.push(row);
      save();
      if (r.usage >= maxUsage) halt = `el plan va en ${Math.round(r.usage * 100)} %`;
      if (/límite|limit reached|quota/i.test(invalid ?? "")) halt = invalid;
      console.log(`${job.skill.padEnd(26)} #${job.n} ${invalid ?? `activó: ${row.used.join(", ") || "—"} · leyó: ${row.read.join(", ") || "—"}`}  US$${r.costUsd.toFixed(3)}`);
    }
  }),
);
await discard(guides);
console.table(tally());
console.log(`US$${rows.reduce((s, r) => s + r.costUsd, 0).toFixed(2)}${halt ? ` · detenido: ${halt}` : ""}`);
