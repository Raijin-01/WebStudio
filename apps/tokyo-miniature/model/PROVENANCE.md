# Model provenance

WebStudio created the Yanaka architecture, streets, planting, vehicles, display base and shop graphics for Tokyo Miniature. All geometry was generated with the project's Python source inside Blender 5.3 through the desktop MCP. The street plan and building names are fictional.

The project retains the rights to this original artwork. There are no imported building kits, photographs, HDR environments or purchased models. The sign sheet contains original typeset artwork rasterized with Pillow using the workstation's installed Japanese typeface. The Blender source packs the sheet and the GLB embeds it. The font binary is not distributed.

The GLB uses Draco mesh compression and glTF GPU instancing. The browser loads the decoder from the site itself. The unmodified WebAssembly decoder and JavaScript wrapper come from the workspace installation of Three.js 0.187.0. The build emits the wrapper from that package. The upstream license and included third-party notices ship beside the decoder. [Draco license](https://github.com/google/draco/blob/main/LICENSE)

Open **Tokyo Miniature.blend** to edit the scene. The meshes are grouped by building and finish. Leaf clusters share seven meshes. The Python generator and its shop-detail module preserve the parameters, seed, dimensions, and mesh construction logic. To regenerate, execute `neighborhood.py` in Blender with `__file__` set to its absolute path. It writes this project's source and delivery GLB, creates a new scene, and restores the previously active scene when export completes.
