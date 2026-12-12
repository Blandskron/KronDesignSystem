import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import data from "../dist/tokens.js";
test("local adoption and rollback", async ({ page }) => {
  await page.goto(pathToFileURL("examples/pilot.html").href);
  for (const id of ["flow", "code"]) {
    const root = page.locator("#" + id);
    const link = root.locator("a");
    const prior = await link.evaluate(el => getComputedStyle(el).color);
    await root.evaluate(el => el.classList.add("kron"));
    for (const mode of ["light", "dark"]) {
      await root.evaluate((el, value) => el.dataset.theme = value, mode);
      const hex = data.brands["kron" + id][mode].foreground;
      const rgb = hex.slice(1).match(/../g).map(x => parseInt(x, 16));
      await expect(link).toHaveCSS("color", "rgb(" + rgb.join(", ") + ")");
      await expect(root.locator("button")).toHaveCSS("min-height", "44px");
      await expect(page.locator("pre")).toHaveCSS("color", "rgb(96, 96, 96)");
    }
    await root.evaluate(el => {
      el.classList.remove("kron");
      delete el.dataset.theme;
    });
    await expect(link).toHaveCSS("color", prior);
  }
});
