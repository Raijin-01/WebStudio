import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  Box,
  ChevronRight,
  Cpu,
  Layers3,
  Menu,
  Power,
  Scan,
  SlidersHorizontal,
  Terminal as TerminalIcon,
  X,
  Zap,
} from "lucide-react";
import { useReducedMotion } from "@webstudio/ui-components/preferences";
import { useSmoothScroll } from "@webstudio/animations";
import { gsap } from "gsap";
import { Instrument } from "./Instrument";
import { Network } from "./Network";
import { Terminal } from "./Terminal";

const chapters = [
  ["interface", "Interface"],
  ["systems", "Systems"],
  ["network", "Network"],
  ["access", "Access"],
];
function Mark() {
  return (
    <svg className="brand-mark" viewBox="0 0 48 34" aria-hidden="true">
      <path
        fill="currentColor"
        d="M0 31 12 3h9L9 31zm14 0L26 3h8l4 12 6-12h4L36 31h-7l-4-13-6 13z"
      />
    </svg>
  );
}
function Brand() {
  return (
    <a className="brand" href="#interface" aria-label="NEON 2077 home">
      <Mark />
      <b>NEON</b>
      <em>/</em>
      <span>2077</span>
    </a>
  );
}
function SectionHead({
  num,
  title,
  name,
}: {
  num: string;
  title: string;
  name: string;
}) {
  return (
    <div className="section-head">
      <div className="section-kicker">
        <span className="red-line" />
        {num} <span>/</span> {name}
      </div>
      <h2>
        {title}
        <i>.</i>
      </h2>
    </div>
  );
}
function Wave({ pulse }: { pulse: boolean }) {
  const d = Array.from({ length: 132 }, (_, i) => {
    const envelope =
      0.17 + 0.81 * Math.pow(Math.max(0, Math.sin(i * 0.066)), 4);
    const y = 11 + Math.sin(i * 0.99) * Math.cos(i * 0.21) * 10 * envelope;
    return (i ? "L" : "M") + i + " " + y.toFixed(1);
  }).join(" ");
  return (
    <svg
      className={"wave " + (pulse ? "wave-active" : "")}
      viewBox="0 0 132 22"
      aria-hidden="true"
    >
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}
function Systems({ low, reduced }: { low: boolean; reduced: boolean }) {
  const ref = useRef<HTMLElement>(null),
    [scroll, setScroll] = useState(0.48),
    [manual, setManual] = useState<number | null>(null);
  useEffect(() => {
    if (reduced) return;
    const measure = () => {
      const r = ref.current!.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight)
        setScroll(
          Math.max(
            0,
            Math.min(1, (innerHeight - r.top) / (innerHeight + r.height)),
          ),
        );
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [reduced]);
  const amount = manual ?? (reduced ? 0.66 : scroll);
  return (
    <section
      className="chapter systems"
      id="systems"
      ref={ref}
      aria-labelledby="systems-title"
    >
      <div className="chapter-inner">
        <div className="section-row">
          <div id="systems-title">
            <SectionHead
              num="02"
              title="Cybernetic systems"
              name="ENGINEERING"
            />
          </div>
          <div className="figure-id">
            <Layers3 size={14} /> ASSEMBLY EXPLORER
          </div>
        </div>
        <div className="systems-layout">
          <div className="cutaway">
            <span className="plot-title">
              <Scan size={14} /> AXIAL SECTION
            </span>
            <Instrument
              low={low}
              reduced={reduced}
              scattered={false}
              pulse={0}
              cutaway={amount}
            />
            <span className="figure-scale">NX—01 &nbsp; / &nbsp; FIG. 02</span>
          </div>
          <div className="systems-details">
            <span className="micro">NX–01 / COMPONENT INDEX</span>
            <h3>Inside the core.</h3>
            <p>
              Four concentric assemblies house a single optical reactor. Scroll
              to separate the layers or adjust the section by hand.
            </p>
            <ol>
              {[
                "Armoured exoshell",
                "Kinetic collar",
                "Induction ring",
                "Optical reactor",
              ].map((s, i) => (
                <li key={s}>
                  <span>0{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
            <label className="slider-label" htmlFor="separation">
              Assembly separation <b>{Math.round(amount * 100)}%</b>
            </label>
            <input
              id="separation"
              type="range"
              min="0"
              max="100"
              value={Math.round(amount * 100)}
              onChange={(e) => setManual(+e.target.value / 100)}
            />
            {manual !== null && (
              <button className="text-btn" onClick={() => setManual(null)}>
                Restore {reduced ? "preset" : "scroll control"}{" "}
                <ArrowDownRight size={13} />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
export function App() {
  const prefersReduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const reduced = prefersReduced || paused;
  useSmoothScroll(!paused);
  const [low, setLow] = useState(() => {
      try {
        const pref = localStorage.getItem("neon-rendering");
        return pref ? pref === "low" : matchMedia("(max-width:700px)").matches;
      } catch {
        return false;
      }
    }),
    [scattered, setScattered] = useState(false),
    [pulse, setPulse] = useState(0),
    [firing, setFiring] = useState(false),
    [active, setActive] = useState("interface"),
    [menu, setMenu] = useState(false);
  const signal = useRef<HTMLDivElement>(null),
    menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    try {
      localStorage.setItem("neon-rendering", low ? "low" : "high");
    } catch {
      /* Session preference still applies. */
    }
  }, [low]);
  useEffect(() => {
    const sync = () => {
      let section = "interface";
      for (const [id] of chapters) {
        if (
          (document.getElementById(id)?.getBoundingClientRect().top ??
            Infinity) <
          innerHeight * 0.48
        )
          section = id;
      }
      setActive(section);
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);
  useEffect(() => {
    if (!pulse) return;
    const timer = window.setTimeout(() => setFiring(false), 1300);
    return () => clearTimeout(timer);
  }, [pulse]);
  useEffect(() => {
    if (!menu) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [menu]);
  function fire() {
    setPulse((p) => p + 1);
    setFiring(true);
    if (!reduced && signal.current)
      gsap.fromTo(
        signal.current,
        { opacity: 0.6, scale: 0.78 },
        {
          opacity: 0,
          scale: 1.2,
          duration: 1.2,
          ease: "power2.out",
          overwrite: true,
        },
      );
  }
  return (
    <>
      <a className="skip" href="#hero-title">
        Skip to interface
      </a>
      <header>
        <div className="header-inner">
          <Brand />
          <nav
            className={menu ? "primary-nav nav-open" : "primary-nav"}
            aria-label="Research divisions"
          >
            {chapters.slice(0, 3).map(([id, name]) => (
              <a
                key={id}
                aria-current={active === id ? "location" : undefined}
                href={"#" + id}
                onClick={() => setMenu(false)}
              >
                {name}
              </a>
            ))}
          </nav>
          <div className="header-end">
            <a
              className="terminal-link"
              href="#access"
              onClick={() => setMenu(false)}
            >
              <TerminalIcon size={14} />
              <span>Terminal</span>
              <ArrowUpRight size={13} />
            </a>
            <button
              className="menu-toggle"
              aria-label={menu ? "Close navigation" : "Open navigation"}
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
              ref={menuButton}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main data-motion={reduced ? "still" : "live"}>
        <section id="interface" className="hero" aria-labelledby="hero-title">
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-inner">
            <div className="hero-copy">
              <div className="hero-kicker">
                <i className="signal-bars" /> NEON DYNAMICS <span>/</span>{" "}
                R&amp;D DIVISION
              </div>
              <h1 id="hero-title">
                Neural
                <br />
                interface<i>.</i>
              </h1>
              <div className="description-rule" aria-hidden="true">
                <b />
                <span />
              </div>
              <p>
                An experimental intelligence housed in a kinetic shell. Interact
                with the core to manipulate its energy state.
              </p>
              <div className="hero-actions">
                <button className="primary-action" onClick={fire}>
                  <Zap size={16} fill="currentColor" />
                  {firing ? "Pulsing" : "Emit pulse"}
                  <ArrowUpRight size={15} />
                </button>
                <button
                  className="secondary-action"
                  onClick={() => setScattered(!scattered)}
                >
                  <Box size={16} />
                  {scattered ? "Reassemble" : "Disassemble"}
                </button>
              </div>
            </div>
            <div className="hero-art">
              <div className="pulse-aura" ref={signal} />
              <Instrument
                low={low}
                reduced={reduced}
                scattered={scattered}
                pulse={pulse}
                onToggle={() => setScattered(!scattered)}
                onMotion={
                  prefersReduced ? undefined : () => setPaused((p) => !p)
                }
              />
            </div>
            <div className="hero-bottom">
              <a href="#systems">
                <span className="scroll-icon">
                  <ArrowDown size={12} />
                </span>{" "}
                Scroll to explore
              </a>
              <span className="chapter-indicator">
                <b>01</b>
                <i />
                <i />
                <i />
                <i />
                <span>04</span>
              </span>
            </div>
          </div>
        </section>
        <div className="telemetry-wrap">
          <div className="telemetry">
            <div className="metric">
              <Cpu />
              <div>
                <small>CORE STATUS</small>
                <b className="online">
                  <i />
                  {scattered ? "DISPERSED" : "ONLINE"}
                </b>
              </div>
            </div>
            <div className="metric">
              <Activity />
              <div>
                <small>NEURAL ACTIVITY</small>
                <Wave pulse={firing} />
              </div>
            </div>
            <div className="metric">
              <Power />
              <div>
                <small>ENERGY OUTPUT</small>
                <b>
                  {firing ? "96.8" : scattered ? "31.2" : "84.6"} <em>TW</em>
                </b>
              </div>
            </div>
            <button
              className="quality"
              onClick={() => setLow(!low)}
              aria-label={
                "Rendering quality: " +
                (low ? "low" : "high") +
                ". Toggle quality."
              }
              aria-pressed={low}
            >
              <SlidersHorizontal size={15} />
              <span>
                Render quality <b>{low ? "Low" : "High"}</b>
              </span>
              <ChevronRight size={12} />
            </button>
          </div>
        </div>
        <Systems low={low} reduced={reduced} />
        <section className="chapter network" id="network">
          <div className="chapter-inner">
            <div className="section-row">
              <SectionHead
                num="03"
                title="Digital network"
                name="COMMUNICATIONS"
              />
              <div className="figure-id">
                <Activity size={14} /> 05 RELAYS ONLINE
              </div>
            </div>
            <Network />
          </div>
        </section>
        <section className="chapter access" id="access">
          <div className="chapter-inner access-layout">
            <div>
              <SectionHead num="04" title="System access" name="OPERATIONS" />
              <p className="access-intro">
                Query core telemetry and inspect the relay network through the
                NEON.OS command interface.
              </p>
            </div>
            <Terminal scattered={scattered} />
          </div>
        </section>
      </main>
      <footer>
        <Brand />
        <span>NEON DYNAMICS © 2077</span>
        <a href="#interface">
          Back to interface <ArrowUpRight size={14} />
        </a>
      </footer>
      <span className="sr-only" role="status">
        {firing
          ? "Energy pulse emitted."
          : scattered
            ? "Core dispersed."
            : "Core assembled."}
      </span>
    </>
  );
}
