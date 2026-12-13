import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Expand,
  Focus,
  LocateFixed,
  Minus,
  Moon,
  MousePointer2,
  Plus,
  RotateCcw,
  Settings2,
  Sun,
  Sunset,
  X,
} from "lucide-react";
import { Reveal } from "@webstudio/animations";
import { places, type Command, type Mode, type View } from "./places";
const WorldScene = lazy(() => import("./WorldScene"));
const times = { Day: "10:24", Sunset: "17:36", Night: "21:08" };
const modeIcons = { Day: Sun, Sunset: Sunset, Night: Moon };
const pad = (n: number) => String(n).padStart(2, "0");
function Mark() {
  return (
    <svg
      className="brand-mark"
      width="30"
      height="32"
      viewBox="0 0 32 34"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m3 10 13-7 13 7-13 7zM3 10v14l13 7 13-7V10M16 17v14M9 13.2l13-7M9 13v8l7 4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export function App() {
  const [mode, setMode] = useState<Mode>("Day");
  const [view, setView] = useState<View>({
    type: "overview",
    index: 0,
    revision: 0,
  });
  const [command, setCommand] = useState<Command | null>(null);
  const [panel, setPanel] = useState<"guide" | "settings" | null>(null);
  const [low, setLow] = useState(false),
    [ready, setReady] = useState(false),
    [full, setFull] = useState(false),
    [feedback, setFeedback] = useState("");
  const dialog = useRef<HTMLDialogElement>(null),
    fullscreenButton = useRef<HTMLButtonElement>(null);
  const showReady = useCallback(() => setReady(true), []);
  const select = useCallback((index: number) => {
    setPanel(null);
    setView((v) => ({ type: "building", index, revision: v.revision + 1 }));
  }, []);
  const go = (type: View["type"]) => {
    setPanel(null);
    setView((v) => ({ type, index: 0, revision: v.revision + 1 }));
  };
  const send = (type: Command["type"]) =>
    setCommand((c) => ({ type, revision: (c?.revision ?? 0) + 1 }));
  useEffect(() => {
    if (panel && !dialog.current?.open) dialog.current?.showModal();
    else if (!panel && dialog.current?.open) dialog.current.close();
  }, [panel]);
  useEffect(() => {
    const sync = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  async function toggleFull() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setFeedback("Fullscreen is unavailable in this browser.");
    }
  }
  const active = places[view.index],
    overview = view.type === "overview";
  return (
    <main
      className={"atlas theme-" + mode.toLowerCase()}
      data-ready={ready}
      data-view={view.type}
    >
      <header className="mast">
        <a
          className="brand"
          href="#overview"
          onClick={(e) => {
            e.preventDefault();
            go("overview");
          }}
          aria-label="Miniature Atlas overview"
        >
          <Mark />
          <span>Miniature Atlas</span>
        </a>
        <div className="mast-end">
          <button className="guide-link" onClick={() => setPanel("guide")}>
            <BookOpen size={16} />
            Field guide
          </button>
          <span className="vr" />
          <button
            className="icon plain"
            aria-label="Viewer settings"
            title="Viewer settings"
            onClick={() => setPanel("settings")}
          >
            <Settings2 size={18} />
          </button>
        </div>
      </header>
      <section className="exhibit" aria-label="Tokyo Miniature diorama">
        <div
          className={"viewer" + (overview ? "" : " closer")}
          tabIndex={0}
          role="region"
          aria-label="Model controls. Arrow keys orbit. Shift and arrows pan. Plus and minus zoom."
          onKeyDown={(e) => {
            const moves: Record<string, Command["type"]> = {
              ArrowLeft: e.shiftKey ? "panLeft" : "left",
              ArrowRight: e.shiftKey ? "panRight" : "right",
              ArrowUp: e.shiftKey ? "panUp" : "up",
              ArrowDown: e.shiftKey ? "panDown" : "down",
              "+": "zoomIn",
              "=": "zoomIn",
              "-": "zoomOut",
            };
            if (moves[e.key]) {
              e.preventDefault();
              send(moves[e.key]);
            }
          }}
        >
          <Suspense fallback={null}>
            <WorldScene
              mode={mode}
              low={low}
              view={view}
              command={command}
              onSelect={select}
              onReady={showReady}
            />
          </Suspense>
          {!ready && (
            <span className="loading" role="status">
              Opening the miniature…
            </span>
          )}
        </div>
        <div className="catalog-label">
          <span className="red-line" /> DIORAMA SERIES{" "}
          <span className="muted">/</span> 001
        </div>
        <aside
          className="intro"
          key={view.type === "building" ? view.index : view.type}
        >
          {overview ? (
            <Reveal>
              <h1>
                Tokyo
                <br />
                <em>Miniature</em>
                <span className="red-dot">.</span>
              </h1>
              <div className="japanese">
                <span className="seal" lang="ja">
                  東京
                </span>
                <span lang="ja">東京ミニチュア</span>
              </div>
              <p className="description">
                A little corner of Yanaka, Tokyo. Wander its quiet lanes, tiled
                rooftops, and neighborhood shops in miniature.
              </p>
              <button className="action" onClick={() => go("street")}>
                Street view <ArrowUpRight size={16} />
              </button>
            </Reveal>
          ) : (
            <>
              <button className="back" onClick={() => go("overview")}>
                <ArrowLeft size={14} /> Overview
              </button>
              <div className="detail-type">
                {view.type === "street"
                  ? "STREET VIEW"
                  : active.kind.toUpperCase()}
              </div>
              <h1 className="detail-title">
                {view.type === "street" ? "Shopping lane" : active.name}
                <span className="red-dot">.</span>
              </h1>
              <div className="japanese">
                <span className="seal" lang="ja">
                  谷中
                </span>
                <span lang="ja">
                  {view.type === "street" ? "谷中三丁目" : active.jp}
                </span>
              </div>
              <p className="description">
                {view.type === "street"
                  ? "Follow the shopfronts past Suzume Kissaten and Midori Mart. Select a building to read its field note."
                  : active.note}
              </p>
              <div className="place-nav">
                <button
                  className="icon"
                  aria-label="Previous building"
                  onClick={() => select((view.index + 5) % 6)}
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="mono">
                  {view.type === "street"
                    ? "FIELD NOTES"
                    : pad(view.index + 1) + " / 06"}
                </span>
                <button
                  className="icon"
                  aria-label="Next building"
                  onClick={() =>
                    select(view.type === "street" ? 0 : (view.index + 1) % 6)
                  }
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </>
          )}
        </aside>
        <div className="scene-id">
          <span className="live-dot" /> <span>LIVE MODEL</span>
        </div>
        <div className="light-controls">
          <div className="control-caption">TIME OF DAY</div>
          <div className="segments" role="group" aria-label="Time of day">
            {(["Day", "Sunset", "Night"] as const).map((item) => {
              const Icon = modeIcons[item];
              return (
                <button
                  key={item}
                  aria-pressed={mode === item}
                  onClick={() => setMode(item)}
                >
                  <Icon size={15} strokeWidth={1.6} />
                  {item}
                </button>
              );
            })}
          </div>
        </div>
        <div className="model-tools" role="group" aria-label="Camera controls">
          <button
            className="icon"
            title="Zoom out"
            aria-label="Zoom out"
            onClick={() => send("zoomOut")}
          >
            <Minus />
          </button>
          <button
            className="icon"
            title="Zoom in"
            aria-label="Zoom in"
            onClick={() => send("zoomIn")}
          >
            <Plus />
          </button>
          <span />
          <button
            className="icon"
            title="Reset camera"
            aria-label="Reset camera"
            onClick={() => go("overview")}
          >
            <RotateCcw />
          </button>
          <button
            ref={fullscreenButton}
            className="icon"
            title={full ? "Exit fullscreen" : "Fullscreen"}
            aria-label={full ? "Exit fullscreen" : "Fullscreen"}
            onClick={toggleFull}
          >
            {full ? <Focus /> : <Expand />}
          </button>
        </div>
        <div className="gesture">
          <MousePointer2 size={13} />
          <span className="desktop-hint">
            Drag to orbit <b>·</b> Scroll to zoom
          </span>
          <span className="touch-hint">
            Drag to orbit <b>·</b> Pinch to zoom
          </span>
        </div>
      </section>
      <footer>
        <div className="location">
          <LocateFixed size={15} />
          <strong>Yanaka</strong>
          <span className="footer-sep">/</span>
          <span>Taitō City, Tokyo</span>
        </div>
        <div className="coordinates">35°43′ N &nbsp; 139°46′ E</div>
        <div className="local-time">
          <span className="red-line" />
          {times[mode]} <span>JST</span>
        </div>
      </footer>
      <dialog
        ref={dialog}
        onCancel={() => setPanel(null)}
        onClose={() => setPanel(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setPanel(null);
        }}
        aria-labelledby="dialog-title"
      >
        <div className="sheet">
          <div className="sheet-top">
            <span className="mono">MINIATURE ATLAS</span>
            <button
              className="icon"
              aria-label="Close panel"
              onClick={() => setPanel(null)}
            >
              <X size={19} />
            </button>
          </div>
          {panel === "guide" ? (
            <>
              <h2 id="dialog-title">
                Field guide<span className="red-dot">.</span>
              </h2>
              <p className="sheet-copy">
                Six buildings from an imagined Yanaka block. Select one to step
                closer.
              </p>
              <div className="building-list">
                {places.map((p, i) => (
                  <button key={p.name} onClick={() => select(i)}>
                    <span className="track">{pad(i + 1)}</span>
                    <span>
                      <strong>{p.name}</strong>
                      <small>{p.kind}</small>
                    </span>
                    <ArrowUpRight size={17} />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <h2 id="dialog-title">
                Viewer settings<span className="red-dot">.</span>
              </h2>
              <h3>Render quality</h3>
              <div className="quality">
                {["High detail", "Low power"].map((q, i) => (
                  <button
                    key={q}
                    aria-pressed={low === Boolean(i)}
                    onClick={() => setLow(Boolean(i))}
                  >
                    {q}
                    {low === Boolean(i) && <Check size={15} />}
                  </button>
                ))}
              </div>
              <p className="sheet-copy">
                Low power reduces resolution, disables cast shadows, and pauses
                the breeze.
              </p>
              <h3>Navigation</h3>
              <dl>
                <dt>Orbit</dt>
                <dd>Drag or arrow keys</dd>
                <dt>Pan</dt>
                <dd>Right-drag, two fingers, or Shift + arrows</dd>
                <dt>Zoom</dt>
                <dd>Scroll, pinch, or + and − keys</dd>
              </dl>
              <p className="sheet-copy">
                For keyboard navigation, focus the model first.
              </p>
            </>
          )}
        </div>
      </dialog>
      {feedback && (
        <button className="notice" onClick={() => setFeedback("")}>
          {feedback} <X size={14} />
        </button>
      )}
    </main>
  );
}
