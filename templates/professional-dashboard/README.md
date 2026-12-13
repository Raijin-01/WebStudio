# professional-dashboard

A filterable, semantic service-latency table with a result count and responsive navigation. Replace the local readings with your own data source.

From the WebStudio root, run `npm --prefix templates/professional-dashboard run dev` to preview this source or `npm --prefix templates/professional-dashboard run build` to compile TypeScript and produce its local `dist/`.

Create an independent app with `npm run create:site -- my-site professional-dashboard`. From the root, run `npm install --offline --ignore-scripts` to synchronize the single workspace lockfile, then `npm run dev --workspace apps/my-site` or `npm run build --workspace apps/my-site`. Keep the app at this depth to reuse the root configuration. Edit `src/App.tsx` and `src/base.css` to change the interaction, content and theme. See [the template guide](../../docs/templates.md) for access and motion behavior.
