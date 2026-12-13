import { describe, it, expect } from "vitest";
import {
  Bodies,
  createBodyDrag,
  createWorld,
  momentum,
  releaseVelocity,
  stepSpring,
} from "@webstudio/physics";
import {
  createSurfaceMaterial,
  createParticleMaterial,
} from "@webstudio/shaders";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { Button, CardLink, LoadingIndicator } from "@webstudio/ui-components";
describe("UI primitives", () => {
  it("uses native controls, link semantics and live loading feedback", () => {
    expect(
      renderToStaticMarkup(createElement(Button, null, "Select")),
    ).toContain('type="button"');
    expect(
      renderToStaticMarkup(createElement(CardLink, { href: "/work" }, "Work")),
    ).toContain('href="/work"');
    expect(renderToStaticMarkup(createElement(LoadingIndicator))).toContain(
      'role="status"',
    );
  });
});
describe("physics foundations", () => {
  it("estimates capped release velocity and ignores stale samples", () => {
    const a = { x: 0, y: 0, time: 0 };
    expect(releaseVelocity(a, { x: 100, y: 0, time: 10 }, 50)).toEqual({
      x: 50,
      y: 0,
    });
    expect(releaseVelocity(a, { x: 40, y: 0, time: 500 }).x).toBe(0);
    expect(momentum(2, { x: 3, y: -1 })).toEqual({ x: 6, y: -2 });
  });
  it("settles a spring across frame rates", () => {
    for (const fps of [30, 120]) {
      let state = { position: 0, velocity: 0 };
      for (let i = 0; i < fps * 2; i++) state = stepSpring(state, 1, 1 / fps);
      expect(state.position).toBeCloseTo(1, 4);
    }
  });
  it("retains the grab offset and restores dynamics after cancel", () => {
    const ball = Bodies.circle(10, 20, 5);
    const drag = createBodyDrag(ball);
    drag.start({ x: 12, y: 20, time: 0 });
    drag.move({ x: 22, y: 20, time: 20 });
    expect(ball.position.x).toBe(20);
    drag.cancel();
    expect(ball.isStatic).toBe(false);
    expect(ball.velocity.x).toBe(0);
  });
  it("detects boundary collisions and unsubscribes", () => {
    const world = createWorld();
    let hits = 0;
    const off = world.onCollision(() => hits++);
    const body = Bodies.circle(0, 0, 5);
    world.add(body, Bodies.rectangle(0, 40, 120, 10, { isStatic: true }));
    for (let i = 0; i < 90; i++) world.step(1000 / 60);
    expect(hits).toBeGreaterThan(0);
    expect(body.position.y).toBeLessThan(36);
    off();
    world.dispose();
  });
});
it("keeps per-instance shader uniforms independent", () => {
  const a = createSurfaceMaterial("dissolve"),
    b = createSurfaceMaterial("dissolve"),
    p = createParticleMaterial();
  a.uniforms.uProgress.value = 0.9;
  expect(b.uniforms.uProgress.value).toBe(0);
  expect(p.vertexShader).toContain("scatter");
  a.dispose();
  b.dispose();
  p.dispose();
});
