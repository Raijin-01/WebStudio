import { test, expect } from "@playwright/test";
import path from "node:path";
import { startPreview } from "./preview";

// Construct a real uncompressed GLB in memory so the loader test needs no binary fixture.
function triangleGLB() {
  const positions = Buffer.from(
    new Float32Array([-1, 0, 0, 1, 0, 0, 0, 1, 0]).buffer,
  );
  const json = Buffer.from(
    JSON.stringify({
      asset: { version: "2.0" },
      scene: 0,
      scenes: [{ nodes: [0] }],
      nodes: [{ name: "FixtureTriangle", mesh: 0 }],
      meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
      accessors: [
        {
          bufferView: 0,
          componentType: 5126,
          count: 3,
          type: "VEC3",
          min: [-1, 0, 0],
          max: [1, 1, 0],
        },
      ],
      bufferViews: [{ buffer: 0, byteLength: positions.length }],
      buffers: [{ byteLength: positions.length }],
    }),
  );
  const padded = 4 * Math.ceil(json.length / 4);
  const bytes = Buffer.alloc(28 + padded + positions.length, 32);
  bytes.write("glTF", 0);
  bytes.writeUInt32LE(2, 4);
  bytes.writeUInt32LE(bytes.length, 8);
  bytes.writeUInt32LE(padded, 12);
  bytes.write("JSON", 16);
  json.copy(bytes, 20);
  bytes.writeUInt32LE(positions.length, 20 + padded);
  bytes.writeUInt32LE(0x004e4942, 24 + padded);
  positions.copy(bytes, 28 + padded);
  return bytes;
}
test.use({ launchOptions: { args: ["--enable-unsafe-swiftshader"] } });
let site: Awaited<ReturnType<typeof startPreview>>;
test.beforeAll(async () => {
  site = await startPreview(
    path.resolve("tests/fixtures/foundations"),
    path.resolve("vite.config.mts"),
  );
});
test.afterAll(async () => {
  await site?.close();
});
test("loads GLB and HDR, samples frames, and switches motion preferences live", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.route("**/triangle.glb", (r) =>
    r.fulfill({ contentType: "model/gltf-binary", body: triangleGLB() }),
  );
  await page.route("**/light.hdr", (r) =>
    r.fulfill({
      contentType: "application/octet-stream",
      body: Buffer.concat([
        Buffer.from("#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y 1 +X 2\n"),
        Buffer.from([128, 128, 128, 129, 100, 100, 100, 129]),
      ]),
    }),
  );
  await page.goto(site.url);
  await expect(page.getByLabel("Model and lighting")).toHaveText("Ready");
  await expect
    .poll(async () => Number(await page.getByLabel("Draw calls").textContent()))
    .toBeGreaterThan(0);
  await expect(page.locator("html")).toHaveClass(/lenis/);
  const magnet = page.getByRole("button", { name: "Magnetic control" });
  await magnet.hover({ position: { x: 5, y: 10 } });
  await expect(magnet.locator("span")).not.toHaveCSS("transform", "none");
  await expect(page.locator(".ws-cursor")).toBeVisible();
  const feedback = page.getByRole("button", { name: "Press feedback" });
  await feedback.hover();
  await page.mouse.down();
  await expect(feedback.locator("..")).not.toHaveCSS("transform", "none");
  await page.mouse.up();
  await expect(page.locator(".ws-loading > span")).toHaveCSS(
    "animation-name",
    "ws-spin",
  );
  const reveal = page.getByText("Second reveal");
  await expect(reveal.locator("..")).toHaveCSS("opacity", "0");
  await reveal.scrollIntoViewIfNeeded();
  await expect(reveal.locator("..")).toHaveCSS("opacity", "1");
  const parallax = page.getByText("Parallax subject").locator("..");
  await expect(parallax).not.toHaveCSS("transform", "none");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
  await expect(parallax).toHaveCSS("transform", "none");
  await expect(page.locator(".ws-cursor")).toBeHidden();
  await expect(page.locator(".ws-loading > span")).toHaveCSS(
    "animation-name",
    "none",
  );
  expect(errors).toEqual([]);
});
test("keeps a readable fallback when WebGL is unavailable", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (
        this: HTMLCanvasElement,
        kind: string,
        ...args: unknown[]
      ) {
        return kind === "webgl2"
          ? null
          : Reflect.apply(original, this, [kind, ...args]);
      },
    });
  });
  await page.goto(site.url);
  await expect(
    page.getByRole("region", { name: "Local assets" }),
  ).toContainText("WebGL unavailable");
  await expect(
    page.getByRole("button", { name: "Magnetic control" }),
  ).toBeEnabled();
});
