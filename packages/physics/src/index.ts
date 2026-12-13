import Matter from "matter-js";
export type Vector = { x: number; y: number };
export type Sample = Vector & { time: number };
/** World pixels per second. Samples use monotonic milliseconds. */
export function releaseVelocity(
  from: Sample,
  to: Sample,
  limit = 1800,
): Vector {
  const seconds = (to.time - from.time) / 1000;
  if (seconds <= 0 || seconds > 0.12) return { x: 0, y: 0 };
  const x = (to.x - from.x) / seconds,
    y = (to.y - from.y) / seconds;
  const scale = Math.min(1, Math.max(0, limit) / (Math.hypot(x, y) || 1));
  return { x: x * scale, y: y * scale };
}
export function momentum(mass: number, velocity: Vector): Vector {
  return { x: mass * velocity.x, y: mass * velocity.y };
}
/** One-dimensional damped spring. Time in seconds, derivatives in units/second. */
export function stepSpring(
  state: { position: number; velocity: number },
  target: number,
  dt: number,
  stiffness = 160,
  damping = 22,
) {
  let { position, velocity } = state;
  const elapsed = Math.min(0.1, Math.max(0, dt)),
    steps = Math.ceil(elapsed * 240);
  for (let i = 0; i < steps; i++) {
    const h = elapsed / steps;
    velocity += ((target - position) * stiffness - damping * velocity) * h;
    position += velocity * h;
  }
  return { position, velocity };
}
export function createWorld(gravity: Vector = { x: 0, y: 1 }) {
  const engine = Matter.Engine.create({ enableSleeping: true });
  Object.assign(engine.gravity, gravity);
  const stepMs = 1000 / 60;
  let remaining = 0;
  return {
    engine,
    step(elapsedMs: number) {
      remaining += Math.max(0, Math.min(100, elapsedMs));
      while (remaining >= stepMs) {
        Matter.Engine.update(engine, stepMs);
        remaining -= stepMs;
      }
    },
    add(...bodies: Matter.Body[]) {
      Matter.Composite.add(engine.world, bodies);
    },
    onCollision(
      handler: (event: Matter.IEventCollision<Matter.Engine>) => void,
    ) {
      Matter.Events.on(engine, "collisionStart", handler);
      return () => Matter.Events.off(engine, "collisionStart", handler);
    },
    dispose() {
      Matter.Events.off(engine, "collisionStart");
      Matter.Composite.clear(engine.world, false);
      Matter.Engine.clear(engine);
    },
  };
}
/** Drag a dynamic body in world coordinates. Capture the pointer in the owning view. */
export function createBodyDrag(body: Matter.Body) {
  let anchor: Vector | undefined,
    previous: Sample | undefined,
    latest: Sample | undefined;
  function finish(velocity: Vector) {
    if (!anchor) return;
    anchor = undefined;
    Matter.Body.setStatic(body, false);
    Matter.Sleeping.set(body, false);
    Matter.Body.setVelocity(body, { x: velocity.x / 60, y: velocity.y / 60 });
  }
  return {
    start(point: Sample) {
      if (anchor || body.isStatic) return;
      anchor = { x: body.position.x - point.x, y: body.position.y - point.y };
      previous = latest = point;
      Matter.Body.setStatic(body, true);
    },
    move(point: Sample) {
      if (!anchor) return;
      Matter.Body.setPosition(body, {
        x: point.x + anchor.x,
        y: point.y + anchor.y,
      });
      previous = latest;
      latest = point;
    },
    end(time: number) {
      finish(
        previous && latest && time - latest.time <= 100
          ? releaseVelocity(previous, latest)
          : { x: 0, y: 0 },
      );
    },
    cancel() {
      finish({ x: 0, y: 0 });
    },
  };
}
export const { Bodies, Body, Sleeping } = Matter;
