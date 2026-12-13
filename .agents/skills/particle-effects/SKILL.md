---
name: particle-effects
description: "Implement GPU-driven point clouds when a model or image must disintegrate, reassemble, morph or react to a pointer."
---

# Particle effects

For a static GLB, update world matrices, traverse visible triangle meshes and transform triangles into one particle-local coordinate space. Allocate samples by transformed surface area so a densely tessellated logo does not receive most of the points. A Three.js MeshSurfaceSampler per mesh can sample baked, transformed geometry. For skinned meshes, decide which pose to sample before baking. Dispose temporary geometry after sampling.

Create a single Points draw with equal-length source and target attributes, a seeded scatter direction per point, and uniforms for progress and pointer position. Keep the pairing stable when reversing the transition. Spatially sort or pair nearby samples when long crossing paths obscure the target. Perform stateless interpolation in the vertex shader; persistent velocity requires a simulation buffer or small CPU simulation.

For a bottle that dissolves and reforms as a wordmark, a vertex can follow this path with progress clamped to [0,1]:

~~~glsl
vec3 p = mix(source, target, progress);
p += direction * scatterRadius * (4.0 * progress * (1.0 - progress));
~~~

Intersect the pointer ray with a scene plane, convert the intersection to particle-local space, then apply distance-limited repulsion. Guard the zero-distance case before normalizing. Expand bounds for displacement or provide a conservative bounding sphere. On touch, allow a tap or a labeled button to select the end state. Reduced motion shows the settled shape. Test interrupted reversal, missing meshes, touch without hover and fill rate at the closest zoom.
