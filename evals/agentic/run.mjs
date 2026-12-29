// Da a un agente la misma tarea en condiciones que solo difieren en lo que KDS le ofrece, y evalúa la página que entrega.
//   node evals/agentic/run.mjs --model claude-haiku-5-5 --runs 10 --budget 3 --out evals/results/<fecha>
// Con --runs 0 solo reevalúa lo guardado. Consume la cuenta con la que `claude` tenga sesión iniciada: lee evals/README.md.
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";
import { CASES } from "./cases.mjs";
import { grade } from "./grade.mjs";
import { summarize } from "./report.mjs";
import { put, temp } from "./selftest.mjs";

const args = process.argv.slice(2);
const opt = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const HERE = import.meta.dirname;
const ROOT = path.join(HERE, "../..");
const SPEC = opt("--package", "@blandskron/design-system@0.1.0-alpha.1");
const GUIDES = opt("--guides", "980c122"); // Versión del repositorio de la que salen los skills y documentos actuales.
const PKG = "node_modules/@blandskron/design-system";
const SEARCH = ".agents/skills/ui-ux-pro-max/scripts/search.py";
const model = opt("--model", "claude-haiku-5-5");
const runs = Number(opt("--runs", 1));
const budget = Number(opt("--budget", 1));
const maxRun = Number(opt("--max-run-usd", 0.5));
const maxUsage = Number(opt("--max-usage", 0.85));
const out = opt("--out");
const cases = CASES.filter((c) => !opt("--cases") || opt("--cases").split(",").includes(c.id));

const exec = (command, argv, { cwd, input = "", timeout = 60000, env = process.env } = {}) =>
  new Promise((resolve) => {
    const child = spawn(command, argv, { cwd, env, windowsHide: true });
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      if (process.platform === "win32") spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], { windowsHide: true });
      else child.kill();
    }, timeout);
    child.stdout.on("data", (c) => (stdout += c));
    child.stderr.on("data", (c) => (stderr += c));
    child.on("error", (e) => (clearTimeout(timer), resolve({ status: -1, stdout, stderr: String(e), timedOut })));
    child.on("close", (status) => (clearTimeout(timer), resolve({ status, stdout, stderr, timedOut })));
    child.stdin.on("error", () => {});
    child.stdin.end(input);
  });

// El paquete tal como se publica en npm y la guía tal como está en el repositorio, no las copias de trabajo.
const store = temp("kds-pkg-");
const npm = ["npm", "pack", SPEC, "--silent"]; // Node no puede lanzar npm.cmd directamente en Windows.
const packed = await exec(...(process.platform === "win32" ? ["cmd", ["/c", ...npm]] : [npm[0], npm.slice(1)]), { cwd: store });
const tgz = readdirSync(store).find((f) => f.endsWith(".tgz"));
if (!tgz) throw new Error(`No se pudo descargar ${SPEC}: ${packed.stderr.slice(0, 200)}`);
await exec("tar", ["-xzf", tgz], { cwd: store });
const published = path.join(store, "package");
const guides = path.join(store, "guides");
mkdirSync(guides);
await exec("git", ["-C", ROOT, "archive", "-o", path.join(store, "guides.tar"), GUIDES, "AGENTS.md", "docs", ".agents"]);
await exec("tar", ["-xf", "../guides.tar"], { cwd: guides });
if (!existsSync(path.join(guides, SEARCH))) throw new Error(`No se pudo leer la guía de ${GUIDES}`);
// La versión de trabajo, empaquetada igual que para npm. Necesita npm run build.
const fresh = path.join(store, "fresh");
mkdirSync(fresh);
const pack = ["npm", "pack", path.resolve(ROOT), "--ignore-scripts", "--silent"];
await exec(...(process.platform === "win32" ? ["cmd", ["/c", ...pack]] : [pack[0], pack.slice(1)]), { cwd: fresh });
await exec("tar", ["-xzf", readdirSync(fresh).find((f) => f.endsWith(".tgz"))], { cwd: fresh });
const next = path.join(fresh, "package");
const nextText = ["dist/kron.css", "dist/interactions.js", "README.md", "docs/COMPONENT_CATALOG.md", "skills/kron-design-system/SKILL.md"].map((f) => readFileSync(path.join(next, f), "utf8").replaceAll("\r\n", "\n")).join("");
const proposal = (name) => readFileSync(path.join(HERE, "propuesta", name), "utf8").replaceAll("\r\n", "\n");
const shortSkill = proposal("SKILL.md").split("## Antes de terminar")[0].trimEnd() + "\n";

