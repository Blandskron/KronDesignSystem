import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
test("frameworks share CSS", async ({ page }) => {
  await page.goto(pathToFileURL("examples/rendered.html").href);
  await expect(page.getByText("Guardar", { exact: true })).toHaveCount(5);
  const heights = await page
    .locator("button")
    .evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n).minHeight));
  expect(heights.slice(1)).toEqual(Array(5).fill("44px"));
  expect(heights[0]).not.toBe("44px");
});
