import { cp, mkdir, readFile, realpath, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import process from "node:process";

const root = fileURLToPath(new URL("../", import.meta.url));
const templates = [
  "blank",
  "cinematic-product",
  "interactive-3d",
  "creative-editorial",
  "professional-dashboard",
  "particle-effects",
  "physics-interaction",
  "infinite-canvas",
  "immersive-3d-world",
];
async function createSite(args) {
  const [name, template = "blank"] = args;
  if (
    args.length > 2 ||
    !name ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) ||
    name.length > 80 ||
    /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(name)
  ) {
    throw new Error(
      "Usage: npm run create:site -- <lowercase-project-name> [template]. Use letters, digits and single hyphens.",
    );
  }
  if (!templates.includes(template))
    throw new Error("Available templates: " + templates.join(", "));
  const apps = path.join(root, "apps");
  await mkdir(apps, { recursive: true });
  if ((await realpath(apps)) !== path.join(await realpath(root), "apps"))
    throw new Error("apps must be a directory inside WebStudio.");
  const source = path.join(root, "templates", template),
    dest = path.join(apps, name);
  const manifest = JSON.parse(
    await readFile(path.join(source, "package.json"), "utf8"),
  );
  manifest.name = "@webstudio-sites/" + name;
  try {
    await mkdir(dest);
  } catch (error) {
    if (error.code === "EEXIST")
      throw new Error("Destination already exists: " + dest, { cause: error });
    throw error;
  }
  try {
    for (const file of [
      "src",
      "vite.config.mts",
      "tsconfig.json",
      "index.html",
    ])
      await cp(path.join(source, file), path.join(dest, file), {
        recursive: true,
        errorOnExist: true,
        force: false,
      });
    await writeFile(
      path.join(dest, "package.json"),
      JSON.stringify(manifest, null, 2) + "\n",
    );
    const readme = await readFile(path.join(source, "README.md"), "utf8");
    const usage = `From the WebStudio root:\n\n\x60\x60\x60sh\nnpm install --offline --ignore-scripts\nnpm run dev --workspace apps/${name}\nnpm run build --workspace apps/${name}\n\x60\x60\x60\n\nDeploy the contents of \x60apps/${name}/dist/\x60. Edit \x60src/App.tsx\x60 and \x60src/base.css\x60 to customize this starter.\n`;
    const description = readme.trim().split(/\r?\n\s*\r?\n/)[1];
    await writeFile(
      path.join(dest, "README.md"),
      "# " + name + "\n\n" + description + "\n\n" + usage,
    );
    process.stdout.write(`Created apps/${name} from ${template}.\n${usage}`);
  } catch (error) {
    await rm(dest, { recursive: true, force: true });
    throw error;
  }
}
try {
  await createSite(process.argv.slice(2));
} catch (error) {
  process.stderr.write(error.message + "\n");
  process.exitCode = 1;
}
