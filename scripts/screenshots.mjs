import { chromium } from "@playwright/test";
import { pathToFileURL } from "node:url";

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 980 },
    reducedMotion: "reduce",
    offline: true,
  });
  await page.goto(pathToFileURL("site/showcase/index.html").href);
  await page.locator("#brand option").first().waitFor({ state: "attached" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "docs/images/catalogo.png" });
  await page.selectOption("#theme", "dark");
  await page.selectOption("#brand", "kronlearn");
  await page.selectOption("#density", "compact");
  await page.locator("#molecules").screenshot({ path: "docs/images/controles.png" });
  await page.locator("#tokens").screenshot({ path: "docs/images/tokens.png" });
} finally {
  await browser.close();
}
