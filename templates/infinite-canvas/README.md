# infinite-canvas

An unbounded spatial board with pointer-centered wheel zoom, pointer and keyboard panning, zoom controls and HTML note navigation.

From the WebStudio root, run `npm --prefix templates/infinite-canvas run dev` to preview this source or `npm --prefix templates/infinite-canvas run build` to compile TypeScript and produce its local `dist/`.

Create an independent app with `npm run create:site -- my-site infinite-canvas`. From the root, run `npm install --offline --ignore-scripts` to synchronize the single workspace lockfile, then `npm run dev --workspace apps/my-site` or `npm run build --workspace apps/my-site`. Keep the app at this depth to reuse the root configuration. Edit `src/App.tsx` and `src/base.css` to change the interaction, content and theme. See [the template guide](../../docs/templates.md) for access and motion behavior.
