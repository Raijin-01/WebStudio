---
name: interactive-3d-worlds
description: "Construct navigable R3F environments such as miniature cities and isometric scenes when picking, camera controls, character movement or world streaming matters."
---

# Interactive 3D worlds

Establish world units, walkable bounds and a shared coordinate frame before placing districts. For an isometric scene use an orthographic camera with an oblique view and fit its frustum at each aspect ratio. Use perspective for an on-foot experience. Give each camera mode a single controller and transfer its target explicitly when switching modes.

Separate visible meshes, low-detail navigation colliders and pick targets. For a miniature city, instance repeating buildings by geometry and material within each district, map instanceId to a stable building ID, and pick only selectable layers. Place one HTML destination list outside the canvas and use the same selection handler for its buttons and ray hits.

Drive a character from an input vector in camera-relative ground coordinates, normalize diagonal motion and account for delta time or use a fixed-step character controller. Constrain the camera separately from the character to avoid moving through walls. On blur, clear held keys. For large worlds stream districts and switch level of detail by projected size or distance with hysteresis; retain a coarse silhouette while detail loads.

Provide keyboard navigation, focusable destinations, reset view and a way to exit captured input. Reduced motion uses instant travel and a stationary camera on arrival. Verify district edges, LOD reversals, resize, repeated selection and a destination reached without entering the canvas.
