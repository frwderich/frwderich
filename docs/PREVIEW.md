# Building & Previewing Locally

## Prerequisites
- **Node.js ≥ 20** (tested on Node 26)
- OFL fonts are already bundled in `src/fonts/` solely for build-time `<path>` outlining via `opentype.js`.

## Commands
```bash
# Install dependencies (once)
npm install

# Build all 4 phase variants (pagi/siang/sore/malam), day-cycle.svg, and sync assets/current/
npm run build

# Rebuild README.md and TODO.md after editing profile.config.yml
npm run build:readme
npm run todo

# Manually preview any time-of-day phase locally
node src/select-phase.js --phase pagi
node src/select-phase.js --phase siang
node src/select-phase.js --phase sore
node src/select-phase.js --phase malam

# Fetch live GitHub GraphQL stats (falls back to data/stats.json if token missing)
GITHUB_TOKEN=ghp_xxx node src/fetch-stats.js
npm run build

# Lint all SVGs for forbidden tags, external URLs, crispEdges, and size budgets
npm run lint:svg

# Verify animation motion & zero console errors on Chromium, Firefox, and WebKit
npm run verify
```

## Editing Personal Data
All text, links, quests, projects, skills, education, medals, pinned repos, and quotes live in **`profile.config.yml`**. After editing it, run `npm run build && npm run build:readme && npm run todo && npm run lint:svg`.
