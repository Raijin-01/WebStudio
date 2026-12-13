import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { build, preview } from "vite";
export async function startPreview(
  root: string,
  configFile = path.join(root, "vite.config.mts"),
) {
  const outDir = await mkdtemp(path.join(tmpdir(), "webstudio-build-"));
  const clean = () => rm(outDir, { recursive: true, force: true });
  try {
    const config = {
      root,
      configFile,
      logLevel: "silent" as const,
      build: { outDir },
    };
    await build(config);
    const server = await preview({
      ...config,
      preview: { host: "127.0.0.1", port: 0 },
    });
    return {
      url: server.resolvedUrls!.local[0],
      async close() {
        try {
          await server.close();
        } finally {
          await clean();
        }
      },
    };
  } catch (error) {
    await clean();
    throw error;
  }
}
