// PAGI (05:00-10:00 WIB): Pixel-art misty sunrise meadow (28s seamless loop).
// Logical pixel grid: 280x96 -> rendered crisp 3x at 840x288.
// Storyboard:
//  0.0 -  9.5s : Parallax meadow scrolls left; knight walks, cat trots (lags & catches up with shadow!).
//  9.5 - 17.5s : World eases to a stop; discrete clean switch to standing pose (zero ghosting!).
//                Knight gazes at sunrise & exhales breath mist twice; cat sits looking up.
// 17.5 - 28.0s : Knight resumes walking, cat trots after back to exact t=0 seam.

import { PALETTES } from "../core/palettes.js";
import { svgDoc, pixelClipDef, smilTransform, smilAnim, easeSplines, windowVis } from "../core/svg.js";
import { pxRect, pxSkyDither, pxCircle, pxEllipse, pxHill, pxCloud, pxPine, pxGrass, pxBird, pxMote, pxLightShafts, pxFrame } from "../core/pixel.js";
import { renderKnightWalk, renderKnightStand } from "../rig/knight.js";
import { renderCatTrot, renderCatSit } from "../rig/cat.js";

const VW = 280;
const VH = 96;
const W = 840;
const H = 288;
const DUR = "28s";

export function buildPagi() {
  const p = PALETTES.pagi;
  const sky = pxSkyDither("pagi", VW, VH, [p.skyTop, p.skyMid, p.skyLow, p.horizon], {
    bandRatios: [0, 0.24, 0.5, 0.72],
  });
  const defs = pixelClipDef("clip-pagi", VW, VH, 2) + sky.defs;

  // Seamless periodic ridge functions (period 140 for far, 280 for mid/fg)
  const farFn = (x) => 61 - Math.round(8 * Math.sin((x / 140) * Math.PI * 2) + 3 * Math.cos((x / 140) * Math.PI * 4));
  const midFn = (x) => 68 - Math.round(5 * Math.sin((x / 280) * Math.PI * 2 + 0.6) + 2 * Math.sin((x / 280) * Math.PI * 6));
  const fgFn = (x) => 75 - Math.round(1.5 * Math.sin((x / 280) * Math.PI * 2));

  // Seamless parallax scroll curves (stop during 0.34 -> 0.63)
  const farScroll = smilTransform({
    type: "translate",
    values: "0 0;-50 0;-50 0;-140 0",
    keyTimes: "0;0.34;0.63;1",
    keySplines: "0.25 0.05 0.58 1;0 0 1 1;0.42 0 0.7 1",
    dur: DUR,
  });
  const midScroll = smilTransform({
    type: "translate",
    values: "0 0;-100 0;-100 0;-280 0",
    keyTimes: "0;0.34;0.63;1",
    keySplines: "0.25 0.05 0.58 1;0 0 1 1;0.42 0 0.7 1",
    dur: DUR,
  });
  const fgScroll = smilTransform({
    type: "translate",
    values: "0 0;-100 0;-100 0;-280 0",
    keyTimes: "0;0.34;0.63;1",
    keySplines: "0.25 0.05 0.58 1;0 0 1 1;0.42 0 0.7 1",
    dur: DUR,
  });

  // Cat lag + catch-up (applied to BOTH cat AND its ground shadow!)
  const catLag = smilTransform({
    type: "translate",
    values: "0 0;-10 0;1 0;0 0;0 0",
    keyTimes: "0;0.19;0.31;0.34;1",
    keySplines: easeSplines(4),
    dur: DUR,
  });

  // Breath mist during stand window (0.34 - 0.63)
  const breathMist =
    smilAnim({
      attr: "opacity",
      values: "0;0;0.85;0.2;0;0.8;0;0",
      keyTimes: "0;0.39;0.43;0.47;0.50;0.54;0.59;1",
      dur: DUR,
    }) +
    smilTransform({
      type: "translate",
      values: "0 0;0 0;3 -3;6 -6;0 0;3 -3;7 -6;0 0",
      keyTimes: "0;0.39;0.43;0.48;0.50;0.54;0.59;1",
      dur: DUR,
    });

  const catLookUp = smilTransform({
    type: "rotate",
    values: "0 0 0;-18 0 0;-14 0 0;0 0 0;0 0 0",
    keyTimes: "0;0.41;0.56;0.62;1",
    keySplines: easeSplines(4),
    dur: DUR,
  });

  // Repeated trees along mid layer (tile=280)
  let midTrees = "";
  for (const off of [0, 280]) {
    midTrees += pxPine(p, { x: off + 28, y: midFn(28) + 2, h: 19, color: p.treeBack, rim: p.rim, sway: true, swayDur: "5.2s" });
    midTrees += pxPine(p, { x: off + 39, y: midFn(39) + 2, h: 13, color: p.treeBack });
    midTrees += pxPine(p, { x: off + 146, y: midFn(146) + 2, h: 22, color: p.treeBack, rim: p.rim, sway: true, swayDur: "6s", begin: "1s" });
    midTrees += pxPine(p, { x: off + 158, y: midFn(158) + 2, h: 15, color: p.treeBack });
    midTrees += pxPine(p, { x: off + 247, y: midFn(247) + 2, h: 20, color: p.treeBack, rim: p.rim, sway: true, swayDur: "5.6s", begin: "0.5s" });
  }

  // Repeated foreground grass, wildflowers & weathered signpost (tile=280)
  let fgDecor = "";
  for (const off of [0, 280]) {
    for (const [gx, gy, sc, b] of [
      [18, 84, 1, "0s"], [58, 81, 1, "0.6s"], [96, 86, 1, "1.1s"],
      [142, 82, 1, "0.3s"], [188, 85, 1, "1.8s"], [230, 81, 1, "0.9s"],
      [264, 86, 1, "1.5s"],
    ]) {
      fgDecor += pxGrass(p, off + gx, gy, { scale: sc, dur: "3.8s", begin: b });
    }
    // Weathered wooden signpost
    fgDecor += `<g transform="translate(${off + 208} 79)">
      ${pxRect(-1, -14, 2, 15, p.leatherDark)}
      ${pxRect(-1, -14, 1, 14, p.leather)}
      ${pxRect(-1, -12, 10, 4, p.leather)}
      ${pxRect(9, -11, 1, 2, p.leather)}
      ${pxRect(-1, -12, 10, 1, p.rim, 'opacity="0.45"')}
    </g>`;
    // Dew wildflowers
    for (const [fx, fy] of [[40, 84], [118, 86], [170, 83], [248, 85]]) {
      fgDecor += `<rect x="${off + fx}" y="${fy}" width="1" height="1" fill="${p.horizon}" opacity="0.75">
        ${smilAnim({ attr: "opacity", values: "0.35;1;0.35", dur: "3.8s", begin: `${(fx % 3).toFixed(1)}s` })}
      </rect>`;
    }
  }

  const walkLayer = `
    <g>
      ${catLag}
      ${pxEllipse(96, 81, 6, 1, p.shadow, { opacity: 0.45 })}
      ${renderCatTrot(p, { x: 96, y: 81, cycleDur: "0.62s" })}
    </g>
    ${pxEllipse(121, 81, 9, 1, p.shadow, { opacity: 0.48 })}
    ${renderKnightWalk(p, { x: 121, y: 81, cycleDur: "1.18s", rimSide: "right" })}
  `;

  const standLayer = `
    ${pxEllipse(99, 81, 6, 1, p.shadow, { opacity: 0.45 })}
    ${pxEllipse(121, 81, 9, 1, p.shadow, { opacity: 0.48 })}
    ${renderCatSit(p, { x: 99, y: 81, headAnim: catLookUp })}
    ${renderKnightStand(p, {
      x: 121,
      y: 81,
      rimSide: "right",
      breathMist,
      plantedSword: true,
    })}
  `;

  const body = `
  <g clip-path="url(#clip-pagi)">
    <!-- Sky & Sunrise -->
    ${sky.body}
    ${pxCircle(224, 56, 36, p.sunGlow, { opacity: 0.22 })}
    ${pxCircle(224, 56, 22, p.sunGlow, { opacity: 0.36 })}
    <g>
      ${pxCircle(224, 56, 11, p.sunCore, { opacity: 0.94 })}
    </g>
    ${pxLightShafts(p.sunCore, { x0: 176, count: 3, h: VH, opacity: 0.08, slant: -22 })}

    <!-- Clouds -->
    ${pxCloud(p, { x: 32, y: 18, opacity: 0.78, drift: { values: "0 0;18 0;0 0", dur: DUR } })}
    ${pxCloud(p, { x: 130, y: 12, opacity: 0.68, drift: { values: "0 0;12 0;0 0", dur: DUR } })}
    ${pxCloud(p, { x: 220, y: 22, opacity: 0.72, drift: { values: "0 0;-14 0;0 0", dur: DUR } })}

    <!-- Birds -->
    ${pxBird(p.treeBack, { startX: -12, endX: 292, y: 26, dur: "24s", begin: "1s" })}
    ${pxBird(p.treeBack, { startX: -22, endX: 292, y: 31, dur: "27s", begin: "6s" })}
    ${pxBird(p.treeBack, { startX: -8, endX: 292, y: 22, dur: "28s", begin: "14s" })}

    <!-- Far ridge (period 140) -->
    <g>
      ${farScroll}
      ${pxHill(140, VH, farFn, p.farRidge, { xOffset: 0, step: 2 })}
      ${pxHill(140, VH, farFn, p.farRidge, { xOffset: 140, step: 2 })}
      ${pxHill(140, VH, farFn, p.farRidge, { xOffset: 280, step: 2 })}
    </g>

    <!-- Valley mist ribbon -->
    ${pxRect(0, 56, VW, 12, p.mist, 'opacity="0.22"')}

    <!-- Mid meadow ridge + pines (period 280) -->
    <g>
      ${midScroll}
      ${pxHill(280, VH, midFn, p.midRidge, { xOffset: 0, step: 2 })}
      ${pxHill(280, VH, midFn, p.midRidge, { xOffset: 280, step: 2 })}
      ${midTrees}
    </g>

    <!-- Drifting low mist veils -->
    <g opacity="0.22">
      ${smilTransform({ type: "translate", values: "0 0;18 0;0 0", keyTimes: "0;0.5;1", keySplines: easeSplines(2), dur: "16s" })}
      ${pxEllipse(86, 70, 54, 4, p.mist)}
    </g>
    <g opacity="0.18">
      ${smilTransform({ type: "translate", values: "0 0;-16 0;0 0", keyTimes: "0;0.5;1", keySplines: easeSplines(2), dur: "14s" })}
      ${pxEllipse(214, 71, 60, 4, p.mist)}
    </g>

    <!-- Foreground ground & worn dirt path (period 280) -->
    <g>
      ${fgScroll}
      ${pxHill(280, VH, fgFn, p.ground, { xOffset: 0, step: 4 })}
      ${pxHill(280, VH, fgFn, p.ground, { xOffset: 280, step: 4 })}
      ${pxRect(0, 79, 560, 5, p.path, 'opacity="0.82"')}
      ${pxRect(0, 79, 560, 1, p.pathHi, 'opacity="0.65"')}
      ${pxRect(0, 88, 560, 8, p.groundDark)}
      ${fgDecor}
    </g>

    <!-- Crisp non-ghosting discrete state switch: Walk <-> Stand -->
    ${windowVis(walkLayer, [[0, 0.34], [0.63, 1]], { dur: DUR })}
    ${windowVis(standLayer, [[0.34, 0.63]], { dur: DUR })}

    <!-- Ambient drifting dew & pollen motes -->
    ${pxMote({ x: 46, y: 65, color: p.particle, dx: 8, dy: -6, dur: "8.2s" })}
    ${pxMote({ x: 104, y: 61, color: p.sunCore, dx: -5, dy: -7, dur: "9.4s", begin: "2s" })}
    ${pxMote({ x: 166, y: 64, color: p.particle, dx: 6, dy: -5, dur: "7.6s", begin: "1.2s" })}
    ${pxMote({ x: 208, y: 58, color: p.sunCore, dx: -5, dy: -7, dur: "8.8s", begin: "3.4s" })}
    ${pxMote({ x: 248, y: 68, color: p.particle, dx: 4, dy: -5, dur: "6.9s", begin: "0.6s" })}
  </g>
  ${pxFrame(VW, VH, p.panelBorder, { rivetCol: p.accent })}`;

  return svgDoc({
    w: W,
    h: H,
    vw: VW,
    vh: VH,
    title: "Pagi (05:00-10:00 WIB): Pixel-art misty sunrise meadow — knight walks with orange tabby cat, pauses to watch the dawn and exhale mist, then resumes walking.",
    defs,
    body,
  });
}
