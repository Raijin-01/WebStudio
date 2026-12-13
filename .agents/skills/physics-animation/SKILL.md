---
name: physics-animation
description: "Simulate colliding, draggable bodies when gravity, mass, inertia, constraints or release momentum must affect a 2D or 3D interface."
---

# Physics animation

Choose Rapier via React Three Rapier for 3D or Matter.js for a planar world. Set one coordinate convention at the boundary: Rapier scenes typically use meters with positive Y up; DOM and common Matter scenes use pixels with positive Y down. Size primitive or compound colliders to the visible object. Keep visual scale, center of mass and body origin aligned.

Let the solver own dynamic transforms. Step at a fixed interval, cap accumulated catch-up time after a suspended tab and interpolate rendered poses. In R3F let the Physics provider own stepping. Use collision groups for intended contacts, sensors for triggers and collision-start events for one-shot feedback. Remove listeners and owned bodies on teardown.

For a draggable desk toy, map captured pointer positions to the grab plane. Attach a joint at the picked local anchor to a kinematic target, or temporarily move a kinematic body and restore dynamics on release. For the latter, estimate velocity from recent timestamped world-space samples, clamp outliers and convert to the solver's units. Rapier linear velocity uses world units per second. Relinquish the drag on pointer cancel. A spring force uses displacement from rest and a damping term opposing relative velocity; tune these against mass and fixed timestep.

Provide keyboard placement or discrete move and reset controls. Reduced motion can snap a toy to its safe resting slot. Test drops, edge collisions, high-speed release and tab restoration at two render frame rates. Use the existing gestures skill for pointer ergonomics when the solver already behaves correctly.
