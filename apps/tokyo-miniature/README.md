# Tokyo Miniature

An interactive architectural diorama of an imagined residential block in Yanaka, Tokyo. The six selectable buildings include a kissaten, a convenience store, a florist, two houses, and a concrete walk-up with a ground-floor provisions counter.

## Run locally

From the WebStudio root, run the development server with `npm run dev --workspace apps/tokyo-miniature`. For the benchmark, use the production preview.

```sh
npm run build --workspace apps/tokyo-miniature
npm run preview --workspace apps/tokyo-miniature -- --host 127.0.0.1 --port 4177
```

With the preview running, `node apps/tokyo-miniature/qa/benchmark.mjs` exercises the site in local Chrome, measures a five-second camera orbit, and writes the evidence files. An optional argument accepts another localhost preview URL. The independently deployable output is in `dist/`.

## Explore

Drag to orbit, right-drag to pan, and scroll to zoom. Touch supports one-finger orbit, two-finger pan, and pinch. Focus the viewer for arrow-key orbit, Shift + arrow-key pan, and plus/minus zoom. Click a building or open the field guide to select any of the six notes.

Street view frames the shopping lane. Reset restores the exhibition view. Day, sunset and night change the lighting, with emissive windows, streetlamp lenses and local pools of light after dark. Viewer settings include a low-power mode with lower resolution and a demand-driven render loop. Reduced motion cuts directly between shots and freezes the breeze. Building notes remain accessible when WebGL is unavailable.

## Model and art direction

The tabletop composition uses a walnut-colored display base, ivory backdrop, serif title and vermilion seal. The viewing angle keeps the contrasting roof types legible. Material batches retain building identities for ray picking. The WebStudio reference catalog's modular-building example informed the consistent architectural scale and varied façades. The Windland case study informed the use of GLB delivery, instanced planting, building selection and small environmental movements. [Kenney Modular Buildings](https://kenney.nl/assets/modular-buildings) · [Windland case study](https://tympanus.net/codrops/2022/04/25/case-study-windland-an-immersive-three-js-experience/)

The Blender source contains 35 mesh datablocks, including seven canopy meshes shared across 1,232 placements. The generator bakes local occlusion into vertex colors. A packed 1024 × 1024 atlas supplies the Japanese shop signs. The high-detail viewer uses a 2048² directional shadow map. The scene updates the map when the lighting changes and applies a small wind displacement to the foliage in the vertex shader. [Editable scene](model/Tokyo%20Miniature.blend) · [Generator](model/neighborhood.py) · [Model provenance](model/PROVENANCE.md) · [Delivery GLB](public/models/yanaka.glb)

## Production benchmark

Measured locally on Windows with Playwright driving headless Chrome 158.0.8127.89. The running WebGL 2 context reported **ANGLE, NVIDIA GeForce RTX 5070, Direct3D 11**. The desktop viewport was 1440 × 900 at DPR 1 with a 1019 × 757 drawing buffer.

| Measurement                                              |                             Result |
| -------------------------------------------------------- | ---------------------------------: |
| Five-second orbit, high-detail day mode                  | 500 browser frames, 100.0 frames/s |
| Frame interval, median / 95th percentile                 |                     10.0 / 10.1 ms |
| Steady overview render                                   |   36 draw calls, 119,502 triangles |
| Navigation to two animation frames after scene readiness |                             883 ms |
| Separate unthrottled Chrome DevTools localhost reload    |                LCP 95 ms, CLS 0.00 |
| Editable Blender file                                    |                    1,064,527 bytes |
| Draco-compressed GLB with sign atlas                     |                      956,660 bytes |
| Local decoder module and wrapper                         |                      250,876 bytes |
| Entry JavaScript / gzip estimate                         |                 378.22 / 122.51 kB |
| Lazy scene JavaScript / gzip estimate                    |               1,083.39 / 298.48 kB |
| Entire production directory                              |                    2,696,759 bytes |

Frame intervals use the browser animation clock during scripted dragging. GPU execution time and sustained thermals were unmeasured. The draw count describes a steady frame after the static shadow map has been populated. The readiness mark covers the model loading path. LCP describes the HTML interface. The model, decoders and site assets load from the local origin. [Measured results and interaction checks](evidence/benchmark.json)

## Verification and limits

The root TypeScript check, site production build, ESLint, seven unit tests and twelve workspace browser regressions passed. The site benchmark passed all twelve interaction groups, including pixel checks for camera movement and reset, paused foliage under reduced motion, scene picking, each field note, keyboard dialog dismissal, fullscreen, render-quality changes, touch gestures, and the WebGL fallback. Chrome DevTools and the interaction run reported zero application errors. The renderer dependencies emit a Three.js Clock deprecation warning. Vite reports its size advisory for the lazy renderer chunk.

The review covered desktop at 1440 × 900, tablet at 820 × 1000, mobile at 390 × 844 and reflow at 320 × 740. The mobile capture uses touch emulation with device DPR 2. Physical phones, Safari, Firefox, assistive-technology reading order and low-end GPU frame rates remain unmeasured. The model represents an original street composition. Its foliage and shop stock show their simplified geometry at close range, and buildings have exterior detail only.

[Desktop](evidence/desktop.png) · [Street](evidence/street.png) · [Sunset](evidence/sunset.png) · [Night](evidence/night.png) · [Tablet](evidence/tablet.png) · [Mobile](evidence/mobile.png)
