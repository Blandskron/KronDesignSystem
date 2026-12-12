import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
test("tabs, tooltip, commands and no-script fallback", async ({
  page,
  browser,
}) => {
  const url = pathToFileURL("showcase/index.html").href;
  await page.goto(url);
  const tabs = page.getByRole("tab");
  await tabs.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.last()).toBeFocused();
  await expect(page.getByRole("tabpanel")).toHaveCount(1);
  await page.locator("[data-k-tip] a").focus();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await page.locator("[data-k-commands] input").fill("tokens");
  await expect(page.locator("[data-k-commands] a:visible")).toHaveCount(1);
  const plain = await browser.newPage({ javaScriptEnabled: false });
  await plain.goto(url);
  await expect(plain.locator("[data-k-tabs] section:visible")).toHaveCount(2);
  await plain.close();
});
