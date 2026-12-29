// Resume un registro de ejecuciones. Sin modelo ni navegador.
//   node evals/agentic/report.mjs evals/results/<fecha>/agentic-<modelo>.jsonl
import { readFileSync } from "node:fs";
import { CASES } from "./cases.mjs";

const own = Object.fromEntries(CASES.map((c) => [c.id, new Set(Object.keys(c.checks))]));
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const round = (x, d = 3) => +x.toFixed(d);
const share = (r, wanted) =>
  mean(r.checks.filter((k) => own[r.case].has(k.name) === wanted).map((k) => +k.pass));
const total = (r) => mean(r.checks.map((k) => +k.pass));

// Remuestreo por tarea: conserva el equilibrio entre tareas y refleja la variación entre repeticiones.
function interval(a, b, value, rounds = 4000) {
  let seed = 20261229;
  const random = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const groups = (rows) => Object.values(Object.groupBy(rows, (r) => r.case)).map((g) => g.map(value));
  const [ga, gb] = [groups(a), groups(b)];
  const draw = (gs) => mean(gs.map((g) => mean(g.map(() => g[Math.floor(random() * g.length)]))));
  const xs = Array.from({ length: rounds }, () => draw(ga) - draw(gb)).sort((x, y) => x - y);
  return [xs[Math.floor(rounds * 0.025)], xs[Math.floor(rounds * 0.975)]].map((x) => round(x, 4));
}

// Parecido entre dos páginas: proporción de colores, tipografías, tamaños, radios, espacios y alturas de control que comparten.
const alike = (a, b) =>
  mean(
    Object.keys(a).flatMap((k) => {
      const all = new Set([...a[k], ...b[k]]);
      return all.size ? [a[k].filter((v) => b[k].includes(v)).length / all.size] : [];
    }),
  );
function consistency(rows, related) {
  const xs = [];
  const styled = rows.filter((r) => r.style);
  styled.forEach((a, i) => styled.slice(i + 1).forEach((b) => related(a, b) && xs.push(alike(a.style, b.style))));
  return xs.length ? round(mean(xs)) : null;
}

export function summarize(rows, invalid = 0, spent = null) {
  const stats = (xs) => ({
    n: xs.length,
    allPassed: xs.filter((r) => r.pass).length,
    score: round(mean(xs.map(total))),
    shared: round(mean(xs.map((r) => share(r, false)))),
    functional: round(mean(xs.map((r) => share(r, true)))),
    defects: round(mean(xs.map((r) => r.checks.filter((k) => !k.pass).length)), 2),
    axeNodes: round(mean(xs.map((r) => (r.axe?.light ?? 0) + (r.axe?.dark ?? 0))), 2),
    // Pantallas distintas de una misma repetición: ¿parecen del mismo producto?
    betweenScreens: consistency(xs, (a, b) => a.n === b.n && a.case !== b.case),
    // La misma pantalla pedida otra vez: ¿sale igual?
    betweenRuns: consistency(xs, (a, b) => a.n !== b.n && a.case === b.case),
    costUsd: round(mean(xs.map((r) => r.costUsd)), 4),
    seconds: Math.round(mean(xs.map((r) => r.seconds))),
    turns: round(mean(xs.map((r) => r.turns ?? 0)), 1),
    inputTokens: Math.round(mean(xs.map((r) => r.tokens.input))),
    outputTokens: Math.round(mean(xs.map((r) => r.tokens.output))),
    cssBytes: Math.round(mean(xs.map((r) => r.authored?.cssBytes ?? 0))),
    rawColors: round(mean(xs.map((r) => r.authored?.rawColors ?? 0)), 1),
    withUnknownApi: xs.filter((r) => r.authored?.unknown?.length).length,
    skillUsed: xs.filter((r) => r.skills?.length).length,
    verifierUsed: xs.filter((r) => r.verifier?.length).length,
    verifierEndedClean: xs.filter((r) => r.verifier?.at(-1) === 0).length,
  });
  const arms = Object.groupBy(rows, (r) => r.arm);
  const failures = {};
  for (const r of rows)
    for (const k of r.checks)
      if (!k.pass) {
        failures[r.arm] ??= {};
        failures[r.arm][`${r.case} · ${k.name}`] = (failures[r.arm][`${r.case} · ${k.name}`] ?? 0) + 1;
      }
  const measures = { score: total, shared: (r) => share(r, false), functional: (r) => share(r, true), costUsd: (r) => r.costUsd, seconds: (r) => r.seconds, cssBytes: (r) => r.authored?.cssBytes ?? 0 };
  const compare = (a, b) =>
    arms[a] && arms[b]
      ? Object.fromEntries(Object.entries(measures).map(([k, f]) => [k, { diff: round(mean(arms[a].map(f)) - mean(arms[b].map(f)), 4), ci95: interval(arms[a], arms[b], f) }]))
      : null;
  const pairs = [["kds-actual", "sin-kds"], ["kds-actual-skills", "kds-actual"], ["kds-propuesta", "sin-kds"], ["kds-propuesta", "kds-actual"], ["kds-propuesta", "kds-propuesta-sin-check"], ["kds-nueva", "kds-actual"], ["kds-nueva", "sin-kds"]];
  return {
    schema: "kds-agentic/1",
    model: [...new Set(rows.map((r) => r.model))],
    client: [...new Set(rows.map((r) => r.client))],
    runs: rows.length,
    invalid,
    spentUsd: spent === null ? null : round(spent, 2),
    byArm: Object.fromEntries(Object.entries(arms).map(([k, xs]) => [k, stats(xs)])),
    byCase: Object.fromEntries(CASES.map((c) => [c.id, Object.fromEntries(Object.entries(arms).map(([k, xs]) => [k, xs.filter((r) => r.case === c.id).map((r) => r.score)]))])),
    comparisons: Object.fromEntries(pairs.map(([a, b]) => [`${a} − ${b}`, compare(a, b)])),
    failures: Object.fromEntries(Object.entries(failures).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).sort((a, b) => b[1] - a[1]))])),
  };
}

if (import.meta.filename === process.argv[1]) {
  const rows = readFileSync(process.argv[2], "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const ok = rows.filter((r) => !r.invalid);
  console.log(JSON.stringify(summarize(ok, rows.length - ok.length, rows.reduce((s, r) => s + r.costUsd, 0)), null, 2));
}
