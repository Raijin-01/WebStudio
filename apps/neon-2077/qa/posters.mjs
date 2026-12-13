/* global Buffer, Image, document */
import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { URL, fileURLToPath } from "node:url";

const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  await page.goto("http://127.0.0.1:4188/");
  await page.waitForSelector(".hero-instrument[data-ready=true] canvas");
  await page.addStyleTag({
    content: `
  :root,body,.hero,.chapter,.cutaway{background:transparent!important;color-scheme:light!important}
  body *{visibility:hidden!important}
  .hero:after,.cutaway:after{display:none!important}
  .object-stage canvas{visibility:visible!important}
  .hero-art,.cutaway{width:720px!important;height:720px!important}
  .object-stage{inset:0!important}
  `,
  });
  async function save(selector, name) {
    const canvas = page.locator(selector + " canvas");
    await canvas.scrollIntoViewIfNeeded();
    await page.waitForTimeout(550);
    const png = await canvas.screenshot({ omitBackground: true });
    const webp = await page.evaluate(
      async (src) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        c.getContext("2d").drawImage(img, 0, 0);
        return c.toDataURL("image/webp", 0.91).split(",")[1];
      },
      "data:image/png;base64," + png.toString("base64"),
    );
    await writeFile(
      fileURLToPath(
        new URL("../public/reactor-" + name + ".webp", import.meta.url),
      ),
      Buffer.from(webp, "base64"),
    );
  }
  await save(".hero-instrument", "poster");
  await page
    .getByRole("button", {
      name: "Disassemble",
      exact: true,
      includeHidden: true,
    })
    .evaluate((el) => el.click());
  await page.waitForSelector("canvas[data-phase=dispersed]");
  await save(".hero-instrument", "dispersed");
  await page.locator("#systems").evaluate((el) => el.scrollIntoView());
  await page.locator("#separation").evaluate((el) => {
    el.focus();
  });
  await page.locator("#separation").press("End");
  await page.waitForSelector(".systems-instrument[data-ready=true] canvas");
  await save(".systems-instrument", "exploded");
} finally {
  await browser.close();
}
