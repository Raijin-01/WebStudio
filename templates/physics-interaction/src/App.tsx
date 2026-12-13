import { useEffect, useRef, type PointerEvent } from "react";
import {
  createWorld,
  createBodyDrag,
  Body,
  Bodies,
  Sleeping,
  type Sample,
} from "@webstudio/physics";
import { Button, useReducedMotion } from "@webstudio/ui-components";
const width = 480,
  height = 240,
  radius = 17;
function makeArena(paint: (x: number, y: number) => void, reduce: boolean) {
  const world = createWorld(),
    ball = Bodies.circle(100, 80, radius, {
      restitution: 0.66,
      frictionAir: 0.014,
    });
  const wall = { isStatic: true };
  world.add(
    ball,
    Bodies.rectangle(240, 250, 520, 20, wall),
    Bodies.rectangle(-10, 120, 20, 280, wall),
    Bodies.rectangle(490, 120, 20, 280, wall),
    Bodies.rectangle(240, -10, 520, 20, wall),
  );
  const drag = createBodyDrag(ball);
  let frame = 0,
    last = 0;
  const draw = () => paint(ball.position.x, ball.position.y);
  const tick = (time: number) => {
    frame = 0;
    world.step(last ? time - last : 1000 / 60);
    last = time;
    draw();
    if (!ball.isSleeping && !ball.isStatic) frame = requestAnimationFrame(tick);
  };
  const wake = () => {
    if (!reduce && !frame) {
      last = 0;
      frame = requestAnimationFrame(tick);
    }
  };
  function place(x: number, y: number) {
    drag.cancel();
    Sleeping.set(ball, false);
    Body.setPosition(ball, {
      x: Math.max(radius, Math.min(width - radius, x)),
      y: Math.max(radius, Math.min(height - radius, y)),
    });
    Body.setVelocity(ball, { x: 0, y: 0 });
    draw();
    wake();
  }
  draw();
  wake();
  return {
    start(p: Sample) {
      drag.start(p);
    },
    move(p: Sample) {
      drag.move(p);
      const { x, y } = ball.position;
      Body.setPosition(ball, {
        x: Math.max(radius, Math.min(width - radius, x)),
        y: Math.max(radius, Math.min(height - radius, y)),
      });
      draw();
    },
    end(time: number) {
      if (reduce) drag.cancel();
      else drag.end(time);
      wake();
    },
    cancel() {
      drag.cancel();
      wake();
    },
    nudge(dx: number) {
      place(ball.position.x + dx, ball.position.y);
    },
    drop() {
      place(width / 2, radius + 5);
    },
    dispose() {
      cancelAnimationFrame(frame);
      world.dispose();
    },
  };
}
export function App() {
  const circle = useRef<SVGCircleElement>(null),
    arena = useRef<ReturnType<typeof makeArena> | null>(null),
    pointer = useRef<number | null>(null),
    reduce = useReducedMotion();
  useEffect(() => {
    arena.current = makeArena((x, y) => {
      circle.current?.setAttribute("cx", String(x));
      circle.current?.setAttribute("cy", String(y));
    }, reduce);
    return () => {
      arena.current?.dispose();
      arena.current = null;
      pointer.current = null;
    };
  }, [reduce]);
  function point(e: PointerEvent<SVGCircleElement>) {
    const matrix = e.currentTarget.ownerSVGElement!.getScreenCTM()!;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      matrix.inverse(),
    );
    return { x: p.x, y: p.y, time: e.timeStamp };
  }
  return (
    <main className="ws-container ws-stack">
      <h1 className="ws-title">Gravity study</h1>
      <svg
        viewBox="0 0 480 240"
        role="img"
        aria-label="Ball in a bounded arena"
        style={{
          background: "#edf1ee",
          width: "100%",
          maxHeight: 380,
          touchAction: "pan-y",
        }}
      >
        <circle
          ref={circle}
          cx="100"
          cy="80"
          r={radius}
          fill="#285e51"
          style={{ touchAction: "none", cursor: "grab" }}
          onPointerDown={(e) => {
            if (pointer.current !== null || e.button !== 0) return;
            pointer.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            arena.current?.start(point(e));
          }}
          onPointerMove={(e) => {
            if (pointer.current === e.pointerId) arena.current?.move(point(e));
          }}
          onPointerUp={(e) => {
            if (pointer.current !== e.pointerId) return;
            pointer.current = null;
            arena.current?.end(e.timeStamp);
          }}
          onLostPointerCapture={(e) => {
            if (pointer.current === e.pointerId) {
              pointer.current = null;
              arena.current?.cancel();
            }
          }}
        />
      </svg>
      <div className="controls">
        <Button onClick={() => arena.current?.nudge(-30)}>Move left</Button>
        <Button onClick={() => arena.current?.nudge(30)}>Move right</Button>
        <Button onClick={() => arena.current?.drop()}>Place at top</Button>
      </div>
    </main>
  );
}
