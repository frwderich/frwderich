// SORE (15:00-18:00 WIB): Pixel-art golden-hour hilltop (30s seamless loop).
// Logical pixel grid: 280x96 -> rendered crisp 3x at 840x288.
// Fixes applied:
//  - Strict discrete windowVis phase switching (zero double-exposed ghosting)
//  - Stretching sunset shadow ONLY appears when knight stands/sits at crest (no phantom shadow!)
//  - Warm bloom veil smoothly masks the seamless loop reset (0.90 -> 1.0 -> 0.04)

import { PALETTES } from "../core/palettes.js";
import { svgDoc, pixelClipDef, smilTransform, smilAnim, easeSplines, windowVis } from "../core/svg.js";
import { pxRect, pxSkyDither, pxCircle, pxEllipse, pxHill, pxCloud, pxGrass, pxBird, pxMote, pxLightShafts, pxFrame } from "../core/pixel.js";
import { renderKnightWalk, renderKnightStand, renderKnightSit, drawKiteShield, drawSword } from "../rig/knight.js";
import { renderCatTrot, renderCatSit, renderCatCurl } from "../rig/cat.js";

const VW = 280;
const VH = 96;
const W = 840;
const H = 288;
const DUR = "30s";

export function buildSore() {
  const p = PALETTES.sore;
  const sky = pxSkyDither("sore", VW, VH, [p.skyTop, p.skyMid, p.skyLow, p.horizon], {
    bandRatios: [0, 0.24, 0.5, 0.72],
  });
  const defs = pixelClipDef("clip-sore", VW, VH, 2) + sky.defs;

  // Walk up hilltop slope (0 -> 0.20)
  const walkPos = smilTransform({
    type: "translate",
    values: "206 81;173 71;173 71;206 81",
    keyTimes: "0;0.20;0.96;1",
    keySplines: easeSplines(3),
    dur: DUR,
  });
  const catWalkPos = smilTransform({
    type: "translate",
    values: "226 86;190 74;190 74;226 86",
    keyTimes: "0;0.20;0.96;1",
    keySplines: easeSplines(3),
    dur: DUR,
  });

  // Sun sinking behind distant ridge
  const sunMotion = smilTransform({
    type: "translate",
    values: "0 -5;0 8;0 8;0 -5",
    keyTimes: "0;0.64;0.93;1",
    keySplines: easeSplines(3),
    dur: DUR,
  });

  // Golden sunset bloom veil masking seamless reset
  const bloomVeil = smilAnim({
    attr: "opacity",
    values: "0.24;0.02;0.04;0.18;0.74;0.24",
    keyTimes: "0;0.08;0.58;0.86;0.96;1",
    keySplines: easeSplines(5),
    dur: DUR,
  });

  // Stretching shadow anchored to crest during Phase B
  const knightShadowStretch = smilTransform({
    type: "scale",
    values: "0.9 1;1.0 1;1.55 1;1.2 1;0.9 1",
    keyTimes: "0;0.20;0.66;0.92;1",
    keySplines: easeSplines(4),
    dur: DUR,
  });

  const farFn = (x) => 63 - Math.round(7 * Math.sin((x / 280) * Math.PI * 2) + 3 * Math.cos((x / 280) * Math.PI * 5));
  const midFn = (x) => 70 - Math.round(5 * Math.sin((x / 280) * Math.PI * 2 + 1.2) + 2 * Math.sin((x / 280) * Math.PI * 4));
  const hillFn = (x) => {
    // Smooth rounded hilltop crest around x=174
    const d = (x - 174) / 96;
    return Math.round(70 + Math.min(18, d * d * 12));
  };

  // Swaying golden grass tufts along hill slope
  let grasses = "";
  for (const [gx, gy, b] of [
    [32, 86, "0s"], [72, 82, "0.6s"], [110, 79, "1.3s"],
    [146, 73, "0.2s"], [196, 73, "0.9s"], [216, 78, "1.7s"],
    [245, 84, "0.4s"], [265, 88, "1.2s"],
  ]) {
    grasses += pxGrass(p, gx, gy, { dur: "3.2s", begin: b });
  }

  // Wind-blown golden pollen motes
  let windMotes = "";
  for (let i = 0; i < 8; i++) {
    windMotes += pxMote({
      x: 34 + i * 28,
      y: 50 + (i % 4) * 9,
      color: i % 2 === 0 ? p.particle : p.sunGlow,
      dx: 14 + (i % 3) * 4,
      dy: -5 + (i % 2) * 3,
      dur: `${5.6 + (i % 4) * 1.1}s`,
      begin: `${(i * 0.55).toFixed(2)}s`,
    });
  }

  // Phase A: Walking up slope (with grounded moving shadows!)
  const phaseA = `
    <g>
      ${walkPos}
      ${pxEllipse(0, 0, 8, 1, p.shadow, { opacity: 0.5 })}
      ${renderKnightWalk(p, { x: 0, y: 0, facing: -1, cycleDur: "1.2s", rimSide: "left" })}
    </g>
    <g>
      ${catWalkPos}
      ${pxEllipse(0, 0, 5, 1, p.shadow, { opacity: 0.45 })}
      ${renderCatTrot(p, { x: 0, y: 0, facing: -1, cycleDur: "0.66s" })}
    </g>
  `;

  // Phase B: Standing vigil at crest, sword planted, long shadow stretching rightward!
  const phaseB = `
    <g transform="translate(174 71)">
      <g>${knightShadowStretch}
        <polygon points="0,0 44,12 38,14 -3,1" fill="${p.shadow}" opacity="0.52"/>
      </g>
    </g>
    ${renderKnightStand(p, {
      x: 173,
      y: 71,
      facing: -1,
      rimSide: "left",
      plantedSword: true,
      cloakDur: "1.4s",
    })}
    ${renderCatSit(p, { x: 188, y: 72, facing: -1, tailDur: "2.2s" })}
  `;

  // Phase C: Sitting quietly in golden grass beside planted sword & curled sleeping cat
  const phaseC = `
    ${pxEllipse(174, 72, 16, 2, p.shadow, { opacity: 0.5 })}
    ${drawSword(p, { x: 164, y: 59, rot: -4, gleam: true })}
    ${drawKiteShield(p, { x: 184, y: 68, rot: 12 })}
    ${renderKnightSit(p, {
      x: 174,
      y: 71,
      facing: -1,
      rimSide: "left",
    })}
    ${renderCatCurl(p, { x: 162, y: 73, facing: -1, breathDur: "3s" })}
  `;

  const body = `
  <g clip-path="url(#clip-sore)">
    <!-- Sky -->
    ${sky.body}

    <!-- Sinking sun group -->
    <g>
      ${sunMotion}
      ${pxCircle(64, 56, 38, p.sunGlow, { opacity: 0.22 })}
      ${pxCircle(64, 56, 23, p.sunGlow, { opacity: 0.36 })}
      ${pxCircle(64, 56, 13, p.sunCore, { opacity: 0.96 })}
    </g>
    ${pxLightShafts(p.sunGlow, { x0: 48, count: 3, h: VH, opacity: 0.08, slant: 22 })}

    <!-- Clouds -->
    ${pxCloud(p, { x: 52, y: 23, opacity: 0.7, drift: { values: "-12 0;16 0;-12 0", dur: DUR } })}
    ${pxCloud(p, { x: 168, y: 18, opacity: 0.62, drift: { values: "0 0;18 0;0 0", dur: DUR } })}
    ${pxCloud(p, { x: 242, y: 28, opacity: 0.56, drift: { values: "0 0;-14 0;0 0", dur: DUR } })}

    <!-- Bird flock -->
    ${pxBird(p.farRidge, { startX: -12, endX: 292, y: 36, dur: "24s", begin: "0.5s" })}
    ${pxBird(p.farRidge, { startX: -24, endX: 292, y: 39, dur: "25s", begin: "1.6s" })}
    ${pxBird(p.farRidge, { startX: -32, endX: 292, y: 33, dur: "26s", begin: "2.4s" })}
    ${pxBird(p.farRidge, { startX: -18, endX: 292, y: 30, dur: "28s", begin: "14s" })}

    <!-- Layered hills & hilltop crest -->
    ${pxHill(VW, VH, farFn, p.farRidge, { step: 2 })}
    ${pxHill(VW, VH, midFn, p.midRidge, { step: 2 })}
    ${pxHill(VW, VH, hillFn, p.ground, { rimColor: p.rim, rimHeight: 1, step: 2 })}
    ${pxRect(0, 88, VW, 8, p.groundDark)}

    <!-- Weathered wooden cross / signpost far right -->
    <g transform="translate(248 82)">
      ${pxRect(-1, -11, 2, 12, p.leatherDark)}
      ${pxRect(-4, -8, 8, 2, p.leatherDark)}
      ${pxRect(-1, -11, 1, 11, p.rim, 'opacity="0.4"')}
    </g>

    ${grasses}

    <!-- Crisp non-ghosting discrete state switch: Walk -> Stand -> Sit -->
    ${windowVis(phaseA, [[0, 0.20], [0.96, 1]], { dur: DUR })}
    ${windowVis(phaseB, [[0.20, 0.68]], { dur: DUR })}
    ${windowVis(phaseC, [[0.68, 0.96]], { dur: DUR })}

    ${windMotes}

    <!-- Soft golden bloom veil that masks loop reset -->
    ${pxRect(0, 0, VW, VH, p.horizon, 'opacity="0"').replace("/>", `>${bloomVeil}</rect>`)}
  </g>
  ${pxFrame(VW, VH, p.panelBorder, { rivetCol: p.accent })}`;

  return svgDoc({
    w: W,
    h: H,
    vw: VW,
    vh: VH,
    title: "Sore (15:00-18:00 WIB): Pixel-art golden-hour hilltop — knight walks to the crest facing the sinking sun, plants his sword, then sits in the grass as the cat curls beside him.",
    defs,
    body,
  });
}
