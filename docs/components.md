# Shared components

The five private packages export TypeScript source. A site's Vite build compiles the exports it uses. Declare each package imported by the site in its own `package.json` at version `0.0.0`. Keep React, Three.js and React Three Fiber aligned with the workspace when consuming their peer APIs. [Installed versions and ownership](libraries.md)

## UI components

Import primitives from `@webstudio/ui-components`. Import `@webstudio/ui-components/styles.css` once at the site entry point, before site styles. The stylesheet scopes its rules to the `ws-` classes.

| Export               | How to use it                                                                                                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`             | Accepts native button props and children. Defaults to `type="button"`. Use `type="submit"` for forms.                                                                                                   |
| `Navigation`         | Supply `links={[{ href, label, current }]}` and optionally a landmark `label`. At 40rem and below the menu button controls a collapsible link list. Escape closes it and returns focus to the button.   |
| `Dialog`             | Supply `trigger`, `title`, `description` and body children. Radix manages accessible naming, modal focus containment, Escape and focus restoration.                                                     |
| `CardLink`           | A native link with a required `href`, visible focus and a full-card click target. Give it meaningful link text. Put independent controls outside the anchor.                                            |
| `LoadingIndicator`   | Announces a `label` through a status region. The spinner stays still when reduced motion is active.                                                                                                     |
| `CustomCursor`       | Mount once for an optional decorative pointer ring. It follows a fine mouse, ignores hits, preserves the system cursor and hides on blur, pointer exit or reduced motion.                               |
| `useReducedMotion()` | Returns a boolean and updates live when the OS preference changes. The server snapshot requests reduced motion. Also available from the lightweight `@webstudio/ui-components/preferences` entry point. |

Use `.ws-container` for centered content, `.ws-stack` for vertical spacing and `.ws-grid` for auto-fitting columns. Set `--ws-width`, `--ws-gap`, `--ws-column` and `--ws-radius` on a site or section to change those defaults. Use `.ws-title` for fluid display type and `.ws-prose` for a 65-character reading measure. The site supplies its own font and colors.

```tsx
import { CardLink, Dialog } from "@webstudio/ui-components";

export function ProjectActions() {
  return (
    <section className="ws-container ws-stack" aria-label="Project actions">
      <CardLink href="/work">View project work</CardLink>
      <Dialog
        trigger="Credits"
        title="Credits"
        description="Project contributors"
      >
        <p>Photography by the studio team.</p>
      </Dialog>
    </section>
  );
}
```

## Animations

Import from `@webstudio/animations`. Time values are seconds and distances are CSS pixels. Each effect observes the user's live reduced-motion preference.

| Export                      | Behavior and controls                                                                                                                                                                                                                                       |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useSmoothScroll(enabled?)` | Mount once in the page shell to enable Lenis, including anchor navigation and its default CSS. Set `enabled` to false for native scrolling. Reduced motion and unmount destroy the instance. Use `data-lenis-prevent` on independently scrollable overlays. |
| `Reveal`                    | Wrap content to fade and rise 12px the first time it enters the viewport. Optional `delay` defaults to zero.                                                                                                                                                |
| `Stagger`                   | Applies reveal timing to children in order. Optional `interval` defaults to 0.045.                                                                                                                                                                          |
| `AnimatedText`              | Pass a plain `text` string. The visual words enter individually while assistive technology receives a single unsplit phrase.                                                                                                                                |
| `MagneticButton`            | A native button with a spring-driven label that follows mouse position inside its bounds. The clickable target stays stationary. Accepts native button props.                                                                                               |
| `Parallax`                  | Offsets the child along the vertical axis as its wrapper crosses the viewport. Optional `distance` defaults to 24 in either direction.                                                                                                                      |
| `PageTransition`            | Provide a distinct string `pageKey` and children for each screen. Sequences the outgoing and incoming opacity changes. The host owns routing, page title and focus on navigation.                                                                           |
| `SpringFeedback`            | Wrap a pressable control for a spring-driven scale response on press. The underlying control supplies its semantics and keyboard action.                                                                                                                    |

## Physics

Import from `@webstudio/physics`. The 2D world supports Matter.js dynamic bodies, static boundaries, gravity, inertia and collision events. Keep an instance for the lifetime of its owning view.

```ts
import { Bodies, createWorld } from "@webstudio/physics";

const world = createWorld({ x: 0, y: 1 });
const ball = Bodies.circle(120, 24, 16, { restitution: 0.6 });
world.add(ball, Bodies.rectangle(120, 200, 240, 16, { isStatic: true }));
const unsubscribe = world.onCollision(({ pairs }) => {
  for (const pair of pairs) console.debug(pair.bodyA.label, pair.bodyB.label);
});
world.step(1000 / 60); // Pass elapsed milliseconds from the owning animation loop.
unsubscribe();
world.dispose();
```

