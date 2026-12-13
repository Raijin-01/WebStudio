import { expect, test } from "@playwright/test";

test("Chromium can render a page", async ({ page }) => {
  await page.setContent("<title>WebStudio browser check</title>");
  await expect(page).toHaveTitle("WebStudio browser check");
});
