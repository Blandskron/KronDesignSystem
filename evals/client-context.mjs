// Mide cuánto de la guía de KDS llega al modelo cuando Claude Code arranca, según dónde esté instalada.
//   node evals/client-context.mjs
// Un servidor local responde en lugar del modelo: no usa credenciales, no gasta y nada sale del equipo.
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import os from "node:os";
import path from "node:path";
import { discard } from "./agentic/client.mjs";

const ROOT = path.join(import.meta.dirname, "..");
const skills = readdirSync(path.join(ROOT, ".agents/skills"));
const agentsMark = readFileSync(path.join(ROOT, "AGENTS.md"), "utf8").split(/\r?\n/)[0];
// Los datos y scripts de ui-ux-pro-max pesan 3,7 MB y el cliente no los carga al arrancar.
const copy = (from, to) =>
  cpSync(path.join(ROOT, from), to, { recursive: true, filter: (s) => !/ui-ux-pro-max[\\/](data|scripts)/.test(s) });

const LAYOUTS = {
  "proyecto vacío": () => {},
  "consumidor con el paquete npm": (dir) => {
    const to = path.join(dir, "node_modules/@blandskron/design-system");
    mkdirSync(to, { recursive: true });
    for (const f of ["package.json", "README.md", "dist"]) copy(f, path.join(to, f));
  },
  "repositorio con AGENTS.md y .agents/skills": (dir) => {
    copy("AGENTS.md", path.join(dir, "AGENTS.md"));
    copy(".agents/skills", path.join(dir, ".agents/skills"));
  },
  "CLAUDE.md que importa AGENTS.md": (dir) => {
    copy("AGENTS.md", path.join(dir, "AGENTS.md"));
    writeFileSync(path.join(dir, "CLAUDE.md"), "@AGENTS.md\n");
  },
  "los 12 skills en .claude/skills": (dir) => copy(".agents/skills", path.join(dir, ".claude/skills")),
  "la propuesta en .claude/skills": (dir) => copy("evals/agentic/propuesta/SKILL.md", path.join(dir, ".claude/skills/kron-design-system/SKILL.md")),
};

const requests = new Map();
const event = (res, type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
const server = createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    const [, id, ...rest] = req.url.split("?")[0].split("/");
    if (rest.join("/") !== "v1/messages") return res.writeHead(404).end("{}");
    const data = JSON.parse(body);
    if (!requests.has(id)) requests.set(id, data);
    const message = { id: "local", type: "message", role: "assistant", model: "local", stop_sequence: null };
    const usage = { input_tokens: 1, output_tokens: 1 };
    if (!data.stream)
      return res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ ...message, content: [{ type: "text", text: "OK" }], stop_reason: "end_turn", usage }));
    res.writeHead(200, { "content-type": "text/event-stream" });
    event(res, "message_start", { message: { ...message, content: [], stop_reason: null, usage } });
    event(res, "content_block_start", { index: 0, content_block: { type: "text", text: "" } });
    event(res, "content_block_delta", { index: 0, delta: { type: "text_delta", text: "OK" } });
    event(res, "content_block_stop", { index: 0 });
    event(res, "message_delta", { delta: { stop_reason: "end_turn", stop_sequence: null }, usage: { output_tokens: 1 } });
    event(res, "message_stop", {});
    res.end();
  });
});
await new Promise((ready) => server.listen(0, "127.0.0.1", ready));

const KEEP = ["CLAUDE_CONFIG_DIR", "CLAUDE_CODE_GIT_BASH_PATH"];
const env = {
  ...Object.fromEntries(Object.entries(process.env).filter(([k]) => KEEP.includes(k) || !k.startsWith("CLAUDE"))),
  CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
  CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1",
  ANTHROPIC_API_KEY: "local",
};
const texts = (x) => (typeof x === "string" ? [x] : (x ?? []).flatMap((c) => (typeof c === "string" ? [c] : c.text ? [c.text] : [])));

async function measure([name, setup], id) {
  const dir = mkdtempSync(path.join(realpathSync.native(os.tmpdir()), "kds-ctx-"));
  try {
    setup(dir);
    const error = await new Promise((resolve) => {
      const args = ["-p", "--output-format", "json", "--setting-sources", "project", "--strict-mcp-config", "--no-session-persistence"];
      const child = spawn("claude", args, { cwd: dir, windowsHide: true, env: { ...env, ANTHROPIC_BASE_URL: `http://127.0.0.1:${server.address().port}/${id}` } });
      const timer = setTimeout(() => child.kill(), 50000);
      child.on("error", (e) => (clearTimeout(timer), resolve(String(e))));
      child.on("close", () => (clearTimeout(timer), resolve(null)));
      child.stdin.on("error", () => {});
      child.stdin.end("Responde OK");
    });
    const request = requests.get(String(id));
    if (!request) return { disposición: name, error: error ?? "el cliente no llegó a preguntar" };
    const sent = [...texts(request.system), ...request.messages.flatMap((m) => texts(m.content))].join("\n").replaceAll(dir, "demo").replaceAll(path.basename(dir), "demo");
    return { disposición: name, bytes: Buffer.byteLength(sent), "AGENTS.md": sent.includes(agentsMark), "skills visibles": skills.filter((s) => sent.includes(`- ${s}: `)).length };
  } finally {
    await discard(dir);
  }
}

const rows = await Promise.all(Object.entries(LAYOUTS).map(measure));
server.close();
const base = rows[0].bytes;
console.table(rows.map((r) => ({ ...r, "bytes añadidos": r.bytes - base })));
