import { lazy, Suspense, useState } from "react";
import { Button, LoadingIndicator } from "@webstudio/ui-components";
import type { SurfaceEffect } from "@webstudio/shaders";
const MaterialScene = lazy(() => import("./MaterialScene"));
const effects: SurfaceEffect[] = [
  "liquid-metal",
  "noise",
  "distortion",
  "dissolve",
  "displacement",
];
export function App() {
  const [effect, setEffect] = useState<SurfaceEffect>("liquid-metal"),
    [amount, setAmount] = useState(0.35),
    [angle, setAngle] = useState(0.6);
  return (
    <main className="ws-container ws-stack">
      <h1 className="ws-title">Material study</h1>
      <Suspense
        fallback={
          <div style={{ height: "clamp(16rem,50vh,34rem)" }}>
            <LoadingIndicator label="Loading preview" />
          </div>
        }
      >
        <MaterialScene effect={effect} amount={amount} angle={angle} />
      </Suspense>
      <div className="controls">
        <label>
          Surface{" "}
          <select
            value={effect}
            onChange={(e) => setEffect(e.target.value as SurfaceEffect)}
          >
            {effects.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Effect amount{" "}
          <input
            type="range"
            min="0"
            max="1"
            step=".01"
            value={amount}
            onChange={(e) => setAmount(e.target.valueAsNumber)}
          />
        </label>
        <Button onClick={() => setAngle(angle + Math.PI / 4)}>
          Rotate view
        </Button>
      </div>
    </main>
  );
}
