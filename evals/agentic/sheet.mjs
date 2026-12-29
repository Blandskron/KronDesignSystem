// Arma una hoja para puntuar a ciegas las capturas guardadas: orden al azar y condición oculta hasta terminar.
//   node evals/agentic/sheet.mjs --model claude-haiku-5-5 --run 1
// Deja evals/.work/<modelo>/revision.html. Se abre con doble clic y no envía nada.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CASES } from "./cases.mjs";

const args = process.argv.slice(2);
const opt = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const dir = path.join(import.meta.dirname, "../.work", opt("--model", "claude-haiku-5-5"));
const VIEWS = { light: "claro", dark: "oscuro", "light-estado": "estado difícil", movil: "360 px" };
const samples = readdirSync(dir)
  .map((f) => f.match(/^(\w+)\.([\w-]+)\.(\d+)-light\.png$/))
  .filter((m) => m && (!opt("--run") || m[3] === opt("--run")))
  .map(([file, id, arm, n]) => ({ base: file.replace("-light.png", ""), id, arm, n }));
if (!samples.length) throw new Error(`No hay capturas en ${dir}`);
for (let i = samples.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [samples[i], samples[j]] = [samples[j], samples[i]];
}
const image = (f) => (existsSync(path.join(dir, f)) ? `data:image/png;base64,${readFileSync(path.join(dir, f)).toString("base64")}` : "");
const cards = CASES.map((c) => {
  const own = samples.filter((s) => s.id === c.id);
  return `<h2>${c.scenario}</h2>${own
    .map((s, i) => `<section data-key="${Buffer.from(JSON.stringify([s.id, s.arm, s.n])).toString("base64")}"><h3>Muestra ${i + 1}</h3><div class="fotos">${Object.entries(VIEWS).map(([v, label]) => `<figure><img src="${image(`${s.base}-${v}.png`)}" alt="${label}" loading="lazy"><figcaption>${label}</figcaption></figure>`).join("")}</div>
<p>${["Jerarquía", "Legibilidad", "Acabado"].map((q) => `<label>${q} <select data-q="${q}"><option value="">–</option>${[1, 2, 3, 4, 5].map((n) => `<option>${n}</option>`).join("")}</select></label>`).join(" ")} <output></output></p></section>`)
    .join("")}`;
}).join("");
writeFileSync(
  path.join(dir, "revision.html"),
  `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Revisión visual a ciegas</title><style>
:root{color-scheme:light dark}body{margin:auto;max-width:90rem;padding:1rem;font:1rem/1.5 system-ui}.fotos{display:flex;gap:.75rem;overflow-x:auto;align-items:flex-start}figure{margin:0;flex:none}img{height:20rem;border:1px solid #8888}section{padding:1rem 0;border-bottom:1px solid #8886}select,button{font:inherit;min-height:2.75rem}label{margin-inline-end:1rem}textarea{width:100%;height:10rem}
</style></head><body><h1>Revisión visual a ciegas</h1><p>Puntúa de 1 (inaceptable) a 5 (listo para publicar). La condición se muestra al terminar todas.</p>${cards}<p><button>Terminar y mostrar condiciones</button></p><textarea aria-label="Resultado" readonly hidden></textarea>
<script>document.querySelector("button").onclick=()=>{const all=[...document.querySelectorAll("section")];const rows=all.map(s=>{const[caso,brazo,n]=JSON.parse(atob(s.dataset.key));return{caso,brazo,n:Number(n),...Object.fromEntries([...s.querySelectorAll("select")].map(q=>[q.dataset.q,Number(q.value)||null]))}});const faltan=rows.filter(r=>[r["Jerarquía"],r["Legibilidad"],r["Acabado"]].includes(null)).length;if(faltan)return alert("Faltan "+faltan+" muestras por puntuar.");all.forEach((s,i)=>s.querySelector("output").textContent="→ "+rows[i].brazo);const t=document.querySelector("textarea");t.hidden=false;t.value=JSON.stringify(rows,null,1);t.focus()}</script></body></html>`,
);
console.log(`${samples.length} muestras en ${path.relative(process.cwd(), path.join(dir, "revision.html"))}`);
