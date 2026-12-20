// Shared painterly-flat vector landscape helpers:
// layered hills, soft cumulus clouds, swaying grass blades, pines, birds, particles.

import { smilTransform, smilAnim, easeSplines } from "../core/svg.js";

/** Smooth organic cloud silhouette (2-3 overlapping curves, flat shaded base). */
export function drawCloud(
  p,
  { x = 0, y = 40, scale = 1, opacity = 0.78, drift = null } = {}
) {
  const anim = drift
    ? smilTransform({
        type: "translate",
        values: drift.values,
        dur: drift.dur,
        begin: drift.begin || "0s",
      })
    : "";
  return `<g transform="translate(${x} ${y}) scale(${scale})" opacity="${opacity}">
    <g>
      ${anim}
      <path d="M-48,8 C-52,2 -46,-6 -35,-6 C-31,-17 -15,-22 -4,-13 C4,-24 24,-25 32,-12 C44,-13 52,-4 49,8 Z"
        fill="${p.cloudMain}"/>
      <path d="M-47,8 C-30,5 30,5 49,8 C49,10 42,11 0,11 C-42,11 -48,10 -47,8 Z"
        fill="${p.cloudShade}" opacity="0.48"/>
    </g>
  </g>`;
}

/** Graceful painterly pine silhouette (never boxy or triangular). */
export function drawPine(p, { x = 0, y = 0, h = 90, color = null, rim = null, sway = false, swayDur = "7s", begin = "0s" } = {}) {
  const col = color || p.tree;
  const w = h * 0.34;
  const swayAnim = sway
    ? smilTransform({
        type: "rotate",
        values: "-1.1 0 0;1.2 0 0;-1.1 0 0",
        keyTimes: "0;0.5;1",
        keySplines: easeSplines(2),
        dur: swayDur,
        begin,
      })
    : "";
  const rimEl = rim
    ? `<path d="M0,${-h}
        C${w * 0.22},${-h * 0.82} ${w * 0.36},${-h * 0.74} ${w * 0.48},${-h * 0.66}
        L${w * 0.24},${-h * 0.64}
        C${w * 0.44},${-h * 0.52} ${w * 0.66},${-h * 0.45} ${w * 0.78},${-h * 0.38}
        L${w * 0.42},${-h * 0.36}
        C${w * 0.65},${-h * 0.26} ${w * 0.86},${-h * 0.2} ${w},${-h * 0.14}
        L0,${-h * 0.14} Z" fill="${rim}" opacity="0.16"/>`
    : "";
  return `<g transform="translate(${x} ${y})">
    <g>
      ${swayAnim}
      <rect x="${(-w * 0.08).toFixed(1)}" y="${(-h * 0.22).toFixed(1)}" width="${(w * 0.16).toFixed(1)}" height="${(h * 0.24).toFixed(1)}" fill="${col}"/>
      <path d="M0,${-h}
        C${w * 0.22},${-h * 0.82} ${w * 0.36},${-h * 0.74} ${w * 0.48},${-h * 0.66}
        L${w * 0.24},${-h * 0.64}
        C${w * 0.44},${-h * 0.52} ${w * 0.66},${-h * 0.45} ${w * 0.78},${-h * 0.38}
        L${w * 0.42},${-h * 0.36}
        C${w * 0.65},${-h * 0.26} ${w * 0.86},${-h * 0.2} ${w},${-h * 0.14}
        C${w * 0.4},${-h * 0.12} ${-w * 0.4},${-h * 0.12} ${-w},${-h * 0.14}
        C${-w * 0.86},${-h * 0.2} ${-w * 0.65},${-h * 0.26} ${-w * 0.42},${-h * 0.36}
        L${-w * 0.78},${-h * 0.38}
        C${-w * 0.66},${-h * 0.45} ${-w * 0.44},${-h * 0.52} ${-w * 0.24},${-h * 0.64}
        L${-w * 0.48},${-h * 0.66}
        C${-w * 0.36},${-h * 0.74} ${-w * 0.22},${-h * 0.82} 0,${-h} Z"
        fill="${col}"/>
      ${rimEl}
    </g>
  </g>`;
}

