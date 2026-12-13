import { useEffect, useRef, useState } from "react";
import { CornerDownLeft, TerminalSquare } from "lucide-react";
export const replies: Record<string, string> = {
  help: "help · status · specs · nodes · whoami · clear",
  specs: "NX–01 / 4 coaxial assemblies / optical reactor / titanium composite.",
  nodes:
    "TYO Tokyo  ·  BER Berlin  ·  NYC New York  ·  REK Reykjavík  ·  SEL Seoul",
  whoami: "Visitor session / research observer / read-only clearance.",
};
export function Terminal({ scattered }: { scattered: boolean }) {
  const [lines, setLines] = useState<{ cmd: string; out: string }[]>([]),
    [value, setValue] = useState("");
  const log = useRef<HTMLDivElement>(null),
    input = useRef<HTMLInputElement>(null),
    history = useRef<string[]>([]),
    cursor = useRef(0);
  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    history.current.push(cmd);
    cursor.current = history.current.length;
    if (cmd === "clear") setLines([]);
    else
      setLines((l) => [
        ...l.slice(-29),
        {
          cmd,
          out:
            cmd === "status"
              ? "Core " +
                (scattered ? "dispersed" : "assembled") +
                " / network online / all five relays available."
              : Object.hasOwn(replies, cmd)
                ? replies[cmd]
                : "Unknown command. Enter help for the command list.",
        },
      ]);
    setValue("");
    input.current?.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [lines]);
  return (
    <div className="terminal-shell">
      <div className="terminal-head">
        <span>
          <TerminalSquare size={16} /> NEON.OS / TERMINAL
        </span>
        <span className="connected">
          <i />
          CONNECTED
        </span>
      </div>
      <div
        className="terminal-log"
        ref={log}
        role="log"
        aria-label="Terminal output"
        data-lenis-prevent=""
      >
        <p className="boot">NEON.OS v20.77</p>
        <p>
          Observer session established. Type <strong>help</strong> to list
          commands.
        </p>
        {lines.map((l, i) => (
          <div key={i}>
            <p className="command-line">❯ {l.cmd}</p>
            <p>{l.out}</p>
          </div>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(value);
        }}
      >
        <label htmlFor="command">
          guest@neon <b>❯</b>
        </label>
        <input
          id="command"
          aria-label="Terminal command"
          ref={input}
          value={value}
          autoComplete="off"
          spellCheck={false}
          placeholder="Enter command"
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              cursor.current = Math.max(
                0,
                Math.min(
                  history.current.length,
                  cursor.current + (e.key === "ArrowUp" ? -1 : 1),
                ),
              );
              setValue(history.current[cursor.current] || "");
            }
          }}
        />
        <button aria-label="Run command">
          <CornerDownLeft size={16} />
        </button>
      </form>
      <div className="quick-commands">
        {["help", "status", "specs", "nodes", "whoami", "clear"].map((c) => (
          <button onClick={() => run(c)} key={c}>
            /{c}
          </button>
        ))}
      </div>
    </div>
  );
}
