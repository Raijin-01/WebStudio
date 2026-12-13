# WebStudio final setup audit — Phase 10

Audit date: December 3, 2026. **Status: Ready with non-critical limitations.**

The workspace supports independent website generation, development, type checking, production builds and browser testing. All nine temporary applications passed. Desktop Blender MCP passed a read-only scene query. Remaining optional account integration limitations are listed below. No benchmark website, paid resource, repository, database or deployment was created. Phase 11 has not started.

## Inventory and configuration

| Area            | Verified state                                                                                                                                                                                                                                                                         |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Root            | Private npm workspace, apps/* and packages/*; one root package-lock.json. Existing installation reused without installing/upgrading dependencies.                                                                                                                                      |
| Applications    | apps/ empty after audit cleanup.                                                                                                                                                                                                                                                       |
| Shared packages | Five private source-exporting packages: @webstudio/ui-components, @webstudio/animations, @webstudio/physics, @webstudio/shaders, @webstudio/three-d-components. Existing APIs and dependencies preserved.                                                                              |
| Starters        | Eight specialized modes plus blank: cinematic-product, interactive-3d, creative-editorial, professional-dashboard, particle-effects, physics-interaction, infinite-canvas, immersive-3d-world, blank. Each has source, HTML, manifest, Vite/TypeScript configuration and README.       |
| Generator       | scripts/create-site.mjs, invoked through create:site. All nine modes generated successfully. Existing destination, traversal, unsupported mode and Windows-name input rejected. Source review confirms realpath containment, non-overwriting destination creation and failure cleanup. |
| Configuration   | Root Vite, TypeScript, ESLint, Prettier, Vitest and Playwright configuration; project MCP configuration retained.                                                                                                                                                                      |
| Documentation   | README, AGENTS, library/component/template/skill/plugin guides, Phase 9 report, asset workflow and design reference catalog. Historical verification dates remain historical.                                                                                                          |
| Assets          | models, textures, hdri, fonts, images, videos and generated categories; registry has its header and zero project assets. Procedural test geometry requires no third-party download.                                                                                                    |
| References      | Catalog documents 14 design styles and 26 resources, with intended use and license cautions. Internal references reviewed; all external catalog sites were not revalidated in this phase.                                                                                              |
| Git             | Initialized on master, no commits or remote. Existing setup files untracked. core.autocrlf and core.ignorecase true. Ignore probes confirm secrets, cache, dependencies and app dist are excluded, while .env.example is allowed.                                                      |
| Libraries       | Full version/ownership inventory remains in libraries.md. Root development tools and shared runtime libraries retained; npm ls --all reported no dependency problems.                                                                                                                  |

## Code, generation and browser checks

| Check                        | Result                                                                                                                                                                                                                                                    |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript                   | Root/shared program passed; all nine generated apps passed their explicit typecheck scripts.                                                                                                                                                              |
| Workspace-wide app checks    | Fixed root typecheck to run tsc -p tsconfig.json followed by npm run typecheck --workspaces --if-present. An intentional string-to-number error in the temporary blank app caused root exit 2 / TS2322. Error file removed.                               |
| ESLint / Prettier            | Passed; final changed documentation and HTML formatted and checked.                                                                                                                                                                                       |
| Unit tests                   | 7 passed across 2 files.                                                                                                                                                                                                                                  |
| Production builds            | All nine generated apps built independently through npm workspace scripts, each into its own dist. Final builds repeated after the HTML fix. Browser tests also built all nine template sources.                                                          |
| Development servers          | Each generated app served through Vite's development server; its h1 loaded in installed Chrome.                                                                                                                                                           |
| Playwright                   | All 12 tests passed; final run 13.8 seconds. Includes GLB/HDR loading, frame samples, live reduced-motion switching, WebGL fallback, shaders, particles, physics, keyboard interactions and narrow layouts.                                               |
| Responsive probes            | All nine production previews checked at 1440×900, 768×1024 and 375×812; no document overflow or page exceptions.                                                                                                                                          |
| npm compatibility            | npm ls --all reported no problems before temporary app creation. No temporary workspace linking or lockfile mutation was needed to execute apps against the existing shared installation.                                                                 |
| npm security audit           | Registry response: zero known vulnerabilities (647 dependency entries); no audit fix or upgrade performed.                                                                                                                                                |
| Initial environment failures | Sandboxed browser run searched a redirected cache and could not find Chromium. Sandboxed audit failed DNS resolution. Authorized outside-sandbox runs used the existing browser installation and registry successfully. No download/reinstall was needed. |

The root TypeScript include list intentionally stays focused on shared/config/test code. App-local tsconfig files maintain independent boundaries. Every starter already had a typecheck script; the missing piece was orchestration at the root. Workspaces without that script are skipped, so future custom apps must preserve the explicit script contract.

Representative screenshot captures included cinematic-product, professional-dashboard and infinite-canvas at all three widths. Visual inspection of the wide product scene, mobile dashboard and tablet canvas showed legible hierarchy, aligned controls, readable table columns and a contained spatial board. These are deliberately minimal working foundations, not finished premium websites. Captures were deleted after inspection as requested.

The existing interaction suite tests keyboard focus and dialogs, dashboard filtering/mobile navigation, canvas pan/zoom/reset, shader output changes, reversible particles, physics dragging/collisions and reduced-motion placement. It is representative coverage, not proof of full WCAG compliance, screen-reader compatibility or every touch/browser/device combination.

## Skills: discovery, metadata and routing

All 26 inventory skills returned enabled at their expected paths in a forced Codex app-server skills/list refresh. Codex accepted their metadata. Explicit local Markdown support links resolved. Installed upstream license notices and documented pinned provenance were reviewed; no third-party skill was rewritten. Full remote byte-for-byte provenance comparisons from earlier phases were not repeated.

Project skills (23): animate, animation-performance, animation-vocabulary, apple-design, choreograph, cinematic-3d, design-taste-frontend, emil-design-eng, find-animation-opportunities, gestures, improve-animations, infinite-canvas, interactive-3d-worlds, particle-effects, performance-optimization, physics-animation, premium-web-design, professional-dashboard, remove-animations, review-animations, scroll-storytelling, shader-effects, visual-review.

Global skills (3): frontend-design, impeccable, ui-ux-pro-max.

UI/UX Pro Max's SKILL.md, scripts/search.py and supporting local data are present. Its search returned an accessibility result. No disable rule for it was found. Fresh discovery succeeded without file changes: the earlier missing entry is consistent with stale chat/catalog state, not invalid metadata. The exact desktop catalog caching cause is not established. Refresh or reopen a chat if its injected list remains stale.

Three unrelated global skills (flask-sqlite-api, frontend-craft, qa-seam-audit) produced missing-frontmatter errors. They are outside the 26-skill inventory and were not modified.

Representative routing trials were instruction-level selections against the coordinator and specialist descriptions, not autonomous generated-site trials:

| Request                             | Selected owners and acceptance focus                                                                                                                              |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cinematic 3D website                | premium-web-design → frontend-design + cinematic-3d; lighting, framing and camera ownership; visual-review for responsive evidence.                               |
| Particle disintegration             | particle-effects; stable source/target pairing and interrupted reversal; shader-effects only for custom material work.                                            |
| Physics interactions                | physics-animation for solver/collisions, gestures for pointer feel; keyboard alternatives and reduced motion.                                                     |
| Interactive Japanese miniature city | interactive-3d-worlds for district instancing, navigation and picking; art direction owns Japanese visual references, not the physics skill.                      |
| Professional dashboard              | professional-dashboard for data semantics/filtering, UI/UX Pro Max for chart/style guidance; visual-review for long labels and narrow layouts.                    |
| Infinite canvas                     | infinite-canvas for world coordinates, pointer-anchored zoom and culling; gestures only when input feel needs work.                                               |
| Scroll storytelling                 | scroll-storytelling owns chapter progress; cinematic-3d owns camera mapping when 3D is involved.                                                                  |
| Premium product showcase            | premium-web-design coordinates frontend-design or design-taste-frontend, then cinematic-3d only if justified; custom components may replace starter presentation. |

Overlap policy: user/task scope and AGENTS govern; one owner per decision; upstream art-direction guidance does not override workspace architecture, cost or accessibility rules. Specialist prescriptions such as PixiJS/Drei are options for relevant work, not reasons to replace functioning lighter implementations. Taste's Claude/POSIX hook remains unverified under Codex/Windows; reviewed manual helpers may be used, but automatic hooks are not claimed working. Impeccable's optional engine fetch was not executed. Other third-party helper programs were not exhaustively runtime-tested.

## MCP and plugin status

| Integration     | Installed/exposed        | Authentication / connection                                       | Functional result                                                                              |
| --------------- | ------------------------ | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Playwright      | Yes                      | Local, no account needed                                          | Navigated local data page, executed button interaction and read Passed; browser closed.        |
| Chrome DevTools | Yes                      | Local connection successful                                       | Listed/opened pages, inspected console and recorded a real local product-preview reload trace. |
| Context7        | Yes                      | Request accepted by service                                       | Resolved npm and retrieved source-linked workspace script documentation.                       |
| shadcn          | Yes                      | Public registry accessible                                        | Button search returned registry:ui result; installation not attempted.                         |
| Blender MCP     | Installed and exposed    | Desktop bridge responded at `127.0.0.1:9876`                     | `get_objects_summary` returned `status: ok` with `Camera`, `Cube`, and `Light`.                |
| GitHub          | Yes                      | Authenticated profile returned                                    | Profile read only; no remote writes or repositories created.                                   |
| Figma           | Plugin installed/enabled | No callable account tools exposed here; authentication unverified | No design-file test.                                                                           |
| Vercel          | Plugin installed/enabled | No callable account tools exposed here; authentication unverified | No project/deployment test.                                                                    |
| Supabase        | Yes                      | Account request accepted                                          | list_projects returned empty; no database-level test possible.                                 |

The December 3, 2026 Blender follow-up superseded the earlier connection failure. The read-only MCP response listed `Camera` (`CAMERA`), `Cube` (`MESH`), and `Light` (`LIGHT`) in `Scene` under `Scene Collection` → `Collection`. The desktop `Layout` workspace was active, with `Cube` as its active object. The query required no scene changes, reinstallation, or configuration changes. [Blender desktop verification](plugins.md#desktop-scene-verification)

Optional disconnected integrations do not block local website development. Follow plugins.md to complete Figma/Vercel sign-in in Codex. Reopen a chat to check tool exposure. Supabase database testing requires an existing authorized project.

## Performance and asset delivery

Installed GPU: NVIDIA GeForce RTX 5070, driver 616.64, 12,227 MiB reported by nvidia-smi. Installed headless Chrome, without SwiftShader launch flags, returned this actual WebGL renderer for all four 3D starters:

ANGLE (NVIDIA, NVIDIA GeForce RTX 5070 (0x00002F04) Direct3D11 vs_5_0 ps_5_0, D3D11)

This confirms hardware-backed rendering in that run. The separate default Playwright suite permits SwiftShader and is not used as GPU-performance evidence.

The 3D pages already use React.lazy scene imports. The roughly 940 kB scene chunk includes the Three.js/R3F renderer stack and scene code, not a 940 kB model asset. The near-identical sizes across simple scenes support that attribution; no exact per-module byte attribution was collected. Shared source imports use specific Three addons; heavy installed options such as physics, charts or postprocessing should be consumed only when needed. No dependencies were removed simply because these minimal starters do not exercise them.

The following values are actual file bytes divided by 1,000. Gzip and Brotli use Node's compression defaults, not a guarantee of deployment transfer size. Initial and lazy chunks are separate; the mounted 3D scene still loads on page entry, not on later user intent.

| Starter / JS chunk               | Raw kB | Gzip kB | Brotli kB |
| -------------------------------- | -----: | ------: | --------: |
| blank / initial                  | 219.10 |   67.76 |     58.25 |
| cinematic-product / initial      | 222.52 |   69.16 |     59.54 |
| cinematic-product / lazy scene   | 939.48 |  245.16 |    201.50 |
| creative-editorial / initial     | 404.35 |  128.74 |    111.83 |
| immersive-3d-world / initial     | 222.70 |   69.26 |     59.58 |
| immersive-3d-world / lazy scene  | 939.72 |  245.25 |    201.69 |
| infinite-canvas / initial        | 222.22 |   69.11 |     59.43 |
| interactive-3d / initial         | 222.97 |   69.34 |     59.74 |
| interactive-3d / lazy scene      | 941.59 |  246.07 |    202.37 |
| particle-effects / initial       | 222.67 |   69.24 |     59.58 |
| particle-effects / lazy scene    | 940.54 |  245.62 |    201.89 |
| physics-interaction / initial    | 307.27 |   95.02 |     81.98 |
| professional-dashboard / initial | 221.21 |   68.61 |     58.98 |

Across the nine previews, a 120-frame requestAnimationFrame probe at the final 375×812 viewport with reduced motion measured approximately 10.0 ms median / 10.1 ms p95. These are idle browser callback intervals, not active scene FPS or GPU frame times. JS heap samples ranged from 3.13 to 8.68 MB (3D: 7.08–8.68 MB); these are single approximate heap readings, not GPU memory or leak tests.

Chrome DevTools' unthrottled local cinematic-product reload trace measured LCP 54 ms and CLS 0.00. Loopback timings are not real-network or field performance. The first data-URL smoke trace was not used for site performance. No real-device mobile GPU, sustained GPU load, GPU timer query, long-session memory leak or field INP test was performed.

GLB/HDR loaders were functionally tested with local in-memory fixture responses. Starters use procedural geometry and do not download model packs or remote HDRIs. Vite's 500 kB advisory remains for lazy renderer chunks; preserving code splitting is preferable to adding unproven complexity merely to hide that warning.

## Security and licensing

- Targeted credential-pattern scan of project source/docs/config-like files outside caches, dependencies, skills and local Codex settings found no matches. This is a limited heuristic, not a certification of every file or history. There is no committed history. Existing ignored local settings were not published.
- Asset workflow requires exact-item rights, provenance, attribution, optimized derivatives and deployment checks. No project media was acquired during the audit.
- Lockfile license metadata was inventoried. Most packages use MIT/ISC/Apache/BSD-style terms; MPL-2.0, CC-BY-4.0 and GSAP's no-charge terms also occur. Free does not mean attribution-free or unrestricted.
- webgl-constants omits manifest license metadata but ships an MIT LICENSE. @react-three/rapier omits license metadata; its official repository LICENSE returned MIT, matching the existing inventory. The fetched master license is not an immutable version-specific legal attestation. Five private workspace packages omit license fields and are not published third-party packages.
- Upstream skill provenance and pins remain recorded in skills.md. The 12 vendored upstream project skills retain their LICENSE files; global skills remain installed at documented locations. No paid dependency was introduced. No unreviewed third-party helper was executed; the inspected UI/UX search was the only third-party skill helper exercised.
- Blender configuration remains loopback-only at 127.0.0.1:9876. Its listener lacks authentication and its Python tool runs with Blender's user permissions. The desktop follow-up used the already running listener and the built-in scene inspection tool.
- Generator rejects traversal/unsupported modes/existing paths; it does not fetch or execute template-supplied install scripts. No automatic breaking upgrade, npm audit fix, public deployment or paid action occurred.

## Changes and remaining limitations

Changes made:

1. Root package.json: workspace-wide typecheck orchestration; existing per-app scripts preserved.
2. All nine starter index.html files: empty data favicon suppresses the observed missing favicon resource request. Matching temporary apps were rebuilt; no new media asset was introduced.
3. AGENTS.md: corrected description of the expanded root typecheck.
4. README.md, templates.md and skills.md: current verification workflow, discovery result and report links.
5. This report: final inventory, results, limitations and workflow.

Root lockfile, installed libraries, shared implementations, all 26 skills and MCP configurations were preserved. No application remains in apps/.

Remaining non-critical limitations:

- Optional Figma/Vercel connection requirements and empty Supabase project inventory.
- THREE.Clock deprecation warning from the existing renderer stack; no runtime exception. A dependency upgrade solely for this warning was not attempted.
- Renderer chunk advisory, minimal starter art direction, representative accessibility coverage, and performance limits described above.
- Some skill automation hooks/helpers remain statically reviewed rather than executed. Three unrelated global skill metadata errors remain outside scope.
- This checkout has no initial commit or remote. Choose version-control ownership before publishing; this audit did not create a remote.
- npm audit is a point-in-time known-advisory check. Repeat it before shipping.
- The standard sandbox may need access to the installed Playwright browser cache and loopback. Use the already installed browser path or appropriate approved execution environment rather than blindly reinstalling.
- Global skills and configured absolute paths are machine-specific. Recheck setup when moving the workspace.

## Recommended website workflow and manual actions

1. Start a requested site with the coordinator and only relevant specialists. Establish audience/actions and consult the design reference catalog; record typography, palette, composition and motion decisions.
2. Run npm run create:site -- <site> [mode]; choose blank for custom architecture. Follow templates.md to link the workspace and synchronize the single lockfile when retaining a real app.
3. Declare used shared packages/dependencies in that app. Review compatibility and license terms; record only needed media in the asset registry.
4. Develop using npm run dev --workspace apps/<site>. Customize the foundation to the brief, including title, favicon and accessible content.
5. Run npm run typecheck, applicable lint/unit/browser checks, and npm run build --workspace apps/<site>. Verify independent dist output, actual screenshots at three sizes, important interactions, keyboard and reduced motion, console and network behavior.
6. Measure realistic production delivery and actual hardware where performance matters. Report environment and limitations.
7. Obtain explicit approval before public deployment or paid resources.

Manual actions are optional for local development. Sign in to Figma or Vercel if those workflows are requested. Backend testing requires an existing Supabase project. Refresh the Codex chat if the skill catalog remains stale.

Temporary generated apps, build outputs, screenshots, audit scripts/logs and test artifacts were removed after results were recorded. No benchmark website was created and Phase 11 remains unstarted.
