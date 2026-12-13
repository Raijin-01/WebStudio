import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { mergeConfig, type Plugin } from "vite";
import base from "../../vite.config.mts";
const require = createRequire(import.meta.url);
const decoderFile = "draco_wasm_wrapper.js";
const decoder = readFileSync(
  require.resolve("three/examples/jsm/libs/draco/gltf/" + decoderFile),
);
export default mergeConfig(base, {
  plugins: [
    {
      name: "local-draco-wrapper",
      configureServer(server) {
        server.middlewares.use("/draco/" + decoderFile, (_req, res) => {
          res.setHeader("Content-Type", "application/javascript");
          res.end(decoder);
        });
      },
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "draco/" + decoderFile,
          source: decoder,
        });
      },
    } satisfies Plugin,
  ],
});
