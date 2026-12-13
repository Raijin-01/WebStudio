/* global window, document, HTMLCanvasElement, requestAnimationFrame, performance, getComputedStyle, console, localStorage, innerWidth, process */
import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath, URL } from "node:url";
const base = new URL(process.argv[2] || "http://127.0.0.1:4190/");
assert(["localhost", "127.0.0.1"].includes(base.hostname));
const dir = fileURLToPath(new URL("../evidence/", import.meta.url));
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const results = {
  browser: browser.version(),
  method:
    "Headless Chrome on Windows. Browser rAF intervals and renderer frame counters sampled over 3 seconds per preset at 1440 x 900, DPR 1. Local production preview.",
  checks: [],
  measurements: {},
  errors: [],
  warnings: [],
  httpFailures: [],
  screenshots: [],
};
const done = (s) => {
  results.checks.push(s);
  console.log("PASS", s);
};
function monitor(page) {
  page.on("pageerror", (e) => results.errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") results.errors.push(m.text());
    if (m.type() === "warning" && !results.warnings.includes(m.text()))
      results.warnings.push(m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400)
      results.httpFailures.push(r.status() + " " + r.url());
  });
}
async function measure(page) {
  return page.evaluate(async () => {
    const c = document.querySelector(".hero-instrument canvas"),
      gl = c.getContext("webgl2");
    const gpu = gl.getExtension("WEBGL_debug_renderer_info");
    const initial = Number(c.dataset.frame),
      start = performance.now();
    let previous = start;
    const frames = [];
    await new Promise((resolve) => {
      const frame = (t) => {
        if (t > previous) frames.push(t - previous);
        previous = t;
        if (t > start + 3000) resolve();
        else requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
    frames.sort((a, b) => a - b);
    const round = (v) => Math.round(v * 10) / 10;
    return {
      gpu: gpu
        ? gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL)
        : gl.getParameter(gl.RENDERER),
      frameCount: frames.length,
      elapsedMs: round(previous - start),
      renderedFrames: Number(c.dataset.frame) - initial,
      medianFrameMs: round(frames[Math.floor(frames.length * 0.5)]),
      p95FrameMs: round(frames[Math.floor(frames.length * 0.95)]),
      drawCalls: Number(c.dataset.calls),
      triangles: Number(c.dataset.triangles),
      buffer: [c.width, c.height],
    };
  });
}
async function visit(page, chapter) {
  await page
    .locator("#" + chapter)
    .evaluate((el) =>
      el.scrollIntoView({ block: "start", behavior: "instant" }),
    );
  await page.waitForTimeout(180);
}
async function capture(page, id, label) {
  if (id === "interface") {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await page.screenshot({ path: dir + label + "-" + id + ".png" });
  } else {
    await visit(page, id);
    if (id === "systems")
      await expect(page.locator(".systems-instrument")).toHaveAttribute(
        "data-ready",
        "true",
      );
    await page
      .locator("#" + id)
      .screenshot({ path: dir + label + "-" + id + ".png" });
  }
  results.screenshots.push(label + "-" + id + ".png");
}
try {
  const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    }),
    page = await ctx.newPage();
  monitor(page);
  await page.goto(base.href);
  await page.evaluate(() => document.fonts.ready);
  const hero = page.locator(".hero-instrument canvas"),
    stage = page.locator(".hero-instrument .object-stage");
  await expect(hero).toHaveAttribute("data-phase", "assembled");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip")).toBeFocused();
  done("Keyboard skip link receives first focus");
  await page.getByRole("button", { name: "Pause motion" }).click();
  await page.waitForTimeout(160);
  const frozen = await hero.getAttribute("data-frame");
  await page.waitForTimeout(220);
  assert.equal(await hero.getAttribute("data-frame"), frozen);
  await page.getByRole("button", { name: "Resume motion" }).click();
  await expect.poll(() => hero.getAttribute("data-frame")).not.toBe(frozen);
  done("Manual pause and resume stop and restart the renderer");
  await stage.focus();
  const yaw = await hero.getAttribute("data-pose");
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => hero.getAttribute("data-pose")).not.toBe(yaw);
  done("Keyboard orbit changes reactor pose");
  await stage.hover({ position: { x: 100, y: 120 } });
  await page.waitForTimeout(400);
  const left = await hero.getAttribute("data-pose");
  await stage.hover({ position: { x: 580, y: 130 } });
  await expect.poll(() => hero.getAttribute("data-pose")).not.toBe(left);
  done("Pointer orbit responds with damped motion");
  const disassemble = page.getByRole("button", {
    name: "Disassemble",
    exact: true,
  });
  await disassemble.click();
  await expect(hero).toHaveAttribute("data-phase", "transition");
  await expect(hero).toHaveAttribute("data-phase", "dispersed");
  await page.screenshot({ path: dir + "desktop-dispersed.png" });
  results.screenshots.push("desktop-dispersed.png");
  await stage.click();
  await expect(hero).toHaveAttribute("data-phase", "assembled");
  await disassemble.click();
  await page.getByRole("button", { name: "Reassemble", exact: true }).click();
  await expect(hero).toHaveAttribute("data-phase", "assembled");
  done("Button disintegration, click reassembly, and interrupted reversal");
  await page.getByRole("button", { name: "Emit pulse" }).click();
  await expect(page.getByText("96.8")).toBeVisible();
  await page.screenshot({ path: dir + "desktop-pulse.png" });
  results.screenshots.push("desktop-pulse.png");
  await expect(page.getByRole("button", { name: "Emit pulse" })).toBeVisible();
  done("Energy pulse updates output and returns to idle");
  await page.evaluate(() => window.scrollTo(0, 0));
  results.measurements.high = await measure(page);
  await page.getByRole("button", { name: /Rendering quality: high/ }).click();
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("neon-rendering")))
    .toBe("low");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  results.measurements.low = await measure(page);
  assert(
    results.measurements.low.buffer[0] < results.measurements.high.buffer[0],
  );
  await page.reload();
  await expect(
    page.getByRole("button", { name: /Rendering quality: low/ }),
  ).toBeAttached();
  done("Lower quality reduces framebuffer dimensions and persists on reload");
  await page.getByRole("link", { name: "Systems", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Systems", exact: true }),
  ).toHaveAttribute("aria-current", "location");
  const sys = page.locator(".systems-instrument canvas");
  await expect(sys).toHaveAttribute("data-explode", /.+/);
  await page.waitForTimeout(800);
  const first = Number(await sys.getAttribute("data-explode"));
  await page.mouse.wheel(0, 155);
  await expect
    .poll(async () => Number(await sys.getAttribute("data-explode")))
    .toBeGreaterThan(first + 0.025);
  const range = page.locator("#separation");
  await range.focus();
  await range.press("End");
  await expect(sys).toHaveAttribute("data-explode", "1");
  await range.press("Home");
  await expect(sys).toHaveAttribute("data-explode", "0");
  await page.getByRole("button", { name: "Restore scroll control" }).click();
  done(
    "Navigation, scroll-driven separation, keyboard range, and scroll restore",
  );
  await visit(page, "network");
  const hiddenFrame = await hero.getAttribute("data-frame");
  await page.waitForTimeout(180);
  assert.equal(await hero.getAttribute("data-frame"), hiddenFrame);
  done("Offscreen hero renderer rests during network inspection");
  for (const [code, city] of [
    ["BER", "Berlin"],
    ["NYC", "New York"],
    ["REK", "Reykjavík"],
    ["SEL", "Seoul"],
    ["TYO", "Tokyo"],
  ]) {
    await page.getByRole("button", { name: code, exact: true }).click();
    await expect(page.getByRole("heading", { name: city + "." })).toBeVisible();
  }
  await page.locator(".relay-hit").nth(1).click();
  await expect(
    page.getByRole("button", { name: "BER", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  done("All five network relay controls and direct map selection");
  await page.getByRole("link", { name: "Terminal", exact: true }).click();
  const input = page.getByRole("textbox", { name: "Terminal command" }),
    log = page.getByRole("log");
  for (const [cmd, txt] of [
    ["help", "whoami · clear"],
    [" STATUS ", "Core assembled"],
    ["specs", "titanium composite"],
    ["nodes", "NYC New York"],
    ["whoami", "read-only clearance"],
    ["unknown", "Unknown command"],
  ]) {
    await input.fill(cmd);
    await input.press("Enter");
    await expect(log).toContainText(txt);
  }
  await input.press("ArrowUp");
  await expect(input).toHaveValue("unknown");
  await input.press("ArrowDown");
  await expect(input).toHaveValue("");
  await page.getByRole("button", { name: "/clear", exact: true }).click();
  await expect(log).not.toContainText("Unknown command");
  await page.getByRole("button", { name: "/status", exact: true }).click();
  await expect(log).toContainText("network online");
  done("All six terminal commands, quick commands, unknown input and history");
  await ctx.close();
  for (const [label, width, height, touch] of [
    ["desktop", 1440, 900, false],
    ["tablet", 820, 1180, true],
    ["mobile", 390, 844, true],
  ]) {
    const c = await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor: 1,
        reducedMotion: "reduce",
        hasTouch: touch,
      }),
      p = await c.newPage();
    monitor(p);
    await p.goto(base.href);
    await p.evaluate(() => document.fonts.ready);
    const cv = p.locator(".hero-instrument canvas");
    await expect(cv).toHaveAttribute("data-phase", "assembled");
    await p.waitForTimeout(250);
    const frame = await cv.getAttribute("data-frame");
    await p.waitForTimeout(300);
    assert.equal(await cv.getAttribute("data-frame"), frame);
    if (label === "mobile") {
      await p.getByRole("button", { name: "Open navigation" }).tap();
      await expect(
        p.getByRole("link", { name: "Network", exact: true }),
      ).toBeVisible();
      await p.keyboard.press("Escape");
      await expect(
        p.getByRole("button", { name: "Open navigation" }),
      ).toBeFocused();
      await p.getByRole("button", { name: "Open navigation" }).tap();
      await p.getByRole("link", { name: "Network", exact: true }).tap();
      await expect(p.locator(".primary-nav")).not.toBeVisible();
      await visit(p, "interface");
      await p.locator(".hero-instrument .object-stage").tap();
      await expect(cv).toHaveAttribute("data-phase", "dispersed");
      await p.getByRole("button", { name: "Reassemble", exact: true }).tap();
      await expect(cv).toHaveAttribute("data-phase", "assembled");
      done(
        "Touch navigation, Escape focus return, tap disassembly and reassembly",
      );
      await p.emulateMedia({ reducedMotion: "no-preference" });
      const bounds = await cv.boundingBox();
      const y = Math.round(bounds.y + bounds.height * 0.5),
        x = Math.round(bounds.x + bounds.width * 0.32);
      const session = await c.newCDPSession(p);
      const touch = (type, points) =>
        session.send("Input.dispatchTouchEvent", { type, touchPoints: points });
      const startPose = await cv.getAttribute("data-pose");
      await touch("touchStart", [{ x, y }]);
      await touch("touchMove", [{ x: x + 95, y }]);
      await expect.poll(() => cv.getAttribute("data-pose")).not.toBe(startPose);
      await touch("touchEnd", []);
      await expect(cv).toHaveAttribute("data-phase", "assembled");
      await session.detach();
      done("Emulated touch drag orbits without triggering disassembly");
    }
    for (const id of ["interface", "systems", "network", "access"]) {
      await p.emulateMedia({
        reducedMotion: id === "interface" ? "no-preference" : "reduce",
      });
      if (id === "interface")
        await p.evaluate(() => document.activeElement?.blur());
      if (id === "access") {
        await visit(p, id);
        await p.getByRole("button", { name: "/status", exact: true }).click();
        await p.getByRole("textbox").blur();
      }
      await capture(p, id, label);
    }
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    done(
      label +
        " viewport fits, reduced-motion scene rests, all four sections captured",
    );
    if (label === "mobile") {
      await p.setViewportSize({ width: 320, height: 700 });
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      done("320 px reflow without horizontal overflow");
    }
    await c.close();
  }
  const fallback = await browser.newPage({
    viewport: { width: 1000, height: 800 },
    reducedMotion: "reduce",
  });
  monitor(fallback);
  await fallback.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind.startsWith("webgl") ? null : get.call(this, kind, ...args);
    };
  });
  await fallback.goto(base.href);
  await expect(fallback.getByText("Schematic mode").first()).toBeVisible();
  await expect(fallback.locator("canvas")).toHaveCount(0);
  await fallback
    .getByRole("button", { name: "Disassemble", exact: true })
    .click();
  assert(
    (
      await fallback
        .locator(".hero-instrument .poster")
        .evaluate((el) => getComputedStyle(el).backgroundImage)
    ).includes("reactor-dispersed"),
  );
  done("WebGL unavailable: local fallback images and state controls");
  assert.deepEqual(results.errors, []);
  assert.deepEqual(results.httpFailures, []);
  done("No runtime errors or HTTP errors in tested flows");
} finally {
  await writeFile(dir + "verification.json", JSON.stringify(results, null, 2));
  await browser.close();
}
