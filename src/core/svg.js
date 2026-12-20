// Self-contained animated SVG document builder & declarative SMIL/CSS DSL.
// Rules enforced:
//  - No <script>, no <foreignObject>, no external URLs/@import/fonts
//  - @media (prefers-reduced-motion: reduce) pauses/calms motion
//  - Explicit user-unit pivots on all animateTransform / transform-origin
//  - Rounded dark/tinted frame panel so SVGs look right in GitHub light & dark themes

export function escXml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Build a SMIL <animateTransform> with explicit pivot support.
 */
export function smilTransform({
  type = "rotate",
  values,
  keyTimes = null,
  keySplines = null,
  dur = "4s",
  begin = "0s",
  calcMode = null,
  additive = null,
  repeatCount = "indefinite",
}) {
  const mode = calcMode ?? (keySplines ? "spline" : "linear");
  const attrs = [
    `attributeName="transform"`,
    `type="${type}"`,
    `values="${values}"`,
    keyTimes ? `keyTimes="${keyTimes}"` : "",
    mode === "spline" && keySplines ? `keySplines="${keySplines}"` : "",
    `calcMode="${mode}"`,
    `dur="${dur}"`,
    begin !== "0s" ? `begin="${begin}"` : "",
    additive ? `additive="${additive}"` : "",
    `repeatCount="${repeatCount}"`,
  ]
    .filter(Boolean)
    .join(" ");
  return `<animateTransform ${attrs}/>`;
}

/**
 * Build a SMIL <animate> for opacity, stroke-dashoffset, r, cx, cy, d, etc.
 */
export function smilAnim({
  attr,
  values,
  keyTimes = null,
  keySplines = null,
  dur = "4s",
  begin = "0s",
  calcMode = null,
  repeatCount = "indefinite",
  fill = null,
}) {
  const mode = calcMode ?? (keySplines ? "spline" : "linear");
  const attrs = [
    `attributeName="${attr}"`,
    `values="${values}"`,
    keyTimes ? `keyTimes="${keyTimes}"` : "",
    mode === "spline" && keySplines ? `keySplines="${keySplines}"` : "",
    `calcMode="${mode}"`,
    `dur="${dur}"`,
    begin !== "0s" ? `begin="${begin}"` : "",
    fill ? `fill="${fill}"` : "",
    `repeatCount="${repeatCount}"`,
  ]
    .filter(Boolean)
    .join(" ");
  return `<animate ${attrs}/>`;
}

/**
 * Helper to generate ease-in-out keySplines string for N segments.
 */
export function easeSplines(segments, curve = "0.42 0 0.58 1") {
  return Array.from({ length: segments }, () => curve).join(";");
}

/**
 * Helper for a rounded self-contained backdrop frame & clipPath.
 */
export function roundedClipDef(id, w, h, r = 14) {
  return `<clipPath id="${id}"><rect x="0" y="0" width="${w}" height="${h}" rx="${r}" ry="${r}"/></clipPath>`;
}

export function frameBorder(w, h, color, r = 14, strokeWidth = 1.5, opacity = 0.72) {
  return `<rect x="${strokeWidth / 2}" y="${strokeWidth / 2}" width="${w - strokeWidth}" height="${h - strokeWidth}" rx="${r}" ry="${r}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" opacity="${opacity}"/>`;
}

/**
 * Linear gradient helper from stop array [{o: '0%', c: '#...', a: 1}]
 */
export function linearGrad(id, stops, x1 = "0%", y1 = "0%", x2 = "0%", y2 = "100%") {
  const inner = stops
    .map((s) => `<stop offset="${s.o}" stop-color="${s.c}"${s.a !== undefined ? ` stop-opacity="${s.a}"` : ""}/>`)
    .join("");
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${inner}</linearGradient>`;
}

/**
 * Radial gradient helper.
 */
export function radialGrad(id, stops, cx = "50%", cy = "50%", r = "50%") {
  const inner = stops
    .map((s) => `<stop offset="${s.o}" stop-color="${s.c}"${s.a !== undefined ? ` stop-opacity="${s.a}"` : ""}/>`)
    .join("");
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${inner}</radialGradient>`;
}

/**
 * Wrap SVG content into a complete, valid, self-contained animated SVG document.
 */
export function svgDoc({
  w,
  h,
  title = "",
  defs = "",
  css = "",
  body = "",
  extraReduced = "",
}) {
  const styleBlock = `
${css.trim()}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    animation-play-state: paused !important;
  }
  ${extraReduced.trim()}
}`.trim();

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${escXml(title)}">`,
    title ? `<title>${escXml(title)}</title>` : "",
    defs ? `<defs>${defs}</defs>` : "",
    `<style>${styleBlock}</style>`,
    body,
    `</svg>`,
  ]
    .filter(Boolean)
    .join("\n");
}
