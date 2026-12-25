# Gearbox2D vendoring

Gearbox2D ships as an ES module bundle. This folder is where the browser-side
engine lives. Populate it once with:

```sh
# From the repo root (MassInertia/).
npm install gearbox2d
mkdir -p wwwroot/lib/gearbox2d
cp -r node_modules/gearbox2d/dist/* wwwroot/lib/gearbox2d/
```

The package layout may change between releases — adjust the `cp` source path
if needed. The wrapper in `wwwroot/js/physics.js` only depends on the default
export and the `shapes`, `bodyTypes`, `polygon` namespaces, so a broken layout
will surface as a single import error at boot.

If you prefer a CDN, point the importmap in `wwwroot/index.html` at
`https://unpkg.com/gearbox2d@latest/dist/index.js` (or similar) and skip the
npm step.