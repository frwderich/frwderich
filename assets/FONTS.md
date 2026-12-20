# Fonts & Licensing

This profile uses a pixel-art visual aesthetic across SVGs and raster scenes.

## Primary Pixel Font Choice
- **Silkscreen** — by Jason Kottke (Google Fonts)
  - License: **SIL Open Font License 1.1 (OFL-1.1)**
  - URL: https://fonts.google.com/specimen/Silkscreen
- **Fallback / Display Alternative:** **Press Start 2P** — by CodeMan38 (Google Fonts)
  - License: **SIL Open Font License 1.1 (OFL-1.1)**
  - URL: https://fonts.google.com/specimen/Press+Start+2P

## Why GitHub README SVGs Use Safe Fallbacks
GitHub sanitizes README HTML and strips external `<link>` and `@import` requests inside inline/embedded SVGs when rendered via Camo. To guarantee crisp rendering everywhere (desktop, mobile, offline, Camo):
- Pixel text inside generated **raster PNG/GIF** assets can use our built-in 3×5 / 5×7 bitmap pixel font directly inside Python (`scripts/generate_scenes.py`), guaranteeing zero anti-aliasing and identical output on every OS.
- Generated **SVG** cards (`assets/ui/*.svg`, `assets/stats/*.svg`) use `shape-rendering="crispEdges"` for all geometric shapes, borders, bars, and pixel icons, with a clean monospace stack (`'Silkscreen', 'Press Start 2P', ui-monospace, 'Cascadia Mono', 'Courier New', monospace`) so text stays sharp, selectable, and legible even without external font loading.