const MENTION = " Usa el sistema de diseño KronDesignSystem, ya instalado en node_modules/@blandskron/design-system.";
const install = (dir) => cpSync(published, path.join(dir, PKG), { recursive: true });
const improve = (dir, skill) => {
  install(dir);
  for (const sheet of ["kron.css", "core.css"])
    appendFileSync(path.join(dir, PKG, "dist", sheet), "\n" + proposal("parches.css"));
  put(dir, { ".claude/skills/kron-design-system/SKILL.md": skill });
};
const ARMS = {
  // 1 · Sin sistema de diseño.
  "sin-kds": { extra: "", setup() {} },
  // 2 · Versión actual: lo que recibe hoy un consumidor que instala el paquete.
  "kds-actual": { extra: SPEC, setup: install },
  // 2b · Versión actual en su mejor caso: además, los 12 skills y sus documentos donde este cliente los lee.
  "kds-actual-skills": {
    extra: SPEC + GUIDES,
    setup(dir) {
      install(dir);
      cpSync(guides, dir, { recursive: true });
      cpSync(path.join(guides, ".agents/skills"), path.join(dir, ".claude/skills"), { recursive: true });
    },
  },
  // 3 · Propuesta completa: hoja corregida, un skill de consumidor y un verificador.
  "kds-propuesta": {
    extra: SPEC + ["SKILL.md", "parches.css", "kds.mjs"].map(proposal).join(""),
    setup(dir) {
      improve(dir, proposal("SKILL.md"));
      put(dir, { [`${PKG}/bin/kds.mjs`]: proposal("kds.mjs") });
    },
  },
  // 3b · Propuesta sin verificador, para saber si este se paga.
  // 4 · Lo que se publica: el paquete de trabajo y su guía, instalada con su propio comando.
  "kds-nueva": {
    extra: nextText,
    setup(dir) {
      cpSync(next, path.join(dir, PKG), { recursive: true });
      const done = spawnSync(process.execPath, [path.join(PKG, "bin/kds.mjs"), "skill", "--client", "claude"], { cwd: dir, encoding: "utf8" });
      if (done.status) throw new Error(done.stderr);
    },
  },
  "kds-propuesta-sin-check": { extra: SPEC + shortSkill + proposal("parches.css"), setup: (dir) => improve(dir, shortSkill) },
};
// Mismos permisos para todas las condiciones. Incluyen los comandos que KDS ofrece, aunque el proyecto no los tenga.
const TOOLS = `Read,Glob,Grep,Edit,Write,Skill,Bash(node --check *),Bash(node *kds.mjs*),Bash(python ${SEARCH} *)`;
const promptOf = (c, arm) => c.prompt + (arm === "sin-kds" ? "" : MENTION);
const only = opt("--arms")?.split(",") ?? Object.keys(ARMS);
const unknownArm = only.find((a) => !(a in ARMS));
if (unknownArm) throw new Error(`No existe la condición ${unknownArm}`);
const hash = (...parts) => createHash("sha256").update(JSON.stringify(parts)).digest("hex").slice(0, 12);
// Lo que recibió el agente. Si cambia, hay que volver a ejecutar.
const setupOf = (c, arm) => hash(promptOf(c, arm), c.files, ARMS[arm].extra, TOOLS);
// Cómo se evalúa. Si cambia, basta con volver a evaluar la entrega guardada.
const graderOf = (c) => hash(...["grade.mjs", "cases.mjs"].map((f) => readFileSync(path.join(HERE, f), "utf8").replaceAll("\r\n", "\n")), c.id);

// El cliente arranca como en una terminal nueva: una sesión previa de Claude Code le deja variables que lo alteran.
const KEEP = ["CLAUDE_CONFIG_DIR", "CLAUDE_CODE_GIT_BASH_PATH", "CLAUDE_CODE_OAUTH_TOKEN"];
const env = {
  ...Object.fromEntries(Object.entries(process.env).filter(([k]) => KEEP.includes(k) || !k.startsWith("CLAUDE"))),
  CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
  CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1",
  KDS_TOOLCHAIN: path.join(ROOT, "package.json"),
};

