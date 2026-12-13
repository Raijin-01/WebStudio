import { useEffect, useRef, useState } from "react";
import { Button } from "@webstudio/ui-components";
type View = { x: number; y: number; scale: number };
const origin: View = { x: 0, y: 0, scale: 1 };
function zoom(view: View, factor: number, x: number, y: number) {
  const scale = Math.max(0.3, Math.min(4, view.scale * factor));
  const ratio = scale / view.scale;
  return { scale, x: x - (x - view.x) * ratio, y: y - (y - view.y) * ratio };
}
const notes = [
  { name: "Origin", x: 60, y: 60 },
  { name: "East", x: 320, y: 130 },
  { name: "North", x: 160, y: -130 },
];
export function App() {
  const [view, setView] = useState(origin),
    panel = useRef<HTMLDivElement>(null),
    drag = useRef<{ id: number; x: number; y: number } | null>(null);
  useEffect(() => {
    const el = panel.current!;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      setView((v) =>
        zoom(
          v,
          Math.exp(-Math.sign(e.deltaY) * 0.12),
          e.clientX - r.left,
          e.clientY - r.top,
        ),
      );
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);
  function zoomCenter(f: number) {
    const el = panel.current!;
    setView((v) => zoom(v, f, el.clientWidth / 2, el.clientHeight / 2));
  }
  return (
    <main className="ws-container ws-stack">
      <h1 className="ws-title">Spatial notes</h1>
      <p id="keys">
        Drag or use the arrow keys to pan. Scroll or use the zoom controls.
      </p>
      <div
        role="region"
        aria-label="Pannable board"
        aria-describedby="keys"
        tabIndex={0}
        ref={panel}
        style={{
          height: "clamp(16rem,48vh,30rem)",
          position: "relative",
          overflow: "hidden",
          border: "1px solid",
          touchAction: "none",
          userSelect: "none",
        }}
        onKeyDown={(e) => {
          const offsets: Record<string, [number, number]> = {
            ArrowLeft: [40, 0],
            ArrowRight: [-40, 0],
            ArrowUp: [0, 40],
            ArrowDown: [0, -40],
          };
          const d = offsets[e.key];
          if (d) {
            e.preventDefault();
            setView((v) => ({ ...v, x: v.x + d[0], y: v.y + d[1] }));
          }
        }}
        onPointerDown={(e) => {
          if (e.button !== 0 || drag.current) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
        }}
        onPointerMove={(e) => {
          const prev = drag.current;
          if (prev?.id !== e.pointerId) return;
          const dx = e.clientX - prev.x,
            dy = e.clientY - prev.y;
          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
          setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
        }}
        onLostPointerCapture={(e) => {
          if (drag.current?.id === e.pointerId) drag.current = null;
        }}
      >
        <div
          style={{
            transformOrigin: "0 0",
            transform: `translate(${view.x}px,${view.y}px) scale(${view.scale})`,
          }}
        >
          {notes.map((n) => (
            <span
              key={n.name}
              style={{
                position: "absolute",
                left: n.x,
                top: n.y,
                border: "1px solid",
                padding: 12,
              }}
            >
              {n.name}
            </span>
          ))}
        </div>
      </div>
      <div className="controls">
        <Button onClick={() => zoomCenter(0.8)}>Zoom out</Button>
        <output>{Math.round(view.scale * 100)}%</output>
        <Button onClick={() => zoomCenter(1.25)}>Zoom in</Button>
        <Button onClick={() => setView(origin)}>Reset view</Button>
        <label>
          Go to note{" "}
          <select
            defaultValue=""
            onChange={(e) => {
              const n = notes.find((n) => n.name === e.target.value);
              if (n && panel.current) {
                const r = panel.current.getBoundingClientRect();
                setView({
                  scale: 1,
                  x: r.width / 2 - n.x - 30,
                  y: r.height / 2 - n.y - 20,
                });
                e.target.value = "";
              }
            }}
          >
            <option value="">Select a note</option>
            {notes.map((n) => (
              <option key={n.name}>{n.name}</option>
            ))}
          </select>
        </label>
      </div>
    </main>
  );
}
