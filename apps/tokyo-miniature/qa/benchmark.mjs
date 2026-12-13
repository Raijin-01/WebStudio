/* global console, process, document, window, performance, requestAnimationFrame, MutationObserver, HTMLCanvasElement */
import assert from "node:assert/strict";
import { writeFile, mkdir } from "node:fs/promises";
import { URL, fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const url = new URL(process.argv[2] || "http://127.0.0.1:4177/");
assert(
  ["127.0.0.1", "localhost"].includes(url.hostname),
  "Use a local production preview.",
);
const dir = fileURLToPath(new URL("../evidence/", import.meta.url));
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-gpu", "--force_high_performance_gpu"],
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
});
const page = await context.newPage();
const errors = [],
  warnings = [],
  badResponses = [],
  checks = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
  if (m.type() === "warning") warnings.push(m.text());
});
page.on("response", (r) => {
  if (r.status() >= 400) badResponses.push([r.status(), r.url()]);
});
const button = (name) => page.getByRole("button", { name, exact: true });
const click = async (name) => button(name).click();
const canvas = page.locator("canvas");
const capture = async (name) => page.screenshot({ path: dir + name + ".png" });
const test = async (name, check) => {
  await check();
  checks.push(name);
};
const sceneMode = () => page.locator("main").getAttribute("data-view");
const waitShot = async () => page.waitForTimeout(1450);
async function sampleOrbit() {
  // Browser-frame intervals during a bounded drag. This is not a GPU timer query.
  await page.mouse.move(1000, 460);
  await page.mouse.down();
  const series = page.evaluate(
    () =>
      new Promise((resolve) => {
        let first = 0,
          previous = 0;
        const samples = [];
        function frame(t) {
          if (previous) samples.push(t - previous);
          else first = t;
          previous = t;
          if (t - first >= 5000) resolve(samples);
          else requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      }),
  );
  for (let i = 0; i < 80; i++) {
    await page.mouse.move(
      1000 + Math.sin(i / 16) * 90,
      460 + Math.sin(i / 11) * 10,
    );
    await page.waitForTimeout(45);
  }
  await page.mouse.up();
  const intervals = await series;
  const sorted = [...intervals].sort((a, b) => a - b),
    q = (p) => Number(sorted[Math.floor((sorted.length - 1) * p)].toFixed(2));
  return {
    frames: intervals.length,
    elapsedMs: Math.round(intervals.reduce((a, b) => a + b, 0)),
    medianMs: q(0.5),
    p95Ms: q(0.95),
    maxMs: q(1),
    meanFps: Number(
      (
        (1000 * intervals.length) /
        intervals.reduce((a, b) => a + b, 0)
      ).toFixed(1),
    ),
  };
}
try {
  await page.addInitScript(() => {
    const observer = new MutationObserver(() => {
      if (document.querySelector("main[data-ready=true]")) {
        observer.disconnect();
        requestAnimationFrame(() =>
          requestAnimationFrame(() =>
            performance.mark("miniature-first-frame"),
          ),
        );
      }
    });
    observer.observe(document, {
      subtree: true,
      attributes: true,
      childList: true,
    });
  });
  await page.goto(url.href);
  await page.locator("main[data-ready=true]").waitFor();
  await test("Introductory camera move", async () => {
    const road = { x: 900, y: 600, width: 130, height: 100 };
    const arrival = await page.screenshot({ clip: road });
    await waitShot();
    assert(!arrival.equals(await page.screenshot({ clip: road })));
  });
  await test("Foliage moves with a stationary camera", async () => {
    const still = await canvas.screenshot();
    await page.waitForTimeout(450);
    assert(!still.equals(await canvas.screenshot()));
  });
  const graphics = await canvas.evaluate((c) => {
    const gl = c.getContext("webgl2"),
      ext = gl.getExtension("WEBGL_debug_renderer_info");
    return {
      renderer: ext
        ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
        : gl.getParameter(gl.RENDERER),
      width: c.width,
      height: c.height,
      devicePixelRatio: window.devicePixelRatio,
      drawCalls: Number(c.dataset.calls),
      triangles: Number(c.dataset.triangles),
      firstFrameAfterReadyMs: Math.round(
        performance.getEntriesByName("miniature-first-frame")[0].startTime,
      ),
    };
  });
  await capture("desktop");
  const frameTimes = await sampleOrbit();
  await click("Reset camera");
  await waitShot();
  await test("Pointer building selection", async () => {
    await page.mouse.click(1175, 334);
    await page.waitForFunction(
      () => document.querySelector("main").dataset.view === "building",
    );
    assert.equal(await page.locator("h1").innerText(), "Asahi Apartments.");
  });
  await test("All six field notes and keyboard dismissal", async () => {
    for (let i = 0; i < 6; i++) {
      await click("Field guide");
      const list = page.locator("dialog .building-list button");
      assert.equal(await list.count(), 6);
      const name = await list.nth(i).locator("strong").innerText();
      await list.nth(i).focus();
      await page.keyboard.press("Enter");
      assert.equal(await page.locator("h1").innerText(), name + ".");
    }
    await click("Field guide");
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("dialog").isVisible(), false);
    assert(
      await button("Field guide").evaluate((b) => b === document.activeElement),
    );
    await click("Next building");
    assert.match(await page.locator("h1").innerText(), /Suzume/);
    await click("Previous building");
    assert.match(await page.locator("h1").innerText(), /Asahi/);
  });
  await test("Street shot and return to overview", async () => {
    await click("Reset camera");
    await click("Street view");
    await waitShot();
    assert.equal(await sceneMode(), "street");
    await capture("street");
    await click("Overview");
    await waitShot();
    assert.equal(await sceneMode(), "overview");
  });
  await test("Time of day and lit night model", async () => {
    for (const [mode, time] of [
      ["Sunset", "17:36"],
      ["Night", "21:08"],
      ["Day", "10:24"],
    ]) {
      await click(mode);
      assert.equal(await button(mode).getAttribute("aria-pressed"), "true");
      assert((await page.locator("footer").innerText()).includes(time));
      await page.waitForTimeout(750);
      if (mode !== "Day") await capture(mode.toLowerCase());
    }
  });
  await test("Fullscreen round trip", async () => {
    await click("Fullscreen");
    await page.waitForFunction(() => !!document.fullscreenElement);
    await click("Exit fullscreen");
    await page.waitForFunction(() => !document.fullscreenElement);
  });
  await test("Low power and high detail", async () => {
    await click("Viewer settings");
    await click("Low power");
    assert.equal(
      await button("Low power").getAttribute("aria-pressed"),
      "true",
    );
    await click("Close panel");
    await page.waitForTimeout(200);
    assert((await canvas.evaluate((c) => c.width)) < graphics.width);
    await click("Viewer settings");
    await click("High detail");
    await page.keyboard.press("Escape");
    await page.waitForFunction(
      (w) => document.querySelector("canvas").width === w,
      graphics.width,
    );
  });
  await test("Reduced motion, orbit, pan, wheel, zoom and camera reset", async () => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await click("Reset camera");
    await page.waitForTimeout(200);
    const snap = () => canvas.screenshot();
    const reference = await snap();
    await page.waitForTimeout(300);
    assert(
      reference.equals(await snap()),
      "Reduced-motion view should settle without wind.",
    );
    const changed = async (action) => {
      await action();
      await page.waitForTimeout(160);
      assert(
        !reference.equals(await snap()),
        "Camera action must change the rendered image.",
      );
      await click("Reset camera");
      await page.waitForTimeout(120);
    };
    for (const key of ["ArrowRight", "Shift+ArrowLeft", "+"]) {
      await changed(async () => {
        await page.locator(".viewer").focus();
        await page.keyboard.press(key);
      });
    }
    await changed(() => click("Zoom in"));
    await changed(() => click("Zoom out"));
    await changed(async () => {
      await page.mouse.move(970, 410);
      await page.mouse.down();
      await page.mouse.move(1030, 450, { steps: 8 });
      await page.mouse.up();
    });
    await changed(async () => {
      await page.mouse.move(970, 410);
      await page.mouse.down({ button: "right" });
      await page.mouse.move(1030, 450, { steps: 8 });
      await page.mouse.up({ button: "right" });
    });
    await changed(async () => {
      await page.mouse.move(970, 410);
      await page.mouse.wheel(0, -150);
    });
    assert(
      reference.equals(await snap()),
      "Reset should restore the original camera pixels.",
    );
  });
  await test("Responsive layout and guide", async () => {
    for (const [name, width, height] of [
      ["tablet", 820, 1000],
      ["mobile", 390, 844],
      ["narrow", 320, 740],
    ]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(150);
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      );
      if (name !== "narrow") await capture(name);
      await click("Field guide");
      await page.locator(".building-list button").last().click();
      assert.match(await page.locator("h1").innerText(), /Asahi/);
      await click("Reset camera");
    }
  });
  await test("Touch orbit, two-finger pan and pinch", async () => {
    const phone = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
      reducedMotion: "reduce",
    });
    try {
      const mobile = await phone.newPage();
      const cdp = await phone.newCDPSession(mobile);
      await mobile.goto(url.href);
      await mobile.locator("main[data-ready=true]").waitFor();
      const model = mobile.locator("canvas");
      await mobile.screenshot({ path: dir + "mobile.png", scale: "css" });
      const rect = await model.boundingBox();
      const y = Math.round(rect.y + rect.height * 0.56);
      const dispatch = (type, xs) =>
        cdp.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: xs.map((x, id) => ({ x, y, id: id + 1 })),
        });
      for (const [start, end] of [
        [[180], [235]],
        [
          [150, 230],
          [175, 255],
        ],
        [
          [150, 230],
          [115, 265],
        ],
      ]) {
        const initial = await model.screenshot();
        await dispatch("touchStart", start);
        for (let i = 1; i <= 8; i++)
          await dispatch(
            "touchMove",
            start.map((x, j) => x + ((end[j] - x) * i) / 8),
          );
        await dispatch("touchEnd", []);
        await mobile.waitForTimeout(160);
        assert(
          !initial.equals(await model.screenshot()),
          "Touch gesture must move the camera",
        );
        await mobile.getByRole("button", { name: "Reset camera" }).tap();
      }
    } finally {
      await phone.close();
    }
  });
  await test("No-WebGL field guide", async () => {
    const fallback = await context.newPage();
    await fallback.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type === "webgl2" ? null : original.call(this, type, ...args);
      };
    });
    await fallback.goto(url.href);
    await fallback.locator(".unavailable").waitFor();
    await fallback
      .getByRole("button", { name: "Field guide", exact: true })
      .click();
    await fallback.locator(".building-list button").first().click();
    assert.match(await fallback.locator("h1").innerText(), /Suzume/);
    await fallback.close();
  });
  assert.deepEqual(errors, []);
  assert.deepEqual(badResponses, []);
  const report = {
    browser: browser.version(),
    viewport: "1440 × 900",
    graphics,
    frameTimes,
    checks,
    errors,
    badResponses,
    warnings: [...new Set(warnings)],
  };
  await writeFile(
    dir + "benchmark.json",
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}
