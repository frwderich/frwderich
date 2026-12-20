// Self-contained animated pixel-art SVG document builder & validated SMIL DSL.
// Rules enforced:
//  - No <script>, no <foreignObject>, no external URLs/@import/fonts
//  - shape-rendering="crispEdges" for razor-sharp authentic pixel art
//  - @media (prefers-reduced-motion: reduce) pauses/calms motion
//  - Built-in strict keyTimes/values/keySplines sanity checks at build time

export function escXml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function splitList(val) {
  return String(val ?? "")
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/** Validate SMIL timing lists at build time so no broken animation can ever ship. */
function validateSmil(kind, { values, keyTimes, keySplines, calcMode }) {
  const vals = splitList(values);
  if (vals.length === 0) {
    throw new Error(`Invalid SMIL ${kind}: empty values`);
  }
  if (keyTimes !== null && keyTimes !== undefined && keyTimes !== "") {
    const kt = splitList(keyTimes).map(Number);
    if (kt.length !== vals.length) {
      throw new Error(`Invalid SMIL ${kind}: values (${vals.length}) !== keyTimes (${kt.length})`);
    }
    if (kt.some((n) => Number.isNaN(n) || n < 0 || n > 1)) {
      throw new Error(`Invalid SMIL ${kind}: keyTimes out of [0,1]: ${keyTimes}`);
    }
    if (kt[0] !== 0 || kt[kt.length - 1] !== 1) {
      throw new Error(`Invalid SMIL ${kind}: keyTimes must start at 0 and end at 1 (got ${keyTimes})`);
    }
    for (let i = 1; i < kt.length; i++) {
      if (kt[i] < kt[i - 1]) {
        throw new Error(`Invalid SMIL ${kind}: keyTimes not monotonic: ${keyTimes}`);
      }
    }
    if (calcMode === "spline") {
      const ks = splitList(keySplines);
      if (ks.length !== kt.length - 1) {
        throw new Error(`Invalid SMIL ${kind}: keySplines (${ks.length}) !== segments (${kt.length - 1})`);
      }
      for (const seg of ks) {
        const nums = seg.split(/[\s,]+/).map(Number);
        if (nums.length !== 4 || nums.some((n) => Number.isNaN(n))) {
          throw new Error(`Invalid SMIL ${kind}: malformed keySpline "${seg}"`);
        }
        if (nums[0] < 0 || nums[0] > 1 || nums[2] < 0 || nums[2] > 1) {
          throw new Error(`Invalid SMIL ${kind}: spline x out of [0,1] "${seg}"`);
        }
      }
    }
  }
}

/**
 * Build a validated SMIL <animateTransform>.
 */
export function smilTransform({
  type = "rotate",
  values,
  keyTimes = null,
  keySplines = null,
  dur = "4s",
  begin = "0s",
  calcMode = null,
  additive = "sum",
  repeatCount = "indefinite",
}) {
  const mode = calcMode ?? (keySplines ? "spline" : "linear");
  validateSmil(`transform:${type}`, { values, keyTimes, keySplines, calcMode: mode });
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
 * Build a validated SMIL <animate>.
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
  validateSmil(`attr:${attr}`, { values, keyTimes, keySplines, calcMode: mode });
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

/** Pixel-notched clipPath retained for the existing profile components. */
export function roundedClipDef(id, w, h, r = 14) {
  const notch = Math.max(1, Math.min(Math.round(r), Math.floor(Math.min(w, h) / 4)));
  const d = `M${notch},0 H${w - notch} V${notch} H${w} V${h - notch} H${w - notch} V${h} H${notch} V${h - notch} H0 V${notch} H${notch} Z`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>`;
}

/** Pixel-notched border retained for the existing profile components. */
export function frameBorder(w, h, color, r = 14, strokeWidth = 1.5, opacity = 0.72) {
  const notch = Math.max(1, Math.min(Math.round(r), Math.floor(Math.min(w, h) / 4)));
  const inset = strokeWidth / 2;
  const d = `M${notch},${inset} H${w - notch} V${notch} H${w - inset} V${h - notch} H${w - notch} V${h - inset} H${notch} V${h - notch} H${inset} V${notch} H${notch} Z`;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" opacity="${opacity}" stroke-linejoin="miter"/>`;
}

/** Gradient helpers retained for profile components that still use layered shading. */
export function linearGrad(id, stops, x1 = "0%", y1 = "0%", x2 = "0%", y2 = "100%") {
  const inner = stops
    .map((s) => `<stop offset="${s.o}" stop-color="${s.c}"${s.a !== undefined ? ` stop-opacity="${s.a}"` : ""}/>`)
    .join("");
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${inner}</linearGradient>`;
}

export function radialGrad(id, stops, cx = "50%", cy = "50%", r = "50%") {
  const inner = stops
    .map((s) => `<stop offset="${s.o}" stop-color="${s.c}"${s.a !== undefined ? ` stop-opacity="${s.a}"` : ""}/>`)
    .join("");
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${inner}</radialGradient>`;
}

/**
 * Swap between N discrete frames cleanly with zero ghosting or double-exposure.
 * Uses strict calcMode="discrete" visibility toggles synchronized to dur/begin.
 */
export function frameCycle(frames, { dur = "1.2s", begin = "0s", order = null } = {}) {
  const seq = order || frames.map((_, i) => i);
  const n = seq.length;
  const kt = Array.from({ length: n + 1 }, (_, i) => +(i / n).toFixed(4));
  const ktStr = kt.map((v, i) => (i === n ? "1" : String(v))).join(";");
  return frames
    .map((content, idx) => {
      const vals = [];
      for (let s = 0; s < n; s++) {
        vals.push(seq[s] === idx ? "visible" : "hidden");
      }
      vals.push(vals[0]);
      const initVis = seq[0] === idx ? "visible" : "hidden";
      return `<g visibility="${initVis}">${smilAnim({
        attr: "visibility",
        values: vals.join(";"),
        keyTimes: ktStr,
        calcMode: "discrete",
        dur,
        begin,
      })}${content}</g>`;
    })
    .join("");
}

/**
 * Show content only during specified normalized intervals [[t0, t1], ...] in a loop.
 * Uses strict discrete visibility switching so zero ghost overlap ever occurs.
 */
export function windowVis(content, windows, { dur, begin = "0s" }) {
  // Build sorted breakpoints from 0..1
  const eps = new Set([0, 1]);
  for (const [a, b] of windows) {
    eps.add(Math.max(0, Math.min(1, a)));
    eps.add(Math.max(0, Math.min(1, b)));
  }
  const pts = Array.from(eps).sort((a, b) => a - b);
  const isOn = (t) => windows.some(([a, b]) => t >= a && t < b);
  const vals = pts.map((t, i) => {
    if (i === pts.length - 1) return isOn(0) ? "visible" : "hidden";
    return isOn(t) ? "visible" : "hidden";
  });
  // Simplify consecutive duplicate points except endpoints
  const kt = [pts[0]];
  const vv = [vals[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    if (vals[i] !== vv[vv.length - 1]) {
      kt.push(pts[i]);
      vv.push(vals[i]);
    }
  }
  kt.push(1);
  vv.push(vals[vals.length - 1]);
  return `<g visibility="${vv[0]}">${smilAnim({
    attr: "visibility",
    values: vv.join(";"),
    keyTimes: kt.map((n) => (n === 0 || n === 1 ? String(n) : n.toFixed(4))).join(";"),
    calcMode: "discrete",
    dur,
    begin,
  })}${content}</g>`;
}

/**
 * Helper for a pixel-notched clipPath matching the beveled RPG frame.
 */
export function pixelClipDef(id, w, h, notch = 2) {
  if (notch <= 0) {
    return `<clipPath id="${id}"><rect x="0" y="0" width="${w}" height="${h}"/></clipPath>`;
  }
  const d = `M${notch},0 H${w - notch} V${notch} H${w} V${h - notch} H${w - notch} V${h} H${notch} V${h - notch} H0 V${notch} H${notch} Z`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>`;
}

/**
 * Wrap SVG content into a complete, valid, self-contained pixel-art animated SVG document.
 * vw/vh define the logical pixel grid; w/h define the display size.
 */
export function svgDoc({
  w,
  h,
  vw = w,
  vh = h,
  title = "",
  defs = "",
  css = "",
  body = "",
  extraReduced = "",
}) {
  const styleBlock = `
svg, * { shape-rendering: crispEdges; }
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
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${vw} ${vh}" shape-rendering="crispEdges" role="img" aria-label="${escXml(title)}">`,
    title ? `<title>${escXml(title)}</title>` : "",
    defs ? `<defs>${defs}</defs>` : "",
    `<style>${styleBlock}</style>`,
    body,
    `</svg>`,
  ]
    .filter(Boolean)
    .join("\n");
}
