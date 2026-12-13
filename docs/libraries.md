# WebStudio libraries

The versions below come from the root npm lockfile. Install from the repository root with `npm ci --strict-peer-deps`. The root supplies development tools and one shared development copy of the React, Three.js and React Three Fiber peer runtimes. A site declares the runtime and build packages it imports in its own manifest.

## Root development dependencies

| Package                | Installed | Purpose                                       | License    | Official reference                                                                          |
| ---------------------- | --------- | --------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------- |
| `@eslint/js`           | 10.0.1    | Recommended JavaScript lint rules             | MIT        | [Reference](https://eslint.org/docs/latest/use/configure/configuration-files)               |
| `@playwright/test`     | 1.65.2    | Playwright browser automation and test runner | Apache-2.0 | [Reference](https://playwright.dev/docs/intro)                                              |
| `@react-three/fiber`   | 9.8.2     | React renderer for Three.js                   | MIT        | [Reference](https://r3f.docs.pmnd.rs/)                                                      |
| `@tailwindcss/vite`    | 4.3.5     | Tailwind CSS integration for Vite             | MIT        | [Reference](https://tailwindcss.com/docs/installation/using-vite)                           |
| `@types/node`          | 24.19.4   | Type declarations for node                    | MIT        | [Reference](https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/node)      |
| `@types/react`         | 19.3.3    | Type declarations for react                   | MIT        | [Reference](https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/react)     |
| `@types/react-dom`     | 19.3.0    | Type declarations for react-dom               | MIT        | [Reference](https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/react-dom) |
| `@types/three`         | 0.187.0   | Type declarations for three                   | MIT        | [Reference](https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/three)     |
| `@vitejs/plugin-react` | 6.3.1     | React JSX and Fast Refresh integration        | MIT        | [Reference](https://github.com/vitejs/vite-plugin-react/tree/main/packages/plugin-react)    |
| `eslint`               | 10.16.0   | JavaScript linting                            | MIT        | [Reference](https://eslint.org/docs/latest/)                                                |
| `prettier`             | 3.10.1    | Code and document formatting                  | MIT        | [Reference](https://prettier.io/docs/)                                                      |
| `react`                | 19.3.1    | React component runtime                       | MIT        | [Reference](https://react.dev/reference/react)                                              |
| `react-dom`            | 19.3.1    | DOM rendering and hydration                   | MIT        | [Reference](https://react.dev/reference/react-dom)                                          |
| `shadcn`               | 4.23.1    | shadcn/ui component CLI                       | MIT        | [Reference](https://ui.shadcn.com/docs/cli)                                                 |
| `tailwindcss`          | 4.3.5     | Utility CSS compiler                          | MIT        | [Reference](https://tailwindcss.com/docs)                                                   |
| `three`                | 0.187.0   | 3D scene graph and renderer                   | MIT        | [Reference](https://threejs.org/docs/)                                                      |
| `typescript`           | 5.9.3     | Static type checking                          | Apache-2.0 | [Reference](https://www.typescriptlang.org/docs/)                                           |
| `typescript-eslint`    | 8.74.0    | TypeScript parser and lint rules              | MIT        | [Reference](https://typescript-eslint.io/getting-started/)                                  |
| `vite`                 | 8.4.1     | Development server and production bundler     | MIT        | [Reference](https://vite.dev/guide/)                                                        |
| `vitest`               | 5.1.2     | Unit and integration test runner              | MIT        | [Reference](https://vitest.dev/guide/)                                                      |

## packages/animations

| Package  | Installed | Purpose                        | License                                                                 | Official reference                                        |
| -------- | --------- | ------------------------------ | ----------------------------------------------------------------------- | --------------------------------------------------------- |
| `gsap`   | 3.15.1    | Animation timelines and tweens | [GSAP Standard No Charge](https://gsap.com/community/standard-license/) | [Reference](https://gsap.com/docs/v3/)                    |
| `lenis`  | 1.3.30    | Smooth scrolling               | MIT                                                                     | [Reference](https://github.com/darkroomengineering/lenis) |
| `motion` | 14.14.0   | Declarative UI animation       | MIT                                                                     | [Reference](https://motion.dev/docs/react)                |

## packages/physics

| Package               | Installed | Purpose                               | License                                                               | Official reference                                                                          |
| --------------------- | --------- | ------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `@types/matter-js`    | 0.20.2    | Type declarations for matter-js       | MIT                                                                   | [Reference](https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/matter-js) |
| `@react-three/rapier` | 2.2.0     | Rapier rigid-body physics integration | [MIT](https://github.com/pmndrs/react-three-rapier/blob/main/LICENSE) | [Reference](https://github.com/pmndrs/react-three-rapier)                                   |
| `matter-js`           | 0.20.0    | 2D rigid-body simulation              | MIT                                                                   | [Reference](https://brm.io/matter-js/docs/)                                                 |

## packages/shaders

| Package   | Installed | Purpose                      | License | Official reference                         |
| --------- | --------- | ---------------------------- | ------- | ------------------------------------------ |
| `pixi.js` | 8.23.0    | GPU-accelerated 2D rendering | MIT     | [Reference](https://pixijs.com/8.x/guides) |

## packages/three-d-components

| Package                       | Installed | Purpose                             | License | Official reference                                      |
| ----------------------------- | --------- | ----------------------------------- | ------- | ------------------------------------------------------- |
| `@react-three/drei`           | 10.7.9    | Scene helpers and controls          | MIT     | [Reference](https://drei.docs.pmnd.rs/)                 |
| `@react-three/postprocessing` | 3.2.2     | React effect composer and effects   | MIT     | [Reference](https://react-postprocessing.docs.pmnd.rs/) |
| `postprocessing`              | 6.39.6    | Underlying Three.js effect pipeline | Zlib    | [Reference](https://github.com/pmndrs/postprocessing)   |

## packages/ui-components

| Package         | Installed | Purpose                                   | License | Official reference                                                                   |
| --------------- | --------- | ----------------------------------------- | ------- | ------------------------------------------------------------------------------------ |
| `@types/d3`     | 7.4.3     | Type declarations for d3                  | MIT     | [Reference](https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/d3) |
| `@xyflow/react` | 13.0.3    | React Flow node and edge editor           | MIT     | [Reference](https://reactflow.dev/learn)                                             |
| `d3`            | 7.9.2     | Data scales, layout and visualization     | ISC     | [Reference](https://d3js.org/)                                                       |
| `lucide-react`  | 1.86.0    | SVG icon components                       | ISC     | [Reference](https://lucide.dev/guide/packages/lucide-react)                          |
| `radix-ui`      | 1.8.1     | Accessible UI primitives                  | MIT     | [Reference](https://www.radix-ui.com/primitives/docs/overview/introduction)          |
| `react-is`      | 19.3.1    | React element type detection for Recharts | MIT     | [Reference](https://github.com/facebook/react/tree/main/packages/react-is)           |
| `recharts`      | 3.11.3    | React chart components                    | MIT     | [Reference](https://recharts.github.io/)                                             |

## Using the shared configuration

NEON / 2077 uses the workspace versions of Three.js, React Three Fiber, GSAP and Lucide. Its Lenis integration comes from `@webstudio/animations`. The production build emits the bundled dependency notices. [Site manifest](../apps/neon-2077/package.json)

- A future site's Vite config can re-export the root configuration with `export { default } from "../../vite.config.mts"`. Import `@import "tailwindcss";` in its CSS entry. Add Tailwind `@source` paths for any shared components outside its source scan.
- Extend the root TypeScript configuration from a site's tsconfig and set its own `include` to its source directory. TypeScript 5.9 is supported by the installed TypeScript ESLint tooling.
- Run `npm test`, `npm run typecheck`, `npm run lint` and `npm run format:check` at the root. Browser tests live in `tests/browser/`. On a new machine run `npm exec -- playwright install chromium` before `npm run test:browser`.
- The shadcn CLI is available through `npm exec -- shadcn --help`. Initialize component paths in the target site when it exists.
- Drei's stats-gl dependency declares Three.js `^0.170.0`. npm keeps that copy nested and shares the primary Three.js version across the workspaces.
- GSAP is free for ordinary website animation. Its license restricts use in competing visual animation builders. [GSAP license](https://gsap.com/community/standard-license/)
