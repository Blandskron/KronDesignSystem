// Ejecuta Claude Code sin interfaz, en una carpeta dada, como en una terminal recién abierta.
// Adaptado del banco de pruebas de KronForge (MIT, mismo titular).
import { spawn } from "node:child_process";
import { rm } from "node:fs/promises";

// Windows puede retener un momento la carpeta de un proceso que acaba de terminar. No vale perder una medición por eso.
export const discard = (dir) => rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});

export const exec = (command, argv, { cwd, input = "", timeout = 60000, env = process.env } = {}) =>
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

// Una sesión previa de Claude Code deja variables que alteran a la siguiente.
const KEEP = ["CLAUDE_CONFIG_DIR", "CLAUDE_CODE_GIT_BASH_PATH", "CLAUDE_CODE_OAUTH_TOKEN"];
const env = {
  ...Object.fromEntries(Object.entries(process.env).filter(([k]) => KEEP.includes(k) || !k.startsWith("CLAUDE"))),
  CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
  CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1",
};
const textOf = (content) => (typeof content === "string" ? content : (content ?? []).map((x) => x.text ?? "").join("\n"));

export async function ask({ cwd, prompt, model, tools, maxUsd, timeout = 420000, extra = [], vars = {} }) {
  const flags = ["-p", "--model", model, "--output-format", "stream-json", "--verbose", "--setting-sources", "project", "--strict-mcp-config", "--no-session-persistence", "--permission-mode", "acceptEdits", "--allowedTools", tools, "--max-budget-usd", String(maxUsd), ...extra];
  const run = await exec("claude", flags, { cwd, input: prompt, timeout, env: { ...env, ...vars } });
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
  const blocks = (type) => events.filter((e) => e.type === type).flatMap((e) => (Array.isArray(e.message?.content) ? e.message.content : []));
  // Una falla del servicio no es una falla del agente: se anota y se puede repetir.
  let invalid = null;
  if (limit?.status === "rejected") invalid = "límite de uso";
  else if (!run.timedOut && (!end || (end.is_error && end.subtype === "success") || end.subtype === "error_during_execution"))
    invalid = String(end?.result || run.stderr || "sin resultado").slice(0, 200);
  return {
    invalid,
    end,
    raw: run.stdout,
    timedOut: run.timedOut,
    model: start.model ?? model,
    client: start.claude_code_version ?? null,
    costUsd: end?.total_cost_usd ?? (run.timedOut ? maxUsd : 0),
    usage: limit?.utilization ?? null,
    uses: blocks("assistant").filter((x) => x.type === "tool_use"),
    answers: Object.fromEntries(blocks("user").filter((x) => x.type === "tool_result").map((x) => [x.tool_use_id, textOf(x.content)])),
  };
}

// Guías que el agente abrió como archivo en vez de activarlas, por ejemplo al seguir AGENTS.md.
export const skillsRead = (uses, names) => {
  const opened = uses.filter((t) => ["Read", "Bash", "Grep"].includes(t.name)).map((t) => JSON.stringify(t.input)).filter((t) => t.includes("SKILL.md"));
  return names.filter((n) => opened.some((t) => new RegExp(`[\\s/\\\\"]${n}[\\s/\\\\;"]`).test(t)));
};
export const skillsUsed = (uses) => [...new Set(uses.filter((t) => t.name === "Skill").map((t) => t.input.skill ?? t.input.command))];
