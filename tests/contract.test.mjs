import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import contracts, { root } from "../components/contracts.mjs";
import tokens from "../dist/tokens.js";

const read = (f) => readFileSync(f, "utf8");
const sources = ["foundations/base", "components/atoms", "components/molecules", "components/organisms"]
  .map((f) => read(f + ".css"))
  .join("\n");
const unique = (list) => [...new Set(list)].sort();
const skill = read("skills/kron-design-system/SKILL.md");
const classes = unique([...sources.matchAll(/\.(k-[\w-]+|kron)\b/g)].map((m) => m[1]));

test("every class is in one contract", () => {
  const declared = [root, ...contracts].flatMap((c) => c.classes);
  assert.deepEqual([...declared].sort(), classes);
});
test("every option in the styles is documented", () => {
  const styled = unique([...sources.matchAll(/\[([a-z-]+)="([\w-]+)"\]/g)].map((m) => m[1] + "=" + m[2]));
  const declared = [root, ...contracts].flatMap((c) =>
    Object.entries(c.options).flatMap(([name, list]) => list.map((v) => name + "=" + v)),
  );
  // Estos valores existen y no necesitan una regla propia.
  const plain = ["data-density=default", "data-theme=light", "aria-current=page", "aria-current=location"];
  assert.deepEqual(styled.filter((o) => !declared.includes(o)), []);
  assert.deepEqual(unique(declared).filter((o) => !styled.includes(o) && !plain.includes(o)), []);
});
test("examples and tokens in the contracts exist", () => {
  const known = Object.keys(tokens.themes.light).concat(
    Object.keys(tokens.brands.krondesignsystem.light).map((k) => "brand-" + k),
  );
  for (const c of contracts) {
    for (const name of c.classes.filter((n) => n !== "k-shell" && n !== "k-icon"))
      assert.match(c.html, new RegExp(`\\b${name}\\b`), c.id);
    for (const name of c.tokens) assert.ok(known.includes(name), c.id + " " + name);
  }
});
test("the agent guide names every class and nothing else", () => {
  const named = unique([...skill.matchAll(/\bk-[\w-]+/g)].map((m) => m[0]));
  assert.deepEqual(named, classes.filter((c) => c !== "kron"));
  for (const [, name] of skill.matchAll(/--kron-([a-z-]+[a-z])\b/g))
    assert.ok(Object.keys(tokens.themes.light).some((t) => t.startsWith(name)) || name.startsWith("brand-"), name);
  for (const brand of Object.keys(tokens.brands)) assert.ok(skill.includes(brand), brand);
  assert.ok(Buffer.byteLength(skill) < 4096, "la guía debe seguir siendo breve");
});
test("the package ships the guide and installs it", () => {
  const { files, bin, version } = JSON.parse(read("package.json"));
  for (const f of files) assert.ok(existsSync(f), f);
  assert.ok(read("CHANGELOG.md").includes("## " + version), "falta la versión en CHANGELOG.md");
  assert.match(read("dist/llms.txt"), /^# KronDesignSystem\n\n> .+\n/);
  const cwd = mkdtempSync(path.join(os.tmpdir(), "kds-skill-"));
  const run = (...args) => spawnSync(process.execPath, [path.resolve(bin.kds), ...args], { cwd, encoding: "utf8" });
  try {
    assert.equal(run("skill").stdout.match(/Creado/g).length, 2);
    for (const folder of [".claude", ".agents"])
      assert.equal(read(path.join(cwd, folder, "skills/kron-design-system/SKILL.md")), skill);
    assert.equal(run("skill", "--client", "codex").stdout.match(/Al día/g).length, 1);
    assert.equal(run("skill", "--client", "otro").status, 2);
    assert.equal(run().status, 2);
  } finally {
    rmSync(cwd, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
});
