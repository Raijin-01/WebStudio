import { test, expect, type Page } from "@playwright/test";
import path from "node:path";
import { startPreview } from "./preview";

const starters = [
  "blank",
  "cinematic-product",
  "interactive-3d",
  "creative-editorial",
  "professional-dashboard",
  "particle-effects",
  "physics-interaction",
  "infinite-canvas",
  "immersive-3d-world",
];
test.use({ launchOptions: { args: ["--enable-unsafe-swiftshader"] } });
async function waitForRender(page: Page) {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
}
for (const name of starters) {
  test.describe(name, () => {
    let site: Awaited<ReturnType<typeof startPreview>>;
    test.beforeAll(async () => {
      site = await startPreview(path.resolve("templates", name));
    });
    test.afterAll(async () => {
      await site?.close();
    });
    test("production UI, keyboard access and narrow layout", async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });
      await page.addInitScript(() => {
        const original = WebGL2RenderingContext.prototype.linkProgram;
        WebGL2RenderingContext.prototype.linkProgram = function (program) {
          original.call(this, program);
          if (!this.getProgramParameter(program, this.LINK_STATUS))
            throw Error(this.getProgramInfoLog(program) || "WebGL link failed");
          document.documentElement.dataset.programs = String(
            Number(document.documentElement.dataset.programs || 0) + 1,
          );
        };
      });
      await page.goto(site.url);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const canvas = page.locator("canvas");
      if (
        [
          "interactive-3d",
          "cinematic-product",
          "particle-effects",
          "immersive-3d-world",
        ].includes(name)
      ) {
        await expect(canvas).toBeVisible();
        await expect
          .poll(() => page.locator("html").getAttribute("data-programs"))
          .toBeTruthy();
      }
      if (name === "interactive-3d") {
        const seen = new Set<string>();
        for (const effect of [
          "noise",
          "distortion",
          "liquid-metal",
          "dissolve",
          "displacement",
        ]) {
          await page.getByLabel("Surface").selectOption(effect);
          await waitForRender(page);
          seen.add((await canvas.screenshot()).toString("base64"));
        }
        expect(seen.size).toBe(5);
        const sphereBounds = await canvas.boundingBox();
        if (!sphereBounds) throw Error("Missing material canvas");
        const beforePointer = await canvas.screenshot();
        await page.mouse.move(
          sphereBounds.x + sphereBounds.width / 2,
          sphereBounds.y + sphereBounds.height / 2,
        );
        await waitForRender(page);
        expect((await canvas.screenshot()).equals(beforePointer)).toBe(false);
        await page.getByLabel("Surface").selectOption("dissolve");
        const amount = page.getByLabel("Effect amount");
        await amount.focus();
        await page.keyboard.press("Home");
        await waitForRender(page);
        const solid = await canvas.screenshot();
        await page.keyboard.press("End");
        await waitForRender(page);
        expect((await canvas.screenshot()).equals(solid)).toBe(false);
      }
      if (
        name === "cinematic-product" ||
        name === "particle-effects" ||
        name === "immersive-3d-world"
      ) {
        const before = await canvas.screenshot();
        await page
          .getByRole("button", {
            name:
              name === "particle-effects"
                ? "Disintegrate"
                : name === "cinematic-product"
                  ? "Detail view"
                  : "Garden",
            exact: true,
          })
          .click();
        await waitForRender(page);
        expect((await canvas.screenshot()).equals(before)).toBe(false);
        if (name === "particle-effects") {
          await page.getByRole("button", { name: "Reassemble" }).click();
          await waitForRender(page);
          expect((await canvas.screenshot()).equals(before)).toBe(true);
        }
      }
      if (name === "creative-editorial") {
        await page.getByRole("button", { name: "Next section" }).click();
        await expect(
          page.getByRole("heading", { name: "Sequence" }),
        ).toBeVisible();
        const trigger = page.getByRole("button", { name: "Contents" });
        await trigger.focus();
        await page.keyboard.press("Enter");
        const modal = page.getByRole("dialog", { name: "Contents" });
        await expect(modal).toBeVisible();
        await page.keyboard.press("Tab");
        await expect(
          modal.getByRole("button", { name: "Close" }),
        ).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(trigger).toBeFocused();
      }
      if (name === "physics-interaction") {
        const ball = page.locator("circle");
        await expect
          .poll(async () => Number(await ball.getAttribute("cy")), {
            timeout: 8000,
          })
          .toBeGreaterThan(220);
        const before = await ball.boundingBox();
        if (!before) throw Error("Missing ball");
        const x = before.x + before.width / 2,
          y = before.y + before.height / 2;
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x + 50, y - 65, { steps: 5 });
        const releaseY = Number(await ball.getAttribute("cy"));
        await page.mouse.up();
        expect(releaseY).toBeLessThan(218);
        await expect
          .poll(async () => Number(await ball.getAttribute("cy")))
          .toBeGreaterThan(220);
      }
      if (name === "infinite-canvas") {
        const board = page.getByRole("region", { name: "Pannable board" });
        const pos = await board.getByText("Origin").boundingBox();
        await board.focus();
        await page.keyboard.press("ArrowRight");
        expect((await board.getByText("Origin").boundingBox())!.x).toBeLessThan(
          pos!.x,
        );
        await page.getByRole("button", { name: "Zoom in" }).click();
        await expect(page.getByRole("status")).toHaveText("125%");
        await page.getByRole("button", { name: "Reset view" }).click();
        await expect(page.getByRole("status")).toHaveText("100%");
      }
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 375, height: 750 });
      await expect(page.locator("main")).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      if (name === "professional-dashboard") {
        const menu = page.getByRole("button", { name: "Menu" });
        await menu.focus();
        await page.keyboard.press("Enter");
        await expect(
          page.getByRole("link", { name: "Services" }),
        ).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(menu).toBeFocused();
        await page.getByLabel("Filter services").fill("billing");
        await expect(page.getByRole("status")).toHaveText("1 matching service");
        await expect(
          page.getByRole("cell", { name: "51", exact: true }),
        ).toBeVisible();
      }
      if (name === "physics-interaction") {
        await page.getByRole("button", { name: "Place at top" }).click();
        const ball = page.locator("circle");
        await expect(ball).toHaveAttribute("cy", "22");
        await waitForRender(page);
        await expect(ball).toHaveAttribute("cy", "22");
        await page.getByRole("button", { name: "Move right" }).click();
        await expect(ball).toHaveAttribute("cx", "270");
      }
      expect(errors).toEqual([]);
    });
  });
}
