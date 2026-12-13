---
name: performance-optimization
description: "Diagnose frontend bottlenecks that need measurements of Three.js frame cost, GPU fill, draw submission, memory, asset loading or Core Web Vitals."
---

# Performance optimization

Capture a repeatable production-build interaction on the target device, including viewport, DPR, scene, asset cache state and observation interval. Separate first load from steady rendering. Compare frame-time distributions and spikes rather than relying on average FPS. Use a browser trace for JS, layout and input work; Three renderer.info for draw calls, primitives and resource counts. These counts do not measure GPU time. For multipass rendering, account for all passes in the same frame.

Change one variable to locate the constraint. For a city scene, lower drawing-buffer resolution while retaining geometry, then separately reduce draw count while retaining resolution. If resolution dominates, investigate overdraw, shadows and full-screen passes. If draw submission dominates, instance repeated geometry/material pairs or batch compatible static meshes by spatial cell to retain culling. Profile the same camera path again. Track resource counts across route changes to detect leaks.

For load stalls, inspect request waterfalls, decode time and upload cost. Lazy-load optional scene code at the point of need, size textures to their projected footprint, and choose compressed textures or geometry only when compatible decoders and deployment assets are available. Retain an early product poster and reserve its dimensions. Compare transferred bytes and time to interaction before adopting a codec.

Monitor LCP, INP and CLS by route and device in existing field telemetry where available. Use the 75th percentile for field assessment. Lab traces can reproduce slow interactions and layout shifts; a single lab run cannot establish field INP. Preserve existing consent and reporting destinations. Report before/after measurements and any image-quality or latency tradeoff.

Profile keyboard interactions and the reduced-motion path as well. Stop render loops when a static view settles and avoid removing focus cues or text alternatives to improve a score. For ordinary DOM transition jank, route to the existing animation-performance skill.
