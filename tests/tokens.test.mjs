import test from "node:test";
import assert from "node:assert/strict";
import { resolve, ratio, palette } from "../scripts/tokens.mjs";
import data from "../dist/tokens.js";
test("bad references", () => {
  for (const g of [{ a: "{b}" }, { a: "{b}", b: "{a}" }, { a: "red" }])
    assert.throws(() => resolve({ color: g }));
  assert.throws(() => resolve({ color: { a: "{b}" }, number: { b: 1 } }));
  assert.throws(() => resolve({ number: { a: 1 } }, { number: { a: 2 } }));
});
test("contrast", () => {
  assert.equal(ratio("#000000", "#ffffff"), 21);
  for (const [mode, t] of Object.entries(data.themes)) {
    assert.ok(ratio(t["button-text"], t["button-bg"]) >= 4.5);
    for (const b of Object.values(data.brands))
      assert.ok(ratio(b[mode].foreground, b[mode].selected) >= 4.5);
    assert.throws(() => palette("#aaaaaa", { ...t, text: t.bg }, false));
  }
});
