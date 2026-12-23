# Profile build and preview

## Build

Install the project dependencies once, then regenerate the visual assets and profile text:

```sh
npm ci
npm run build
npm run build:readme
npm run todo
npm run lint:svg
npm run verify
```

The profile data lives in `profile.config.yml`; the public GitHub statistics snapshot lives in `data/stats.json`.

## Visual inspection

```sh
npm run preview
```

This renders `README.md` with GitHub's Markdown API, embeds the local SVGs, checks image loading and horizontal overflow at desktop and mobile widths, and saves screenshots to `tools/verify-out/`.

## GitHub rendering limits

The README is rendered by GitHub's Markdown service, not as a standalone webpage. Its HTML sanitizer removes site CSS and JavaScript. GitHub's SVG documentation also says inline SVG scripting and animation are unsupported. The profile therefore uses static SVG panels: layered geometry, gradients, highlights, and perspective remain visible as a complete design even when no motion runs. It does not rely on hover CSS, JavaScript, external fonts, filters, or remote image assets.

The daily workflow refreshes the available public statistics and rebuilds the assets and README. No hourly scene or phase switching is used.
