# WebStudio assets

[Asset registry](registry.csv) · [Design reference catalog](../references/README.md)

Store reusable source files and optimized derivatives by type. Use `assets/<type>/<project-slug>/<file>` or `assets/<type>/shared/<file>` for resources cleared for reuse across sites. Use lowercase, hyphenated names and add useful variants such as `desk-lamp-hero.glb` or `studio-softbox-1k.hdr`. Keep originals and web derivatives in separate `source/` and `web/` subdirectories when a project needs both.

| Directory                  | Content                                                            | Web preparation                                                                                                                                                                                                                                 |
| -------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`models/`](models/)       | Meshes, props, rigs, scene files and exports                       | Keep editable `.blend` files as sources where useful. Export `.glb` or `.gltf`, check scale, normals, UVs and animations, then measure triangles, draw calls and transfer size. Validate compressed exports with the actual loader and decoder. |
| [`textures/`](textures/)   | PBR maps, masks, atlases and baked details                         | Record map purpose, use the correct color space for color and data maps, and retain the resolution required in the scene. Use PNG when lossless data is needed and consider KTX2 where supported and measured.                                  |
| [`hdri/`](hdri/)           | Environment lighting and reflection maps                           | Keep `.hdr` or `.exr` masters if needed. Use the smallest version that preserves lighting and reflections. Check the loader, tone mapping and device memory.                                                                                    |
| [`fonts/`](fonts/)         | Font binaries and family license files                             | Prefer a publisher-supplied `.woff2` with only the weights the site uses. Subset or convert only when the family license allows it. Verify glyph coverage and keep the family license and notices.                                              |
| [`images/`](images/)       | Photography, illustrations, SVGs and poster frames                 | Supply responsive sizes and dimensions. Use AVIF or WebP where appropriate, inspect SVGs before inlining, and set meaningful alt text for informative images.                                                                                   |
| [`videos/`](videos/)       | Footage, loops, exports and captions                               | Choose tested MP4 or WebM encodes at sensible dimensions and bitrates. Use a poster, defer decorative video loading where appropriate, and provide captions when the content requires them.                                                     |
| [`generated/`](generated/) | Original procedural or generated outputs and editable source files | Record the generator or tool, relevant input provenance and governing terms. Optimize delivery variants using the rules for their actual format.                                                                                                |

## Acquisition and delivery

1. Identify the project, the intended use and the exact files needed. Check the asset's own page and included license for commercial use, modifications, hosting and redistribution. Review applicable rights for recognizable people, artwork, trademarks or property. Download only the needed files and resolutions. For packs with one download, retain only the selected files and the applicable notices.
2. Keep a source permalink and license permalink or license file. Capture the applicable attribution and note modifications where required. Use a user-provided source or tool name and version for original work. Check the terms for any generator and third-party inputs before publishing generated work.
3. Record each retained asset or deployable derivative. Keep restricted source files out of shared version control and use a local ignored location such as `.cache/assets/` when the license allows local storage only or limits redistribution. Store credited derivatives with their original provenance. Place credit in the shipped site or its accessible credits page when the license requires public attribution. A registry entry alone does not satisfy public credit.
4. Optimize and test in the consuming site. Import the files the site uses, or put only the required delivery variants in that site's `public/` directory. Confirm the site's `dist/` contains the required media and notices. Leave raw sources and unrelated assets outside the deployment. For remotely hosted fonts or media, also verify that the provider allows that delivery method.

## Registry fields

The CSV is the inventory of locally retained project assets. It starts with a header and zero entries. Use one row per local file and standard CSV quoting for URLs or text with commas. Use repository-relative paths with forward slashes and unique paths, including for derivatives. Records can point to ignored local files without distributing them.

| Field                 | What to enter                                                                                                                                                               |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `asset_name`          | Human-readable name with a variant when needed.                                                                                                                             |
| `source`              | Item permalink and creator, or the project, generator and version for original work.                                                                                        |
| `license`             | Exact license name or identifier and a link or local path to the applicable text. If rights cannot be verified, hold the file out of deployment.                            |
| `attribution`         | Required credit, with author, title, source, license and modifications when applicable. Use `Not required` when confirmed, and record any voluntary credit you plan to use. |
| `local_file_path`     | Repository-relative path to the actual file, including any `source/` or `web/` subdirectory.                                                                                |
| `file_format`         | Format such as `GLB`, `HDR`, `WOFF2`, `AVIF`, `SVG` or `MP4`.                                                                                                               |
| `optimization_status` | `source-only`, `pending`, `optimized`, or `verified`. Use `verified` after checking the delivery variant in its consuming site and build.                                   |

For project-specific budgets and results, record dimensions, file size, or mesh counts alongside the site's design or build notes.

## Instanced miniature vegetation

For foliage clusters in Blender 5.3, link copies of a mesh under a common Empty and enable GPU instances in the glTF exporter. Inspect the GLB for `EXT_mesh_gpu_instancing` and check the rendered result in the browser. Tokyo Miniature grouped 1,232 placements into seven canopy meshes. Its GLB fell from 2.32 MB to 0.96 MB between the detailed mesh-batched revision and the instanced revision. [Project measurements](../apps/tokyo-miniature/README.md)
