# WebStudio

WebStudio is an npm workspace for independent React, Vite and TypeScript websites and the packages they share. Run `npm ci` at the repository root after cloning. The install creates the empty `apps/` directory, which Git cannot track on its own.

## Workspace layout

See [the library inventory](docs/libraries.md) for installed versions, workspace ownership, licenses and instructions for using the shared Vite and TypeScript configuration.

- `apps/` holds one workspace per website. Each site owns its entry point, configuration, runtime dependencies and build output.
- `packages/` contains five private `@webstudio/*` workspaces. See the [component guide](docs/components.md) for the UI, animation, physics, shader and Three.js APIs.
- [Assets](assets/README.md) organizes models, textures, HDRIs, fonts, images, videos and generated work. The [asset registry](assets/registry.csv) records provenance, rights and optimization status.
- [Design references](references/README.md) maps 14 website styles to sources, implementation libraries and review criteria. `references/screenshots/` is available for project-specific reference captures where permitted.
- `templates/` contains eight independently buildable starters and a blank option. The [template guide](docs/templates.md) covers selection, generation and deployment. Cross-workspace and browser tests live under `tests/`.
- `.agents/skills/` and `.codex/` hold repository-specific skills and Codex configuration.

## Adding a website

Before choosing the visual direction, open relevant references from the [style index](references/README.md#website-style-index) and record the decisions they inform. Acquire only the assets the project needs and record them in the asset registry.

When a site is requested, run `npm run create:site -- <site> [template]` from the root. Omit the template for a blank React, Vite and TypeScript workspace. Run `npm install --offline --ignore-scripts` to register the generated workspace in the existing lockfile and link its installed dependencies.

Declare each shared package used by a site in its manifest with a version matching the local package. Shared React libraries should declare React as a peer dependency. Keep site-specific environment settings in the site's directory and supply production values through the deployment host.

For a site in `apps/storefront`, run the following from the root:

```sh
npm run dev --workspace apps/storefront
npm run build --workspace apps/storefront
```

Configure each deployment to check out the full repository, run `npm ci` at the root, build the selected workspace and publish its own `apps/<site>/dist/`. If a shared package requires compilation, include that prerequisite in the consuming site's build.

Run `npm pkg get name --workspaces` to list workspace members. The root `npm run build` runs available workspace build scripts.

The root `npm run typecheck` checks shared code and available workspace typecheck scripts. For final setup results, integration limitations and measured bundle sizes, see [the setup report](docs/setup-report.md).
