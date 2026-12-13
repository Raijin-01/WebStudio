---
name: infinite-canvas
description: "Build a pannable, zoomable 2D gallery or spatial workspace when many scene items must remain navigable and affordable to render."
---

# Infinite canvas

Keep item positions and selection in world coordinates. Put pan and uniform scale on one PixiJS container, or use a single Canvas 2D transform. Convert pointer events into CSS pixels relative to the canvas before applying the inverse camera transform. Keep the backing-store DPR separate from the camera scale.

For a gallery zoom anchored at the pointer, use the clamped next scale in both axes. The following is the horizontal calculation; apply the same to Y:

~~~ts
const worldX = (pointerX - panX) / scale;
const nextPanX = pointerX - worldX * nextScale;
~~~

Invert the viewport corners to query a grid or spatial index. Add a small overscan margin, draw only intersecting items and hit-test candidates in reverse paint order. Keep IDs and focus independent of recycled sprites. Load thumbnails by display size and release unused textures only when no live item refers to them. Invalidate a static canvas on interaction, resize or asset completion.

For a wall of photographs, keep an HTML list or search alongside the scene. Selecting a result centers its world bounds and exposes its caption. Offer zoom buttons, fit-to-selection and arrow-key navigation; preserve normal page scrolling outside the interaction. Reduced motion disables inertial panning and animated zoom. Verify that zooming in and out at a fixed pointer returns to the same item and that keyboard traversal still finds culled items.
