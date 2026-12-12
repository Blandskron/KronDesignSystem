import { test } from "node:test";
import assert from "node:assert/strict";
import { gzipSync } from "node:zlib";
import { readFileSync, readdirSync } from "node:fs";
test("assets and css budget", () => {
  const css = readFileSync("dist/kron.css", "utf8");
  assert.ok(gzipSync(css).length < 40960);
  assert.doesNotMatch(css, /https?:/);
  for (const key of ["inter", "jetbrains-mono", "lucide"])
    assert.match(
      readFileSync("dist/assets/" + key + ".LICENSE", "utf8"),
      /copyright/i,
    );
  for (const match of css.matchAll(/var\((--kron-[\w-]+)/g))
    assert.ok(css.includes(match[1] + ":"), match[1]);
});
test("agent routing", () => {
  const dirs = readdirSync(".agents/skills");
  assert.ok(dirs.length >= 12);
  for (const name of dirs)
    assert.ok(
      readFileSync(".agents/skills/" + name + "/SKILL.md", "utf8").includes(
        "name: " + name,
      ),
    );
});
