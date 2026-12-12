import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
test("local templates", async ({ page }) => {
  await page.goto(pathToFileURL("templates/index.html").href);
  await expect(page.locator("main>section")).toHaveCount(13);
  await page.getByLabel("Mensaje", { exact: true }).fill("<test>");
  await page.getByRole("button", { name: "Añadir" }).click();
  await expect(page.getByRole("log")).toContainText("<test>");
  await page.getByLabel("Buscar por título").fill("manual");
  await expect(page.locator("li:visible")).toHaveCount(1);
  await page.getByRole("button", { name: "Inspector" }).click();
  await expect(page.locator("#inspector")).toBeHidden();
});
