# particle-effects

A seeded point sphere with a reversible scatter slider. Change count, color, scatter vectors or source positions.

From the WebStudio root, run `npm --prefix templates/particle-effects run dev` to preview this source or `npm --prefix templates/particle-effects run build` to compile TypeScript and produce its local `dist/`.

Create an independent app with `npm run create:site -- my-site particle-effects`. From the root, run `npm install --offline --ignore-scripts` to synchronize the single workspace lockfile, then `npm run dev --workspace apps/my-site` or `npm run build --workspace apps/my-site`. Keep the app at this depth to reuse the root configuration. Edit `src/App.tsx` and `src/base.css` to change the interaction, content and theme. See [the template guide](../../docs/templates.md) for access and motion behavior.
