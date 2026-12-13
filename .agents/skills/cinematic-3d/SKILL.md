---
name: cinematic-3d
description: "Build or refine an R3F product shot when material fidelity, studio lighting, controlled camera movement or the postprocessing pipeline determines the result."
---

# Cinematic 3D

Frame the product before adding effects. Inspect GLB units, orientation, bounds, UVs and existing PBR maps. Use Drei's useGLTF for loading. Treat cached geometry and materials as shared; clone only the material or scene instance that a particular finish needs to change.

Light against a neutral background first. Use a local HDRI through Drei Environment to establish reflections, then shape highlights with a key and rim. Product color maps use sRGB; roughness, metalness and normal maps are data. Check the silhouette and exposure on both bright and dark finishes before introducing bloom. Prefer a shared material per finish and reserve high-resolution maps for surfaces visible at the closest camera position.

For a watch detail shot, set a wide pose and a crown close-up, each with a position and look target. Derive the camera and target from the same transition progress. Give either the shot controller or orbit controls ownership of the camera at each instant. Tighten near/far planes to the actual scene. Compare the raw render with the composer output to catch double tone mapping or highlights lost to bloom.

Keep specifications, finish selection and shot controls in labeled HTML. Offer direct shot selection and a product image while WebGL loads or is unavailable. With reduced motion, cut between stable poses and disable auto-orbit. Check framing at the narrowest viewport and after changing finishes twice.
