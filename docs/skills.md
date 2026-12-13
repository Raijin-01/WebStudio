# WebStudio skills

WebStudio has 26 design and frontend skills in this inventory. Invoke one with `$<name>`, or describe work matching its activation conditions. Three upstream skills are global to this machine. The remaining 23 live in the project.

## Existing global skills

Each location is relative to `C:/Users/bibek/.codex/skills/`. The directory name is the activation name. Commits identify verified upstream content and need not be the original installation date.

| Name and directory | Purpose and activation conditions                                                           | License    | Verified upstream revision                                                                                                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `frontend-design`  | Establish visual direction, typography and layout when building or reshaping UI.            | Apache-2.0 | Exact file match. [Anthropic](https://github.com/anthropics/skills/tree/6e83444ffacecd38b93d1be8381967de84a427f6/skills/frontend-design)                                                                   |
| `impeccable`       | Audit, critique or polish an existing interface, or develop a visual system.                | Apache-2.0 | Version 4.12.1, upstream file contents matched after normalizing line endings. [Impeccable](https://github.com/pbakaus/impeccable/tree/4192acd317acc338a5e2a931eec6ba483af81698/.agents/skills/impeccable) |
| `ui-ux-pro-max`    | Search local style, accessibility, chart and stack guidance when designing or reviewing UI. | MIT        | Exact file match. [Next Level Builder](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/a45cc5703bdfaa7899fa09143892b563eb1c7ccc/.claude/skills/ui-ux-pro-max)                                 |

## Upstream project skills

Each name below is its directory under `.agents/skills/`. All upstream skill files matched the pinned commits byte for byte. Each directory also contains its publisher's MIT license notice.

**Taste Skill** is installed as `design-taste-frontend`, version 2.5.1 at commit `952435f63acece7d2fcb4b4d3c1786c1c43603e0`. Activate it for art direction, visual redesign or browser-based review of a website. The publisher's website identifies the repository. [Publisher](https://tasteskill.dev/) · [Official source](https://github.com/Leonxlnx/taste-skill/tree/952435f63acece7d2fcb4b4d3c1786c1c43603e0/skills/taste-skill)

**Emil Kowalski’s web animation and design engineering skills** all use commit `f2a50de0df80919bea4a498af1c7d2b38bce5ebf` and the MIT license. The selection covers web motion implementation, interaction design and review. [Publisher](https://emilkowal.ski/skill) · [Official source](https://github.com/emilkowalski/skills/tree/f2a50de0df80919bea4a498af1c7d2b38bce5ebf/skills)

| Name and directory             | Purpose and activation conditions                                                 |
| ------------------------------ | --------------------------------------------------------------------------------- |
| `emil-design-eng`              | Review component polish, feedback and interaction details.                        |
| `animate`                      | Implement a new transition or component animation.                                |
| `review-animations`            | Critique the timing, easing and behavior of existing motion.                      |
| `improve-animations`           | Audit motion across a codebase and plan improvements.                             |
| `find-animation-opportunities` | Identify where motion would help users understand a change.                       |
| `remove-animations`            | Identify and remove transitions that add delay or distraction.                    |
| `choreograph`                  | Coordinate several elements that move together.                                   |
| `animation-performance`        | Investigate dropped frames or stuttering motion.                                  |
| `animation-vocabulary`         | Identify the term for an observed or desired effect.                              |
| `apple-design`                 | Apply Apple-style interaction, typography and fluid motion principles to the web. |
| `gestures`                     | Implement drag, swipe and interruptible touch interactions.                       |

## WebStudio-authored project skills

Each entry links to its installed instructions. Use a specialist directly for a focused request. Use the coordinator when decisions span specialties.

| Skill                                                                           | Responsibility and activation                                                                                                                                              |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [premium-web-design](../.agents/skills/premium-web-design/SKILL.md)             | Coordinate a WebStudio frontend brief spanning art direction and multiple implementation specialties, or choose which design skill should own a mixed request.             |
| [cinematic-3d](../.agents/skills/cinematic-3d/SKILL.md)                         | Build or refine an R3F product shot when material fidelity, studio lighting, controlled camera movement or the postprocessing pipeline determines the result.              |
| [particle-effects](../.agents/skills/particle-effects/SKILL.md)                 | Implement GPU-driven point clouds when a model or image must disintegrate, reassemble, morph or react to a pointer.                                                        |
| [physics-animation](../.agents/skills/physics-animation/SKILL.md)               | Simulate colliding, draggable bodies when gravity, mass, inertia, constraints or release momentum must affect a 2D or 3D interface.                                        |
| [shader-effects](../.agents/skills/shader-effects/SKILL.md)                     | Author or debug GLSL materials when surface appearance needs procedural noise, liquid-metal highlights, distortion or screen-space refraction.                             |
| [scroll-storytelling](../.agents/skills/scroll-storytelling/SKILL.md)           | Build scroll-scrubbed chapters, pinned reveals or camera paths when document position must control a narrative through GSAP ScrollTrigger and optionally Lenis.            |
| [interactive-3d-worlds](../.agents/skills/interactive-3d-worlds/SKILL.md)       | Construct navigable R3F environments such as miniature cities and isometric scenes when picking, camera controls, character movement or world streaming matters.           |
| [infinite-canvas](../.agents/skills/infinite-canvas/SKILL.md)                   | Build a pannable, zoomable 2D gallery or spatial workspace when many scene items must remain navigable and affordable to render.                                           |
| [professional-dashboard](../.agents/skills/professional-dashboard/SKILL.md)     | Implement data-dense analytics screens when chart semantics, React Flow graphs, filter synchronization or responsive application layout drives the work.                   |
| [visual-review](../.agents/skills/visual-review/SKILL.md)                       | Inspect a running interface across viewports and states, diagnose screenshot regressions, or establish repeatable visual checks with the installed Playwright test runner. |
| [performance-optimization](../.agents/skills/performance-optimization/SKILL.md) | Diagnose frontend bottlenecks that need measurements of Three.js frame cost, GPU fill, draw submission, memory, asset loading or Core Web Vitals.                          |

The upstream design skills own art direction and critique. The WebStudio specialists own implementation and verification. For example, `gestures` handles the feel of a drag while `physics-animation` handles collision and velocity handoff. `animation-performance` covers UI motion jank while `performance-optimization` measures rendering, loading and page responsiveness. `visual-review` reproduces layout failures and compares screenshots, complementing Taste and Impeccable's design reviews.

All 11 WebStudio skills passed skill-creator's frontmatter and scaffold validator. A refreshed Codex inventory returned all 26 skills as enabled at their expected paths. In a read-only routing trial, the coordinator selected `infinite-canvas` for a gallery with cursor-zoom drift and skipped keyboard focus, and identified separate checks for both defects.

## Upstream compatibility and inspection

- All 15 manifests passed YAML parsing and name and description checks. Codex returned their expected paths in a refreshed `skills/list` response. This verifies discovery. Runtime behavior of third-party helpers was assessed by static inspection only.
- Frontend Design and the selected Emil skills consist of instructions and references. Impeccable includes a Windows launcher that can fetch a checksum-verified engine on first use. UI/UX Pro Max's local search uses Python 3 and the standard library. Resolve its documented `scripts/search.py` relative to the installed skill directory.
- Taste bundles Node scripts, design assets and browser checks. Its documentation calls for Node 22+ and Chromium, Chrome or Edge. FFmpeg is optional. Some helpers fetch assets or launch local browser processes. Its declared Stop hook uses Claude-specific environment variables and POSIX shell syntax. Automatic hook execution in Codex on Windows is unverified. Asset-specific credits and licenses accompany the bundled material.
- Project installs used the built-in skill-installer at pinned Git revisions. Installation required no paid dependency, npm package, plugin or MCP server. Workspace lint and formatting exclude the vendored skill directory so those tools preserve upstream files.

## Phase 10 discovery refresh

A forced local Codex `skills/list` refresh on December 3, 2026 returned all 26 inventory skills enabled, including UI/UX Pro Max, without changing upstream files. Its Python search returned a local UX result. The earlier omission is consistent with a stale chat catalog; refresh/reopen the chat if activation remains unavailable. The live inventory reported malformed frontmatter in three unrelated global skills (flask-sqlite-api, frontend-craft and qa-seam-audit), outside this inventory; these were left untouched. See [audit details and routing trials](setup-report.md).
