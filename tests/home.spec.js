import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
test("home works under a project path", async ({ page }) => {
  await page.goto(pathToFileURL("index.html").href);
  await page.selectOption("#brand", "kronlearn");
  await page.locator("#theme").click();
  await page.locator("#compact").check();
  await expect(page.locator("body")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("#badge")).toHaveText("KronLearn");
  await expect(page.locator("#theme")).toHaveCSS("min-height", "36px");
  await page.setViewportSize({ width: 320, height: 760 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await page.getByText("Explorar catálogo").click();
  await expect(page.locator("h1")).toHaveText("Componentes");
});
