---
name: shader-effects
description: "Author or debug GLSL materials when surface appearance needs procedural noise, liquid-metal highlights, distortion or screen-space refraction."
---

# Shader effects

Choose the quantity to change: silhouette needs vertex displacement, a moving reflection needs a perturbed normal, and refraction needs a background sample. Document whether each vector is in object, world or view space. Transform the normal and light or view direction to a common space before taking their dot product.

For brushed liquid metal, sample smooth noise in object space so the pattern sticks to the mesh. Estimate a perturbed normal from neighboring height samples or derivatives, then sample the lit environment using the reflection direction. A Fresnel term can emphasize grazing angles. Limit noise octaves as detail approaches pixel size. Interpolate phase continuously when changing speed.

For a rippling glass panel, render the background into a separate target with the panel excluded. In the panel pass, an example lookup is:

~~~glsl
vec2 uv = gl_FragCoord.xy / targetSize;
vec2 offset = viewNormal.xy * strength;
vec3 transmitted = texture2D(backgroundMap, clamp(uv + offset, 0.0, 1.0)).rgb;
~~~

This assumes matching viewport origins and drawing-buffer dimensions. Recompute dimensions on resize or DPR changes. Fade offsets near screen edges and accept that offscreen geometry is absent. Keep intermediate color values linear and perform display conversion once at output. Release render targets on teardown.

Keep essential text in HTML outside the distorted pass. For reduced motion, freeze the noise phase or show a static material. Check the material against black, white and textured backgrounds, on a low-resolution buffer and at grazing angles.