- `createWorld(gravity?)` returns `engine`, `add`, `step`, `onCollision` and `dispose`. The accumulator uses 60 Hz simulation steps, bounds elapsed time to 100ms per call and supports sleeping bodies. Matter's gravity scale remains at its engine default.
- `createBodyDrag(body)` returns `start(sample)`, `move(sample)`, `end(time)` and `cancel()`. Convert pointer coordinates to world coordinates, use monotonic event timestamps in milliseconds, capture the active pointer and cancel on lost capture. Release restores dynamics with capped velocity. Cancel restores dynamics with zero throw velocity.
- `releaseVelocity(from, to, limit?)` estimates world units per second from timestamped positions. It rejects stale or out-of-order samples and defaults to a limit of 1,800 units per second. `momentum(mass, velocity)` returns the mass-scaled vector.
- `stepSpring({ position, velocity }, target, dt, stiffness?, damping?)` advances a scalar damped spring. Here `dt` is **seconds**. Use it for controls or springs outside a rigid-body world.
- `Bodies`, `Body` and `Sleeping` provide the corresponding Matter operations. Choose when to run the clock and supply keyboard controls for equivalent actions. The physics starter demonstrates resting, dragging, throwing and direct placement with reduced motion. [Reference implementation](../templates/physics-interaction/src/App.tsx)

## Shaders

Import the factories from `@webstudio/shaders`. Each call returns its own Three.js `ShaderMaterial` and uniforms. Dispose materials when their owner unmounts. On a demand-driven canvas, request a frame after changing uniforms outside React.

| Factory                                 | Inputs and use                                                                                                                                                                                                   |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createSurfaceMaterial(effect, color?)` | Accepts `noise`, `distortion`, `liquid-metal`, `dissolve` or `displacement`. Bind to a mesh with positions, normals and UVs. Distortion and pointer displacement benefit from subdivided geometry.               |
| `createParticleMaterial(color?, size?)` | Bind to `THREE.Points` with equal-length three-component `position` and `scatter` attributes. Set `uProgress` from 0 to 1 to scatter and back to 0 to reassemble. `uSize` sets point size in framebuffer pixels. |

Surface controls include `uTime` in seconds, `uColor`, `uStrength` in local geometry units, `uPointer` in UV coordinates and `uProgress` from 0 to 1 for dissolve. Copy the hit's UV into `uPointer.value` on pointer movement. The liquid-metal material computes procedural reflection bands. Use a physically based material with environment lighting for reflections of an actual scene. [Interactive material implementation](../templates/interactive-3d/src/MaterialScene.tsx)

## Three.js scenes

Import from `@webstudio/three-d-components`. Place scene children inside `SceneCanvas`. Put labels, accessible actions and project-critical information in the surrounding HTML.

| Export           | Behavior and controls                                                                                                                                                                                                                                         |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SceneCanvas`    | A responsive, labeled region with configurable CSS `height` and HTML `fallback`. Renders on demand by default and caps device pixel ratio at 1.5. Set `continuous` for effects that need a frame loop. Reduced motion returns the canvas to demand rendering. |
| `StudioLights`   | Hemisphere fill and two directional sources. Adjust the `intensity` multiplier or replace the rig.                                                                                                                                                            |
| `CameraRig`      | Controls `azimuth` and `elevation` in radians, `distance` and `targetX/Y/Z` in scene units. Drag to orbit and scroll to zoom. Set `interactive={false}` for art-directed shots. Update `viewKey` to restore the supplied camera pose.                         |
| `Model`          | Loads a GLB or glTF at `url`, clones the scene hierarchy per instance and accepts uniform `scale`. Instances share loader-cached geometry and materials. Use uncompressed models and deploy their referenced files alongside them.                            |
| `EnvironmentMap` | Loads an equirectangular Radiance HDR at `url`, applies it to scene lighting and optionally the `background`. Restores prior scene settings on unmount.                                                                                                       |
| `ParticleCloud`  | A seeded, single-draw point cloud with `count` (default 1,000), `color` and externally controlled `progress` in [0, 1]. The same positions reassemble on reversal.                                                                                            |
| `FrameMonitor`   | Calls `onSample({ frameMs, drawCalls, triangles })` over approximately half-second windows of active frames. Measures frame spacing and renderer counters. Idle demand-driven scenes can produce no samples.                                                  |

```tsx
import {
  CameraRig,
  Model,
  SceneCanvas,
  StudioLights,
} from "@webstudio/three-d-components";

export function ProductPreview({ modelUrl }: { modelUrl: string }) {
  return (
    <SceneCanvas label="Product shape" fallback="A 3D preview is unavailable.">
      <StudioLights />
      <CameraRig interactive={false} />
      <Model url={modelUrl} />
    </SceneCanvas>
  );
}
```

Select files for an actual site, record their provenance and copy only the delivery versions it needs. Binary test inputs are generated in memory. [Asset workflow](../assets/README.md)

## Implementation references

The 3D starters invalidate on interaction and use one point geometry for particle rendering. The drag implementation keeps release velocity and boundaries explicit. [React Three Fiber performance guidance](https://r3f.docs.pmnd.rs/advanced/scaling-performance) · [Three.js point interaction example](https://threejs.org/examples/webgl_interactive_raycasting_points.html) · [Motion drag guide](https://motion.dev/docs/react-drag)
