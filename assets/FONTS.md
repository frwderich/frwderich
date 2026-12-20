# Fonts & Licensing

This profile converts typography directly into **vector `<path>` outlines** inside every animated SVG so rendering is 100% identical across browsers, operating systems, GitHub Camo, and offline previews — with zero external font requests, zero `@import`, and zero `<foreignObject>`.

## Outlined OFL Fonts Used
1. **Cinzel** — by Natanael Gama (Google Fonts)
   - Role: Display titles, heraldic nameplate, section crest headers
   - License: **SIL Open Font License 1.1 (OFL-1.1)**
   - URL: https://fonts.google.com/specimen/Cinzel
2. **Almendra** — by Ana Sanfelippo (Google Fonts)
   - Role: Medieval storybook accents and tavern/banner subtitles
   - License: **SIL Open Font License 1.1 (OFL-1.1)**
   - URL: https://fonts.google.com/specimen/Almendra
3. **Crimson Text** — by Sebastian Kosch (Google Fonts)
   - Role: Crisp readable ledger numbers, dates, metadata, and card descriptions inside SVGs
   - License: **SIL Open Font License 1.1 (OFL-1.1)**
   - URL: https://fonts.google.com/specimen/Crimson+Text

All font files reside locally in `src/fonts/` solely for build-time glyph outlining (`opentype.js`). Every piece of information rendered in SVG also exists as real searchable Markdown text inside `README.md`.
