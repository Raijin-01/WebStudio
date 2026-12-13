import { useState } from "react";
import { ArrowUpRight, Radio } from "lucide-react";
const relays = [
  {
    code: "TYO",
    name: "Tokyo",
    x: 490,
    y: 135,
    latency: 8,
    link: "Seoul",
    role: "Primary compute",
  },
  {
    code: "BER",
    name: "Berlin",
    x: 282,
    y: 83,
    latency: 24,
    link: "Reykjavík",
    role: "Signal routing",
  },
  {
    code: "NYC",
    name: "New York",
    x: 137,
    y: 144,
    latency: 32,
    link: "Berlin",
    role: "Memory archive",
  },
  {
    code: "REK",
    name: "Reykjavík",
    x: 219,
    y: 54,
    latency: 19,
    link: "New York",
    role: "Thermal control",
  },
  {
    code: "SEL",
    name: "Seoul",
    x: 447,
    y: 111,
    latency: 11,
    link: "Tokyo",
    role: "Neural relay",
  },
];
const remote = [
  [59, 105],
  [96, 201],
  [170, 220],
  [195, 284],
  [274, 144],
  [318, 230],
  [362, 136],
  [386, 189],
  [472, 221],
  [516, 265],
  [346, 66],
  [430, 54],
  [558, 101],
  [245, 109],
];
export function Network() {
  const [index, select] = useState(0);
  const node = relays[index];
  return (
    <div className="network-layout">
      <div className="network-graph">
        <span className="plot-title">
          <Radio size={14} /> GLOBAL RELAY MAP
        </span>
        <svg viewBox="0 0 600 320" role="group" aria-label="Relay map">
          <defs>
            <pattern
              id="dots"
              width="12"
              height="12"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="1" cy="1" r=".85" fill="#523d43" />
            </pattern>
            <pattern
              id="land"
              width="4.5"
              height="4.5"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1.15" fill="#75616e" />
            </pattern>
          </defs>
          <rect width="600" height="320" fill="url(#dots)" />
          <g fill="url(#land)" aria-hidden="true">
            <path d="M23 84 40 68 75 66 91 54 113 57 131 50 146 57 136 72 152 79 165 65 185 78 175 98 151 107 145 131 133 144 118 148 112 163 100 157 95 167 116 179 133 182 142 193 130 194 108 185 88 176 75 154 58 149 53 136 45 121 49 99 37 91 24 96Z" />
            <path d="M140 182 162 184 170 194 195 206 207 216 197 234 179 246 174 262 160 273 153 293 146 282 151 252 146 236 134 220 130 202Z M158 49 174 32 204 24 215 34 208 53 191 70 173 72 170 58Z" />
            <path d="M245 111 261 99 266 89 281 85 274 75 286 56 299 47 290 72 301 79 319 69 326 53 355 52 375 46 391 53 410 47 424 57 446 49 468 58 478 48 498 62 530 66 550 79 528 89 532 99 508 104 498 117 479 118 470 137 448 134 441 149 427 153 424 174 412 177 396 159 388 161 381 181 370 173 360 150 343 147 335 157 324 146 316 131 301 123 292 129 283 119 270 118 264 111 247 120Z" />
            <path d="M258 124 285 124 297 136 312 139 323 159 337 163 326 183 324 205 311 215 299 238 285 244 280 223 270 204 274 188 262 178 247 178 238 162 246 143Z M335 203 338 199 340 210 334 221 330 219Z" />
            <path d="M431 183 449 188 459 198 441 195Z M463 180 475 171 482 187 474 194Z M472 227 487 215 505 215 518 204 524 219 539 231 540 249 523 258 508 245 483 250 470 243Z M553 248 562 241 555 263 545 272 541 265Z M488 114 496 107 490 125 482 134Z M213 56 224 51 228 57 219 61Z" />
          </g>
          {remote.map(([x, y], i) => (
            <g key={i}>
              <path
                d={
                  "M" +
                  x +
                  " " +
                  y +
                  " L" +
                  relays[i % 5].x +
                  " " +
                  relays[i % 5].y +
                  " L" +
                  remote[(i + 5) % remote.length].join(" ")
                }
                fill="none"
                stroke="#4b373e"
              />
              <circle cx={x} cy={y} r="2" fill="#8f7078" />
            </g>
          ))}
          {relays.map((n, i) => (
            <g key={n.code}>
              <path
                className={index !== i ? "signal-path" : ""}
                d={
                  "M" +
                  node.x +
                  " " +
                  node.y +
                  " Q" +
                  (node.x + n.x) / 2 +
                  " " +
                  (Math.min(node.y, n.y) - 45) +
                  " " +
                  n.x +
                  " " +
                  n.y
                }
                stroke="#ef4859"
                strokeWidth="1.4"
                fill="none"
              />
              <g className="relay-hit" onClick={() => select(i)}>
                <circle cx={n.x} cy={n.y} r="16" fill="transparent" />
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={index === i ? 10 : 6}
                  fill="#1b0b0e"
                  stroke={index === i ? "#ff4d5d" : "#a83c48"}
                />
                <circle cx={n.x} cy={n.y} r="2.6" fill="#ff4f61" />
                <text
                  x={n.x + 10}
                  y={n.y + 17}
                  fill="#e0cdd1"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {n.code}
                </text>
              </g>
            </g>
          ))}
        </svg>
      </div>
      <div className="node-detail">
        <span className="micro">ACTIVE ENDPOINT</span>
        <h3>
          {node.name}
          <i>.</i>
        </h3>
        <p>{node.role}</p>
        <dl>
          <div>
            <dt>Round trip</dt>
            <dd>{node.latency} ms</dd>
          </div>
          <div>
            <dt>Paired relay</dt>
            <dd>{node.link}</dd>
          </div>
        </dl>
        <div className="node-switch" aria-label="Select network relay">
          {relays.map((n, i) => (
            <button
              key={n.code}
              aria-pressed={index === i}
              onClick={() => select(i)}
            >
              {n.code}
            </button>
          ))}
        </div>
        <span className="node-id">
          <ArrowUpRight size={13} /> ROUTE {node.code} / NX–01
        </span>
      </div>
    </div>
  );
}
