import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Crosshair, MousePointer2, Pause, Play } from "lucide-react";
import type { SceneProps } from "./MaterialScene";
const Scene = lazy(() => import("./MaterialScene"));
const flecks = Array.from({ length: 96 }, (_, i) => ({
  x: (i * 277 + 31) % 781,
  y: (i * i * 37 + i * 83 + 23) % 584,
  r: i % 9 === 0 ? 1.9 : i % 4 === 0 ? 1.1 : 0.65,
}));
function Reticle() {
  return (
    <svg
      className="reticle"
      viewBox="0 0 780 580"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
    >
      <g fill="#ff4f59">
        {flecks.map(({ x, y, r }, i) => (
          <circle key={i} cx={x} cy={y} r={r} opacity={0.16 + (i % 6) * 0.11} />
        ))}
      </g>
      <g transform="translate(390 290)" fill="none">
        <circle
          r="218"
          stroke="#7c575c"
          strokeWidth=".65"
          strokeDasharray="1 9"
        />
        <circle
          r="229"
          stroke="#cb3d4b"
          strokeOpacity=".32"
          strokeWidth=".7"
          strokeDasharray="115 40 22 120 170 85 143 180"
        />
        {Array.from({ length: 84 }, (_, i) => (
          <path
            key={i}
            transform={"rotate(" + (i * 360) / 84 + ")"}
            d={i % 7 === 0 ? "M0 -221v-8" : "M0 -222v-2.5"}
            stroke={i % 7 === 0 ? "#ac5c63" : "#655057"}
            strokeWidth={i % 7 === 0 ? 1.4 : 1}
          />
        ))}
        <ellipse
          rx="265"
          ry="113"
          transform="rotate(-29)"
          stroke="#bc474e"
          strokeWidth=".7"
          strokeDasharray="92 22 1 6"
          opacity=".38"
        />
      </g>
      <g stroke="#ce4654" fill="none" strokeWidth=".8">
        <path d="M538 164l62-63h54" />
        <path d="M210 372l-45 46h-52" />
        <circle cx="538" cy="164" r="3" />
        <circle cx="210" cy="372" r="2.5" />
      </g>
      <g fill="#db7d86" fontFamily="monospace" fontSize="9" letterSpacing="1.3">
        <text x="603" y="94">
          NX—01
        </text>
        <text x="110" y="432">
          FIG 1.0
        </text>
      </g>
    </svg>
  );
}
type InstrumentProps = Omit<SceneProps, "onReady" | "active"> & {
  onToggle?: () => void;
  onMotion?: () => void;
};
export function Instrument({ onToggle, onMotion, ...props }: InstrumentProps) {
  const ref = useRef<HTMLDivElement>(null),
    [near, setNear] = useState(props.cutaway === undefined),
    [active, setActive] = useState(true),
    [ready, setReady] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(!document.hidden);
  const pointerStart = useRef({ x: 0, y: 0 }),
    dragged = useRef(false);
  const onReady = useCallback(() => setReady(true), []);
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => {
      setActive(entry.isIntersecting);
      if (entry.isIntersecting) setNear(true);
    });
    watch.observe(ref.current!);
    const visibility = () => setDocumentVisible(!document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      watch.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  const hero = props.cutaway === undefined;
  return (
    <div
      ref={ref}
      className={
        "instrument " + (hero ? "hero-instrument" : "systems-instrument")
      }
      data-ready={ready}
      data-scattered={props.scattered}
    >
      <Reticle />
      <div
        className="object-stage"
        onPointerDown={(e) => {
          pointerStart.current = { x: e.clientX, y: e.clientY };
          dragged.current = false;
        }}
        onPointerMove={(e) => {
          if (
            e.buttons &&
            Math.hypot(
              e.clientX - pointerStart.current.x,
              e.clientY - pointerStart.current.y,
            ) > 7
          )
            dragged.current = true;
        }}
        onClick={() => {
          if (!dragged.current) onToggle?.();
        }}
        role={hero ? "button" : undefined}
        tabIndex={hero ? 0 : undefined}
        aria-label={
          hero
            ? "Orbit reactor with arrow keys. Press Enter to " +
              (props.scattered ? "reassemble" : "disassemble") +
              "."
            : undefined
        }
        onKeyDown={(e) => {
          if (!hero) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggle?.();
          }
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            ref.current?.querySelector("canvas")?.dispatchEvent(
              new CustomEvent("orbitstep", {
                detail: e.key === "ArrowRight" ? 1 : -1,
              }),
            );
          }
        }}
      >
        <div className="poster" aria-hidden="true" />
        {!hero && near && (
          <div
            className="poster exploded-poster"
            style={{ opacity: props.cutaway }}
            aria-hidden="true"
          />
        )}
        {near && (
          <Suspense fallback={null}>
            <Scene
              {...props}
              active={active && documentVisible}
              onReady={onReady}
            />
          </Suspense>
        )}
      </div>
      {hero && (
        <>
          <div className="specimen-label">
            <i /> SPECIMEN <b>NX–01</b>
          </div>
          {ready && onMotion ? (
            <button
              className="tracking motion-switch"
              onClick={onMotion}
              aria-label={props.reduced ? "Resume motion" : "Pause motion"}
            >
              {props.reduced ? <Play size={12} /> : <Pause size={12} />}{" "}
              {props.reduced ? "STILL VIEW" : "LIVE VIEW"}
            </button>
          ) : (
            <div className="tracking">
              <Crosshair size={13} />
              {ready ? "STILL VIEW" : "SCHEMATIC"}
            </div>
          )}
          <div className="orbit-hint">
            <MousePointer2 size={12} />
            {ready && !props.reduced && (
              <>
                <span className="mouse-hint">Move to orbit</span>
                <span className="touch-hint">Drag to orbit</span>
                <i>/</i>
              </>
            )}
            <span className="mouse-hint">Click</span>
            <span className="touch-hint">Tap</span> to{" "}
            {props.scattered ? "reassemble" : "disassemble"}
          </div>
        </>
      )}
    </div>
  );
}
