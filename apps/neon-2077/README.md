# NEON / 2077

An interactive research exhibit for NEON Dynamics, a fictional technology corporation. Visitors can operate the NX–01 reactor, inspect its four mechanical assemblies, select a relay and query the system. Built from WebStudio’s `interactive-3d` starter with React, TypeScript and Vite.

## Run locally

From the WebStudio repository root, start the development server with this command.

```sh
npm run dev --workspace apps/neon-2077
```

To reproduce the production preview used for verification, run the following commands. The second command serves the build on loopback.

```sh
npm run build --workspace apps/neon-2077
npm run preview --workspace apps/neon-2077 -- --host 127.0.0.1 --port 4190 --strictPort
```

The independently deployable output is `apps/neon-2077/dist/`. All runtime assets ship locally.

## Operating the exhibit

| Section            | Interaction                                                                                                                                                                                                                                                                               |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Neural Interface   | Move the pointer or drag horizontally on touch to orbit. Focus the specimen and use the arrow keys to rotate. Click, tap, press Enter or use the labelled button to disassemble and reassemble. Emit Pulse sends a wave through the scene and briefly raises the displayed energy output. |
| Cybernetic Systems | Scrolling separates the exoshell, collar, induction ring and optical reactor along their shared axis. The range input gives direct control, including keyboard Home and End. Restore scroll control returns the assembly to its scroll position.                                          |
| Digital Network    | Select a node on the atlas or use its three-letter button. The selected endpoint updates the routes, city, relay role and fictional round-trip latency.                                                                                                                                   |
| System Access      | Run `help`, `status`, `specs`, `nodes`, `whoami` or `clear` by keyboard or the command buttons. The status command reads the core’s current assembly state. Up and Down recall session commands. All commands execute as a local predefined lookup.                                       |

The live-view control pauses and resumes motion. A reduced-motion preference selects stationary poses, immediate state changes and native scrolling. Render quality defaults to Low on narrow screens and persists locally after selection. A browser without WebGL displays locally rendered assembled, dispersed and exploded views.

## Design and rendering

The prototype instrument uses near-black enamel, crimson light, italic Barlow Condensed headings and monospaced instrument labels. The hero spans a single specimen field. The component index, relay atlas and terminal each use a layout suited to their interaction.

- The reactor uses generated lathed panels, split gimbal arcs, fasteners, vents, an etched plate texture and four independently rotating assemblies. Merging geometry by finish keeps the assembled hero to 28 draw calls. Procedural reflection lighting gives the armour highlights that change with its orientation. [Three.js environment mapping reference](https://threejs.org/examples/webgl_materials_envmaps.html)
- Custom GLSL shades the optical reactor. Area-weighted surface sampling and stable per-layer angles keep the GPU point cloud registered to the rotating hardware. The glow uses an additive optical sprite and an expanding wave.
- Scroll progress controls the axial distance between assemblies. This applies the catalog’s scrubbed-progress interaction to the mechanical cutaway. WebStudio’s Lenis integration handles scrolling, and GSAP handles the pulse envelope. [Scroll progress reference](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)
- The app reuses WebStudio’s scene boundary, reduced-motion hook, particle material and smooth-scroll integration. The renderer loads separately from the interface. Offscreen scenes stop requesting animation frames.

## Screenshots

| Section            | Desktop · 1440 × 900                      | Tablet · 820 × 1180                     | Mobile · 390 × 844                      |
| ------------------ | ----------------------------------------- | --------------------------------------- | --------------------------------------- |
| Neural Interface   | [Desktop](evidence/desktop-interface.png) | [Tablet](evidence/tablet-interface.png) | [Mobile](evidence/mobile-interface.png) |
| Cybernetic Systems | [Desktop](evidence/desktop-systems.png)   | [Tablet](evidence/tablet-systems.png)   | [Mobile](evidence/mobile-systems.png)   |
| Digital Network    | [Desktop](evidence/desktop-network.png)   | [Tablet](evidence/tablet-network.png)   | [Mobile](evidence/mobile-network.png)   |
| System Access      | [Desktop](evidence/desktop-access.png)    | [Tablet](evidence/tablet-access.png)    | [Mobile](evidence/mobile-access.png)    |

The hero captures show a live viewport at DPR 1. Later sections use full section captures with reduced motion for a repeatable pose. Two extra desktop captures show the transient reactor states. [Dispersed reactor](evidence/desktop-dispersed.png) · [Energy pulse](evidence/desktop-pulse.png)

Screenshot review led to a split outer yoke for a stronger silhouette, a softer optical glow, touch-specific instructions, a more compact tablet hero and a dotted geographical backdrop for the relay routes.

## Verification

On December 3, 2026, the app production build, workspace TypeScript check and ESLint passed. All seven Vitest tests and all twelve existing WebStudio Playwright tests passed. The site-specific run completed nineteen grouped checks, with zero captured runtime errors or failed HTTP responses. [Machine-readable results](evidence/verification.json)

With the local production preview running, reproduce the site checks and captures with this command.

```sh
node apps/neon-2077/qa/verify.mjs http://127.0.0.1:4190/
```

The site suite covers pointer and keyboard orbit, touch dragging, reversible and interrupted particle transitions, motion pause, pulses, quality persistence, offscreen rendering, scroll control, all five network endpoints, terminal commands and history, mobile navigation, 320 px reflow and WebGL fallback. Playwright MCP was used for live inspection, and Chrome DevTools MCP inspected console output, network requests and a cold-load trace.

## Performance

Headless Chrome 158.0.8127.89 on Windows reported an NVIDIA GeForce RTX 5070 through ANGLE/D3D11. The browser and renderer frame counters were sampled for three seconds per preset at a 1440 × 900 viewport and DPR 1.

| Assembled hero                         |      High |       Low |
| -------------------------------------- | --------: | --------: |
| Render buffer                          | 759 × 551 | 622 × 452 |
| Triangles                              |    47,268 |    30,120 |
| Draw calls                             |        28 |        28 |
| Available dispersion particles         |    10,500 |     3,200 |
| Median browser frame interval          |   10.0 ms |   10.0 ms |
| 95th percentile browser frame interval |   10.1 ms |   10.1 ms |

Chrome DevTools measured **156 ms LCP** and **0.00 CLS** on a local cold reload with cache bypassed, 1× CPU and no network throttling. The initial JavaScript measured 113.35 kB gzip. The lazy scene and renderer chunk measured 250.18 kB gzip and 939.12 kB minified, which triggers Vite’s 500 kB advisory.

These timings describe the local test machine. Mobile and tablet checks used Chromium viewport and touch emulation. Physical mobile GPUs, Safari, Firefox and screen-reader speech output remain unverified. The console reported an upstream Three.js `Clock` deprecation from the renderer stack.

## Asset provenance

The NEON mark, reactor geometry, plate etching, light maps, reticle, atlas paths, telemetry graphics and shader effects are original project artwork. Runtime geometry and textures are generated from the app source. The three WebP fallback images were rendered from that same model with the local poster-generation script. Verification screenshots are local browser captures. [Asset registry](../../assets/registry.csv)

Barlow Condensed Black Italic is copyright 2017 The Barlow Project Authors. The site ships a 14.26 kB WOFF2 subset and the SIL Open Font License 1.1. Vite emits bundled library and icon notices in `third-party-licenses.md` in the production output. [Font source](https://github.com/google/fonts/tree/main/ofl/barlowcondensed) · [Shipped font license](public/fonts/OFL.txt)
