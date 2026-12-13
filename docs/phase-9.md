# Phase 9: permanent operating guide

Completed December 3, 2026. Scope: documentation only; Phase 10 remains unstarted.

## Changes

Replaced the short root AGENTS.md with a permanent operating guide covering project generation, selective skill routing and conflict ownership, reference-led design, dependency maintenance, integrations, visual and responsive quality, accessibility, 3D performance evidence, completion checks, assets, security, costs and tested reuse. Detailed procedures remain in the existing linked documentation and specialist skills. No skills were rewritten.

## Workspace validation

- The generator supports nine modes: blank, cinematic-product, interactive-3d, creative-editorial, professional-dashboard, particle-effects, physics-interaction, infinite-canvas and immersive-3d-world. Blank is the default.
- All nine manifests provide an individual build that runs TypeScript before Vite. Templates are outside workspace globs; generated apps belong under apps/*.
- npm workspace discovery returns exactly the five shared packages: animations, physics, shaders, three-d-components and ui-components.
- All 23 project skill directories and the three documented global skill directories exist. The total remains 26.
- Guide links resolve locally. The external dependency versions in the library inventory match the root lockfile for the root and shared-package manifests; internal workspace dependencies are documented in the component guide.
- Before/after SHA-256 tree checks preserve the root manifest and lockfile, five packages, nine templates, generator, project skills, three global skills, project Codex configuration and global Codex configuration.
- AGENTS.md and this report pass the installed Prettier check.
- apps/ remains empty. No installation, website generation, application changes, deployment or paid-resource creation occurred.

## Inconsistencies and limitations

- The root TypeScript configuration excludes apps and templates. The new guide explicitly requires the site's own check/build; the root check alone is insufficient.
- The skill inventory records a previous successful discovery of all 26 skills. In this chat, ui-ux-pro-max exists on disk but is absent from the supplied skill catalog. Check discovery before relying on activation. Global skills are machine-specific.
- Blender tools now appear in this chat's tool inventory, so the older integration note's pending desktop-discovery check is partly superseded. No live Blender scene connection or GUI operation was tested in Phase 9.
- Playwright, Chrome DevTools, Context7 and shadcn tools are exposed. Tool exposure does not verify current connectivity. Historical Figma/Vercel authentication limitations and Supabase project-level limitations remain unverified here; no new account checks were performed.
- Existing integration configuration includes machine-specific absolute paths; global npx launchers can resolve newer versions. Configuration was preserved as requested.
- Phase 8's recorded builds/browser tests are historical evidence, not Phase 9 test runs. Its software-WebGL results do not establish real GPU performance. Existing large renderer chunks and device/accessibility/browser coverage limits still require site-specific evaluation.
- The checkout has no commits and its setup files were already untracked. Preservation uses before/after content hashes rather than a committed Git baseline.
- No code changed, so production builds, runtime tests and earlier integration smoke tests were not repeated. Validation here covers documentation consistency and preservation, not new runtime certification.
