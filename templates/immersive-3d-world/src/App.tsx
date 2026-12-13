import { lazy, Suspense, useState } from "react";
import { Button, LoadingIndicator } from "@webstudio/ui-components";
const WorldScene = lazy(() => import("./WorldScene"));
const stops = [
  { name: "Courtyard", x: -3, z: 0 },
  { name: "Tower", x: 0, z: -2 },
  { name: "Garden", x: 3, z: 1 },
];
export function App() {
  const [place, setPlace] = useState(0);

  return (
    <main className="ws-container ws-stack">
      <h1 className="ws-title">World navigation</h1>
      <Suspense
        fallback={
          <div style={{ height: "clamp(16rem,50vh,34rem)" }}>
            <LoadingIndicator label="Loading preview" />
          </div>
        }
      >
        <WorldScene stops={stops} place={place} onSelect={setPlace} />
      </Suspense>
      <div className="controls" role="group" aria-label="Destinations">
        {stops.map((s, i) => (
          <Button
            key={s.name}
            aria-pressed={i === place}
            onClick={() => setPlace(i)}
          >
            {s.name}
          </Button>
        ))}
      </div>
    </main>
  );
}
