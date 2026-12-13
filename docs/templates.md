# Starter templates

Choose the smallest starter that provides the project's primary interaction. Each has an independent React entry point, Vite configuration, TypeScript configuration, manifest, README and site stylesheet. Preview the source in place or generate an editable website under `apps/`. A blank option is available for projects that need only the build foundation.

## Choose a starter

| Starter                                                                 | Working interaction                                                                                                                                               | Where to customize                                                                                             |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| [cinematic-product](../templates/cinematic-product/README.md)           | A lit procedural product with a keyboard-operable overview/detail shot toggle.                                                                                    | Replace the torus in `ProductScene.tsx` and adjust camera distance, angle and materials.                       |
| [interactive-3d](../templates/interactive-3d/README.md)                 | Orbit a mesh, select five shaders, move the pointer over its UVs or adjust the effect with a range input. A button rotates the view.                              | Change the geometry and uniform mappings in `MaterialScene.tsx`.                                               |
| [creative-editorial](../templates/creative-editorial/README.md)         | Two short sections with word entrances, a viewport reveal, a section transition and a keyboard-accessible contents dialog.                                        | Change the section data, typography and reading measure.                                                       |
| [professional-dashboard](../templates/professional-dashboard/README.md) | Filter a small service-latency table. Column and row headers retain their semantics, the result count is announced and narrow screens get collapsible navigation. | Replace the in-memory rows, fields, units and navigation.                                                      |
| [particle-effects](../templates/particle-effects/README.md)             | Scrub the scatter amount or disintegrate and reassemble a deterministic sphere of points.                                                                         | Change count, color and camera framing in `Particles.tsx`, or supply geometry to the shared particle material. |
| [physics-interaction](../templates/physics-interaction/README.md)       | Drag and throw a body against four walls or position it with buttons. The loop rests when the body sleeps.                                                        | Change the world, restitution, damping and SVG-to-world mapping together.                                      |
| [infinite-canvas](../templates/infinite-canvas/README.md)               | Pan an unbounded board, zoom around the pointer, or select a note. Arrow keys, zoom buttons and reset provide keyboard access.                                    | Edit world-space note coordinates, zoom bounds and note rendering.                                             |
| [immersive-3d-world](../templates/immersive-3d-world/README.md)         | Select three landmarks by clicking the geometry or the HTML destination buttons. The camera changes viewpoint immediately.                                        | Edit the stops in `App.tsx` and scene objects in `WorldScene.tsx`.                                             |
| [blank](../templates/blank/README.md)                                   | A main landmark and heading, shared responsive styles and an independently buildable entry point.                                                                 | Start with `src/App.tsx` and add the shared packages the brief calls for.                                      |

The editorial reading measure and heading hierarchy draw on the editorial references. The spatial starter stores a world position independently of the viewport and keeps the point beneath the pointer stable during wheel zoom. Consult the style index for references specific to the new project's visual direction. [SiteInspire](https://www.siteinspire.com/) · [Codrops infinite canvas](https://tympanus.net/codrops/2026/01/07/infinite-canvas-building-a-seamless-pan-anywhere-image-space/) · [WebStudio style index](../references/README.md#website-style-index)

## Generate a website

Run these commands **from the WebStudio root** in a checkout with its dependencies installed. Replace `my-product` with the project name.

```sh
npm run create:site -- my-product cinematic-product
npm install --offline --ignore-scripts
npm run dev --workspace apps/my-product
npm run build --workspace apps/my-product
```

The generator creates `apps/my-product/` with the package name `@webstudio-sites/my-product`. Names accept lowercase ASCII letters, digits and single interior hyphens, up to 80 characters. Reserved Windows device names, paths, unsupported templates and existing destinations fail before copying. The generator copies source and configuration and prints the usage commands. The offline install registers workspace links and synchronizes the single root lockfile using the existing installation.

For blank mode, run `npm run create:site -- my-project`. To preview a starter without creating an app, use `npm --prefix templates/creative-editorial run dev`. For an independent source build use `npm --prefix templates/creative-editorial run build`. Templates live outside the root's npm workspace globs. Generated apps are automatically included by `apps/*`.

## Customize and deploy

- Change content and behavior in `src/App.tsx`, site styles in `src/base.css` and the document language, title and metadata in `index.html`. The shared CSS exposes layout and typography variables. [Component guide](components.md)
- Keep important actions in HTML. Motion-aware components follow live system preferences. The physics starter switches to direct placement. The 3D and spatial starters change their views on input and avoid autoplay. The 3D starters load the scene separately from the controls, cap pixel density and request frames on demand. They use locally generated geometry.
- Add only assets and dependencies used by this project. Declare direct imports in the app's manifest and register delivery assets at acquisition. [Asset workflow](../assets/README.md) · [Library inventory](libraries.md)
- Commit the app and root lockfile together. Build from the full repository using `npm ci` and `npm run build --workspace apps/my-product`. Publish `apps/my-product/dist/`. To serve that build locally use `npm run preview --workspace apps/my-product`. Adjust the app's Vite base path for a subdirectory deployment.

## Verification

From the root run `npm run typecheck`, `npm test` and `npm run test:browser`. Each starter's own `build` also type-checks its app before bundling. Playwright builds temporary production previews for all nine modes and uses a separate local fixture to exercise the GLB and HDR loaders, frame monitoring, motion controls and WebGL fallback. The suite uses Chromium and needs localhost access.

Keyboard and reduced-motion checks cover the representative interactions. Responsive checks include a 375px viewport. Reassess assistive technology behavior, actual device performance, asset budgets and browser coverage for each finished site. Renderer chunks can exceed Vite's default 500 kB size advisory. Compressed glTF decoder pipelines, XR and platform-specific GPU performance are outside the scope of these starters.

### Phase 8 verification on December 3, 2026

| Check                        | Observed result                                                                                                                                                                                                                                                                                                                                |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Compilation and builds       | Root TypeScript check passed. All nine starter sources and all nine generated npm workspaces passed their individual production builds.                                                                                                                                                                                                        |
| Dependencies and generation  | Strict offline workspace linking and the full npm dependency-tree check passed. Duplicate names, path traversal and unknown templates were rejected. Blank generation worked with the template argument omitted.                                                                                                                               |
| Unit tests and static checks | All seven Vitest tests passed. ESLint and Prettier passed.                                                                                                                                                                                                                                                                                     |
| Browser                      | All 12 Playwright tests passed in headless Chromium on Windows. Coverage included keyboard focus, reduced motion, narrow layouts, rendered shader differences, reversible particles, pointer displacement, drag and collision handling, local GLB/HDR loading and the WebGL fallback. The tested previews produced no captured runtime errors. |
| 3D delivery                  | The initial JavaScript chunk measured about 223 kB for each 3D starter. The separately loaded scene and renderer chunks measured 939–942 kB each before transfer compression. Chromium used software WebGL for these checks.                                                                                                                   |

## Phase 10 verification workflow

Every starter already provides `typecheck: tsc --noEmit`. Run `npm run typecheck --workspace apps/<site>` for one app. Root `npm run typecheck` now checks the shared/config/test program and then all workspace typecheck scripts; templates remain outside workspace globs. The intentional-error trial confirmed that an app error fails the root command. Starter HTML uses an empty data favicon to avoid a missing-resource request; replace it with project branding when needed. See [the final setup audit](setup-report.md).
