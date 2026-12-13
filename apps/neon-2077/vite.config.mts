import { mergeConfig } from "vite";
import workspace from "../../vite.config.mts";

export default mergeConfig(workspace, {
  build: { license: { fileName: "third-party-licenses.md" } },
});
