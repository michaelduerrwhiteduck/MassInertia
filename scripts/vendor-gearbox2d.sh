#!/usr/bin/env bash
# Vendor Gearbox2D into wwwroot/lib/gearbox2d so Blazor can serve it.
#
# Gearbox2D's engine.js dynamically imports the WASM glue via a relative path
# ("../../dist/wasm/gearbox-module-*.js"), and the WASM binary is located
# relative to that glue module. The whole dist/ directory layout must therefore
# be preserved verbatim — we copy dist/ -> wwwroot/lib/gearbox2d/dist/.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$ROOT/wwwroot/lib/gearbox2d"

cd "$ROOT"

if [ ! -d node_modules/gearbox2d ]; then
    echo ">> installing gearbox2d"
    npm install gearbox2d
fi

if [ ! -d node_modules/gearbox2d/dist ]; then
    echo "!! gearbox2d dist/ not found" >&2
    exit 1
fi

mkdir -p "$DEST"

# Preserve the dist/ prefix so the engine's relative imports keep resolving.
echo ">> copying node_modules/gearbox2d/dist -> $DEST/dist"
rm -rf "$DEST/dist"
cp -R node_modules/gearbox2d/dist "$DEST/dist"

echo ">> done. tree under $DEST/dist:"
find "$DEST/dist" -maxdepth 2 -type f | sort