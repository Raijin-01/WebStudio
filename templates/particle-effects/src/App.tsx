import { lazy, Suspense, useState } from "react";
import { Button, LoadingIndicator } from "@webstudio/ui-components";
const Particles = lazy(() => import("./Particles"));
export function App() {
  const [progress, setProgress] = useState(0);
  return (
    <main className="ws-container ws-stack">
      <h1 className="ws-title">Particle field</h1>
      <Suspense
        fallback={
          <div style={{ height: "clamp(16rem,50vh,34rem)" }}>
            <LoadingIndicator label="Loading preview" />
          </div>
        }
      >
        <Particles progress={progress} />
      </Suspense>
      <div className="controls">
        <label>
          Scatter{" "}
          <input
            type="range"
            min="0"
            max="1"
            step=".01"
            value={progress}
            onChange={(e) => setProgress(e.target.valueAsNumber)}
          />
        </label>
        <Button onClick={() => setProgress(progress === 0 ? 1 : 0)}>
          {progress === 0 ? "Disintegrate" : "Reassemble"}
        </Button>
      </div>
    </main>
  );
}
