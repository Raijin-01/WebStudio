# physics-interaction

A bounded 2D body with pointer capture, throw velocity, wall collisions and keyboard placement. Change the body and boundary dimensions together.

From the WebStudio root, run `npm --prefix templates/physics-interaction run dev` to preview this source or `npm --prefix templates/physics-interaction run build` to compile TypeScript and produce its local `dist/`.

Create an independent app with `npm run create:site -- my-site physics-interaction`. From the root, run `npm install --offline --ignore-scripts` to synchronize the single workspace lockfile, then `npm run dev --workspace apps/my-site` or `npm run build --workspace apps/my-site`. Keep the app at this depth to reuse the root configuration. Edit `src/App.tsx` and `src/base.css` to change the interaction, content and theme. See [the template guide](../../docs/templates.md) for access and motion behavior.
