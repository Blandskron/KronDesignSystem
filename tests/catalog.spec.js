import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";
const req = createRequire(import.meta.url);
const url = pathToFileURL("showcase/index.html").href;
test("offline controls", async ({ page, context, browserName }) => {
  await context.setOffline(true);
  await page.goto(url);
  await expect(page.locator("#brand option")).toHaveCount(10);
  // Fuera de Linux, WebKit no recorre los enlaces con Tab, igual que Safari sin su preferencia activada.
  if (browserName === "webkit" && process.platform !== "linux")
    await page.locator(".k-skip").focus();
  else await page.keyboard.press("Tab");
  await expect(page.locator(".k-skip")).toBeFocused();
  await page.locator("[commandfor]").click();
  await expect(page.locator("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog")).toBeHidden();
  await page.selectOption("#variant", "quiet");
  await page.selectOption("#state", "disabled");
  await expect(
    page.locator(".preview").first().locator("button:visible"),
  ).toHaveCount(1);
  await expect(page.locator(".sample code").first()).toContainText("disabled");
  await page.selectOption("#brand", "kroncode");
  await page.evaluate(() => (document.documentElement.dir = "rtl"));
  await page.setViewportSize({ width: 320, height: 780 });
  for (const density of ["compact", "default", "comfortable"]) {
    await page.selectOption("#density", density);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
  }
  await page.goto(pathToFileURL("examples/index.html").href);
  await page.selectOption("[name=theme]", "dark");
  await page.locator("button").click();
  await expect(page.locator("body")).toHaveAttribute("data-theme", "dark");
});
for (const mode of ["light", "dark"])
  test("axe " + mode, async ({ page }, info) => {
    await page.goto(url);
    await page.selectOption("#theme", mode);
    await page.addScriptTag({ path: req.resolve("axe-core/axe.min.js") });
    const errors = await page.evaluate(async () =>
      (
        await window.axe.run(document, {
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
          },
        })
      ).violations.map((v) => [v.id, v.nodes.slice(0, 3).map((n) => n.target)]),
    );
    await page.screenshot({ path: info.outputPath(mode + ".png") });
    if (process.platform === "win32" && info.project.name === "chromium")
      await expect(page).toHaveScreenshot(mode + ".png", {
        maxDiffPixelRatio: 0.002,
      });
    expect(errors).toEqual([]);
  });