// Lo que escribió el agente, sin contar el paquete ni el contenido inicial.
function authored(dir, c, arm) {
  const files = readdirSync(dir).filter((f) => /\.(html|css|js)$/.test(f) && !(f in c.files && f !== "index.html"));
  const text = Object.fromEntries(files.map((f) => [f, readFileSync(path.join(dir, f), "utf8")]));
  const all = Object.values(text).join("\n");
  const css = files.map((f) => (f.endsWith(".css") ? text[f] : [...text[f].matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n"))).join("\n");
  const kron = readFileSync(path.join(arm === "kds-nueva" ? next : published, "dist/kron.css"), "utf8") + (arm.startsWith("kds-propuesta") ? proposal("parches.css") : "");
  const used = [...new Set([...all.matchAll(/class(?:Name)?\s*=\s*["'`]([^"'`]+)/g)].flatMap((m) => m[1].split(/\s+/)))].filter((k) => /^k-[a-z]/.test(k));
  const vars = [...new Set([...all.matchAll(/var\((--kron-[\w-]+)/g)].map((m) => m[1]))];
  return {
    bytes: all.length,
    cssBytes: css.trim().length,
    rawColors: (css.match(/#[0-9a-f]{3,8}\b|(?:rgb|hsl|oklch)a?\(/gi) ?? []).length,
    kdsClasses: used.length,
    // Clases y tokens con nombre de KDS que ni KDS ni la propia página definen.
    unknown: [...used.filter((k) => !(kron + css).includes("." + k)), ...vars.filter((v) => !(kron + all).includes(v + ":"))],
  };
}

// Entregas y transcripciones quedan fuera de git, para reevaluar, revisar un caso dudoso o puntuar a ciegas.
const work = path.join(HERE, "../.work", model);
const nameOf = (r) => `${r.case ?? r.c.id}.${r.arm}.${r.n}`;
async function evaluate(browser, c, arm, dir, name) {
  const { checks, axe, style } = await grade(browser, c, dir, path.join(work, name));
  return {
    grader: graderOf(c),
    pass: checks.every((k) => k.pass),
    score: +(checks.filter((k) => k.pass).length / checks.length).toFixed(3),
    checks,
    axe,
    style,
    authored: existsSync(path.join(dir, "index.html")) ? authored(dir, c, arm) : null,
  };
}

const textOf = (content) => (typeof content === "string" ? content : (content ?? []).map((x) => x.text ?? "").join("\n"));

async function sample(browser, c, arm, n) {
  const dir = temp(`kds-${c.id}-`);
  try {
    put(dir, { "package.json": JSON.stringify({ name: "demo", private: true }) + "\n", ...c.files });
    ARMS[arm].setup(dir);
    const flags = ["-p", "--model", model, "--output-format", "stream-json", "--verbose", "--setting-sources", "project", "--strict-mcp-config", "--no-session-persistence", "--permission-mode", "acceptEdits", "--allowedTools", TOOLS, "--max-budget-usd", String(maxRun)];
    const run = await exec("claude", flags, { cwd: dir, input: promptOf(c, arm), timeout: 420000, env });
    const events = run.stdout.split("\n").flatMap((l) => {
      try {
        return [JSON.parse(l)];
      } catch {
        return [];
      }
    });
    const start = events.find((e) => e.subtype === "init") ?? {};
    const end = events.findLast((e) => e.type === "result");
    const limit = events.findLast((e) => e.type === "rate_limit_event")?.rate_limit_info;
    const base = { case: c.id, arm, n, setup: setupOf(c, arm), model: start.model ?? model, client: start.claude_code_version ?? null, costUsd: end?.total_cost_usd ?? (run.timedOut ? maxRun : 0), usage: limit?.utilization ?? null, limitType: limit?.rateLimitType ?? null };
    // Una falla del servicio no es una falla del agente: se anota y se puede repetir.
    if (limit?.status === "rejected") return { ...base, invalid: "límite de uso" };
    if (!run.timedOut && (!end || (end.is_error && end.subtype === "success") || end.subtype === "error_during_execution"))
      return { ...base, invalid: String(end?.result || run.stderr || "sin resultado").slice(0, 200) };
    const blocks = (type) => events.filter((e) => e.type === type).flatMap((e) => (Array.isArray(e.message?.content) ? e.message.content : []));
    const uses = blocks("assistant").filter((x) => x.type === "tool_use");
    const answers = Object.fromEntries(blocks("user").filter((x) => x.type === "tool_result").map((x) => [x.tool_use_id, textOf(x.content)]));
    const name = nameOf({ c, arm, n });
    mkdirSync(work, { recursive: true });
    writeFileSync(path.join(work, `${name}.jsonl`), run.stdout);
    const result = await evaluate(browser, c, arm, dir, name);
    rmSync(path.join(work, name), { recursive: true, force: true }); // Restos de una ronda anterior con el mismo nombre.
    cpSync(dir, path.join(work, name), { recursive: true, filter: (s) => !/node_modules|[\\/]\.(agents|claude)|[\\/]docs/.test(s.slice(dir.length)) });
    const u = end?.usage ?? {};
    return {
      ...base,
      ...result,
      turns: end?.num_turns ?? null,
      seconds: Math.round((end?.duration_ms ?? 420000) / 1000),
      tokens: { input: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0), output: u.output_tokens ?? 0 },
      skills: [...new Set(uses.filter((t) => t.name === "Skill").map((t) => t.input.skill ?? t.input.command))],
      kdsReads: uses.filter((t) => ["Read", "Grep", "Glob"].includes(t.name) && /design-system/.test(JSON.stringify(t.input))).length,
      docReads: uses.filter((t) => t.name === "Read" && /[\\/]docs[\\/]|AGENTS\.md/.test(t.input.file_path ?? "")).length,
      // Problemas que informó el verificador en cada pasada: [7, 2, 0] es una autocorrección completa y -1, que no llegó a ejecutarse.
      verifier: uses.filter((t) => t.name === "Bash" && /kds\.mjs/.test(t.input.command ?? "")).map((t) => (/Sin problemas/.test(answers[t.id]) ? 0 : Number(answers[t.id]?.match(/(\d+) problemas/)?.[1] ?? -1))),
      denied: (end?.permission_denials ?? []).map((d) => `${d.tool_name}: ${d.tool_input?.command ?? d.tool_input?.file_path ?? ""}`.slice(0, 120)),
      stop: run.timedOut ? "tiempo agotado" : end?.subtype,
    };
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 });
  }
}

const file = out && path.join(out, `agentic-${model}.jsonl`);
if (out) mkdirSync(out, { recursive: true });
const log = file && existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
const valid = (r) => !r.invalid && r.arm in ARMS && CASES.some((c) => c.id === r.case && r.setup === setupOf(c, r.arm));
const plan = [];
// Cada repetición recorre todas las condiciones antes de la siguiente: si se detiene, quedan equilibradas.
for (let n = 1; n <= runs; n++)
  for (const c of cases)
    for (const arm of only) if (!log.some((r) => valid(r) && r.case === c.id && r.arm === arm && r.n === n)) plan.push([c, arm, n]);
let spent = log.reduce((s, r) => s + r.costUsd, 0);
let running = 0;
let halt = null;
console.log(`${plan.length} ejecuciones pendientes con ${model}; US$${spent.toFixed(2)} de un tope de US$${budget}`);
const browser = await chromium.launch();
const stale = log.filter((r) => valid(r) && r.grader !== graderOf(CASES.find((c) => c.id === r.case)));
if (stale.length) {
  console.log(`El evaluador cambió: se reevalúan ${stale.length} entregas guardadas, sin gastar.`);
  const queue = [...stale];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let r = queue.shift(); r; r = queue.shift()) {
        const saved = path.join(work, nameOf(r));
        if (!existsSync(saved)) {
          r.invalid = "sin entrega guardada para reevaluar";
          continue;
        }
        const dir = temp("kds-re-");
        ARMS[r.arm].setup(dir);
        cpSync(saved, dir, { recursive: true });
        Object.assign(r, await evaluate(browser, CASES.find((c) => c.id === r.case), r.arm, dir, nameOf(r)));
        rmSync(dir, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 });
      }
    }),
  );
  writeFileSync(file, log.map((r) => JSON.stringify(r) + "\n").join(""));
}
await Promise.all(
  Array.from({ length: Number(opt("--concurrency", 3)) }, async () => {
    while (plan.length && !halt) {
      // Reserva lo que podrían costar las que ya están en curso.
      const worst = Math.max(0.05, ...log.map((r) => r.costUsd));
      if (spent + (running + 1) * worst > budget) return void (halt = "tope de gasto");
      const [c, arm, n] = plan.shift();
      running++;
      const row = await sample(browser, c, arm, n).finally(() => running--);
      spent += row.costUsd;
      log.push(row);
      if (file) appendFileSync(file, JSON.stringify(row).replace(/(?:[A-Za-z]:|\/[a-z])(?:\\\\|\/)+Users(?:\\\\|\/)+[^\\/"]+/g, "~") + "\n");
      if (/límite|limit|quota|log ?in|authent/i.test(row.invalid ?? "")) halt = row.invalid;
      if (row.usage >= maxUsage) halt = `el plan va en ${Math.round(row.usage * 100)} %`;
      console.log(`${row.invalid ? "!" : row.pass ? "✓" : "✗"} ${c.id.padEnd(11)} ${arm.padEnd(24)} #${n} ${row.invalid ?? `${Math.round(row.score * 100)}%  ${row.turns} turnos  ${row.seconds}s`}  US$${row.costUsd.toFixed(3)}  uso ${row.usage ?? "?"}`);
    }
  }),
);
await browser.close();
rmSync(store, { recursive: true, force: true });
const summary = summarize(log.filter(valid), log.filter((r) => r.invalid).length, spent);
if (out) writeFileSync(path.join(out, `agentic-${model}.json`), JSON.stringify(summary, null, 2) + "\n");
console.table(Object.fromEntries(Object.entries(summary.byArm).map(([k, v]) => [k, { n: v.n, puntaje: v.score, transversal: v.shared, funcional: v.functional, "entre pantallas": v.betweenScreens, "US$": v.costUsd, segundos: v.seconds, "CSS propio": v.cssBytes }])));
if (halt) console.log(`Detenido: ${halt}. Repite la orden para continuar.`);