/** Swaying clump of painterly curved grass blades. */
export function drawGrassCluster(p, x, y, { scale = 1, color = null, hi = null, dur = "4.8s", begin = "0s", amp = 7 } = {}) {
  const c = color || p.grass;
  const h = hi || p.grassHi;
  const a = smilTransform({
    type: "rotate",
    values: `${-amp * 0.4} 0 0;${amp} 0 0;${-amp * 0.6} 0 0;${amp * 0.7} 0 0;${-amp * 0.4} 0 0`,
    keyTimes: "0;0.3;0.58;0.82;1",
    keySplines: easeSplines(4),
    dur,
    begin,
  });
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <g>
      ${a}
      <path d="M-4,0 Q-9,-11 -13,-18 Q-7,-12 -2,0 Z" fill="${c}"/>
      <path d="M-1,0 Q-2,-15 1,-24 Q3,-13 2,0 Z" fill="${h}"/>
      <path d="M2,0 Q8,-10 12,-16 Q7,-9 4,0 Z" fill="${c}"/>
    </g>
  </g>`;
}

/** Minimal graceful flying bird V-silhouette with wing flap + drift. */
export function drawBird(color, { startX = -30, endX = 880, y = 70, dur = "24s", begin = "0s", scale = 1, flapDur = "0.9s" } = {}) {
  const path = `M${startX},${y} Q${(startX + endX) / 2},${y - 18} ${endX},${y + 4}`;
  return `<g opacity="0.72">
    <animateMotion path="${path}" dur="${dur}" begin="${begin}" repeatCount="indefinite"/>
    <g transform="scale(${scale})">
      <path d="M-8,-2 Q-3,-5 0,0 Q3,-5 8,-2" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round">
        <animate attributeName="d"
          values="M-8,-2 Q-3,-6 0,0 Q3,-6 8,-2;M-8,2 Q-3,-1 0,0 Q3,-1 8,2;M-8,-2 Q-3,-6 0,0 Q3,-6 8,-2"
          keyTimes="0;0.5;1" calcMode="spline" keySplines="0.42 0 0.58 1;0.42 0 0.58 1" dur="${flapDur}" repeatCount="indefinite"/>
      </path>
    </g>
  </g>`;
}

/** Ambient glowing mote / firefly / pollen particle. */
export function drawMote({ cx, cy, r = 1.6, color, dx = 18, dy = -16, dur = "7s", begin = "0s", maxOpacity = 0.72 }) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" opacity="0">
    ${smilTransform({
      type: "translate",
      values: `0 0;${dx} ${dy};${-dx * 0.6} ${dy * 1.4};0 0`,
      keyTimes: "0;0.38;0.74;1",
      keySplines: easeSplines(3),
      dur,
      begin,
    })}
    ${smilAnim({
      attr: "opacity",
      values: `0;${maxOpacity};${(maxOpacity * 0.35).toFixed(2)};${maxOpacity};0`,
      keyTimes: "0;0.24;0.55;0.82;1",
      keySplines: easeSplines(4),
      dur,
      begin,
    })}
  </circle>`;
}

/** Diagonal soft atmospheric light shafts from sun. */
export function drawLightShafts(color, { x0 = 560, y0 = 0, count = 4, angle = -24, opacity = 0.1 } = {}) {
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = x0 + i * 54;
    const w = 24 + (i % 2) * 18;
    out += `<polygon points="${x},${y0} ${x + w},${y0} ${x + w - 120},290 ${x - 120},290" fill="${color}" opacity="${(opacity * (i % 2 === 0 ? 1 : 0.65)).toFixed(3)}" transform="rotate(${angle * 0.1} ${x} 0)">
      <animate attributeName="opacity" values="${(opacity * 0.55).toFixed(3)};${opacity.toFixed(3)};${(opacity * 0.55).toFixed(3)}" dur="${9 + i * 2.1}s" repeatCount="indefinite"/>
    </polygon>`;
  }
  return out;
}

/** Twinkling star field for malam & day-cycle. */
export function drawStars(count = 36, { w = 840, maxH = 165, color = "#e8edf7" } = {}) {
  let out = "";
  for (let i = 0; i < count; i++) {
    // Deterministic seeded distribution
    const sx = ((i * 197 + 43) % (w - 30)) + 15;
    const sy = ((i * 89 + 17) % maxH) + 10;
    const r = i % 7 === 0 ? 1.8 : i % 3 === 0 ? 1.25 : 0.9;
    const dur = (3.4 + (i % 5) * 1.1).toFixed(1);
    const begin = ((i * 0.37) % 4).toFixed(2);
    out += `<circle cx="${sx}" cy="${sy}" r="${r}" fill="${color}" opacity="0.35">
      <animate attributeName="opacity" values="0.22;0.95;0.35;0.82;0.22" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>
    </circle>`;
    if (i % 9 === 0) {
      out += `<path d="M${sx - 4},${sy} L${sx + 4},${sy} M${sx},${sy - 4} L${sx},${sy + 4}" stroke="${color}" stroke-width="0.65" opacity="0">
        <animate attributeName="opacity" values="0;0.55;0" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>
      </path>`;
    }
  }
  return out;
}
