# WebStudio operating guide

## Scope and project creation

- Create websites only when requested, in `apps/<site>/`. Never modify unrelated applications or overwrite existing work. Inspect the current workspace and task scope first.
- Use `npm run create:site -- <site> [template]` from the root. Choose among the nine modes in [templates](docs/templates.md); omit the template for blank when custom architecture is preferable. Default to React, Vite and TypeScript.
- Give each site its own dev/build scripts and independently deployable `apps/<site>/dist/`. Build from the full repository with `npm run build --workspace apps/<site>`. Never depend on another app. Templates are outside npm workspace globs.
- Follow the template guide for workspace linking. Use npm from the root, one root `package-lock.json`, and dependencies declared in the consuming workspace. Verify manifest changes with `npm pkg get name --workspaces`.

## Skills and design

- Use [premium-web-design](.agents/skills/premium-web-design/SKILL.md) as the primary design coordinator. Select only relevant specialists from the [skill inventory](docs/skills.md); focused fixes can go directly to their specialist. Do not load all 26 skills. Check discovery and paths for machine-specific skills.
- Reuse installed third-party skills. Resolve overlaps using explicit task instructions and this guide first, then the coordinator's ownership: art-direction skills own visual decisions; specialists own their implementation or verification domain. Assign one owner per decision and reconcile conflicts before coding.
- Establish purpose, audience, primary actions, typography, palette, composition, visual hierarchy and motion direction before implementation. For websites and substantial visual changes, open relevant examples or technical references from the [design catalog](references/README.md). Link the sources and explain the decisions they informed in project notes or the handoff.
- Aim for distinctive, professional design suited to the content; avoid generic AI layouts. Starters supply foundations, not a required appearance. Reuse suitable [shared components](docs/components.md), and create custom components when they improve the design.

## Libraries and integrations

- Inspect manifests, the lockfile and [library inventory](docs/libraries.md) before installing anything. Reuse workspace libraries; add only genuinely necessary free dependencies after checking version/peer compatibility and licensing. Request approval before breaking upgrades. Update the consuming manifest, root lockfile and inventory together.
- Keep reusable code in the relevant one of the five `@webstudio/*` packages; expose supported entry points and import by package name. Preserve API compatibility and verify affected consumers after shared changes.
- Use Context7 for technical documentation, Playwright for browser interaction and visual tests, and Chrome DevTools for console/network debugging and performance traces. Use shadcn when suitable, Blender MCP for 3D asset creation when available, and Figma, GitHub, Vercel or Supabase when relevant and connected.
- Consult [integration setup and limitations](docs/plugins.md), then check live tool availability and connection status. Configuration or past success is not proof of a working integration now. Report unavailable tools and any fallback used; never invent results. Preserve existing MCP configuration unless the task requires a change.

## Quality and completion

- Inspect actual browser screenshots at desktop, tablet and mobile sizes. Evaluate typography, spacing, alignment, composition, overflow and content hierarchy; fix weak areas and repeat affected checks. Test important interactions, keyboard/focus behavior, animation timing and reduced-motion behavior. Provide semantic HTML, accessible names, contrast and alternatives to pointer-only or visual-only actions.
- For 3D, optimize geometry, textures, shaders and draw calls; use lazy loading/code splitting and useful WebGL fallbacks. Monitor bundle sizes and rendering performance. Label measurements with environment and method, distinguish estimates, and never infer real GPU performance from software WebGL tests.
- Before declaring a site complete, run its TypeScript check and production build, relevant interaction tests, console-error checks, and visual/responsive tests. Starter builds run `tsc --noEmit` before Vite; root `npm run typecheck` checks shared/config/test code, then runs available workspace typecheck scripts, including generated apps. Run it with applicable lint and tests. Rebuild affected sites after code or shared dependency changes.
- Report what changed, checks actually run, visual evidence, unresolved issues and untested environments. A build alone does not establish visual quality or accessibility. Never present prior-phase results as current tests.

## Assets, security and improvement

- Acquire assets only for an identified project need. Follow the [asset workflow](assets/README.md), verify each item's rights, and record every acquired/generated project asset and delivery derivative in [the registry](assets/registry.csv). Ship required attribution and only the assets the site needs; avoid bulk downloads and unnecessary network requests.
- Keep secrets in ignored local environment files or deployment settings; commit only sanitized examples. Do not expose credentials in output or execute unreviewed third-party scripts. Use free resources unless explicitly authorized otherwise. Obtain approval before creating paid resources or deploying publicly.
- Preserve verified reusable components and techniques. Document significant tested improvements in the relevant existing guide; improve WebStudio-authored skills only with evidence. Do not automatically rewrite third-party skills. Keep detailed technical guidance in documentation or specialists, and protect existing sites when evolving shared packages.
