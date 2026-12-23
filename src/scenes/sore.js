// SORE (15:00-18:00 WIB): the Little Prince watches the sunset from a hilltop.
// The brief stand and single small step reset while the seated pose is visible.

import { PALETTES } from "../core/palettes.js";
import { svgDoc, pixelClipDef, smilTransform, smilAnim, easeSplines, windowVis } from "../core/svg.js";
import { pxRect, pxSkyDither, pxCircle, pxEllipse, pxHill, pxCloud, pxGrass, pxBird, pxMote, pxPrinceStar, pxLightShafts, pxFrame } from "../core/pixel.js";
import { renderPrinceStand, renderPrinceSit } from "../rig/prince.js";
import { renderCatSit } from "../rig/cat.js";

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

  const sunMotion = smilTransform({
    type: "translate",
    values: "0 -5;0 8;0 8;0 -5",
    keyTimes: "0;0.64;0.93;1",
    keySplines: easeSplines(3),
    dur: DUR,
  });
  const bloomVeil = smilAnim({
    attr: "opacity",
    values: "0.24;0.02;0.04;0.18;0.74;0.24",
    keyTimes: "0;0.08;0.58;0.86;0.96;1",
    keySplines: easeSplines(5),
    dur: DUR,
  });

  const farFn = (x) => 63 - Math.round(7 * Math.sin((x / 280) * Math.PI * 2) + 3 * Math.cos((x / 280) * Math.PI * 5));
  const midFn = (x) => 70 - Math.round(5 * Math.sin((x / 280) * Math.PI * 2 + 1.2) + 2 * Math.sin((x / 280) * Math.PI * 4));
  const hillFn = (x) => {
    const d = (x - 174) / 96;
    return Math.round(70 + Math.min(18, d * d * 12));
  };

  let grasses = "";
  for (const [gx, gy, begin] of [
    [32, 86, "0s"], [72, 82, "0.6s"], [110, 79, "1.3s"],
    [146, 73, "0.2s"], [196, 73, "0.9s"], [216, 78, "1.7s"],
    [245, 84, "0.4s"], [265, 88, "1.2s"],
  ]) {
    grasses += pxGrass(p, gx, gy, { dur: "3.2s", begin });
  }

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

  // Seated at the same rock before and after one small step toward the sun.
  const seated = `
    ${renderPrinceSit(p, { x: 174, y: 71, facing: -1, scarfDur: "1.8s" })}
    ${renderCatSit(p, { x: 190, y: 72, facing: -1, tailDur: "2.2s" })}
  `;
  const seatedAfterStep = `
    ${renderPrinceSit(p, { x: 170, y: 71, facing: -1, scarfDur: "1.8s" })}
    ${renderCatSit(p, { x: 190, y: 72, facing: -1, tailDur: "2.2s" })}
  `;
  const stepPos = smilTransform({
    type: "translate",
    values: "0 0;0 0;-2 0;-4 0;-4 0;-4 0;-4 0",
    keyTimes: "0;0.76;0.79;0.82;0.87;0.90;1",
    keySplines: easeSplines(6),
    dur: DUR,
  });
  const smallStep = `
    <g>${stepPos}${renderPrinceStand(p, { x: 174, y: 71, facing: -1, cloakDur: "1.4s" })}</g>
    ${renderCatSit(p, { x: 190, y: 72, facing: -1, tailDur: "2.2s" })}
  `;

  const body = `
  <g clip-path="url(#clip-sore)">
    ${sky.body}
    ${pxPrinceStar(218, 11, { color: p.textPrimary, dur: "8.5s", begin: "1.4s" })}

    <g>
      ${sunMotion}
      ${pxCircle(64, 56, 38, p.sunGlow, { opacity: 0.22 })}
      ${pxCircle(64, 56, 23, p.sunGlow, { opacity: 0.36 })}
      ${pxCircle(64, 56, 13, p.sunCore, { opacity: 0.96 })}
    </g>
    ${pxLightShafts(p.sunGlow, { x0: 48, count: 3, h: VH, opacity: 0.08, slant: 22 })}

    ${pxCloud(p, { x: 52, y: 23, opacity: 0.7, drift: { values: "-12 0;16 0;-12 0", dur: DUR } })}
    ${pxCloud(p, { x: 168, y: 18, opacity: 0.62, drift: { values: "0 0;18 0;0 0", dur: DUR } })}
    ${pxCloud(p, { x: 242, y: 28, opacity: 0.56, drift: { values: "0 0;-14 0;0 0", dur: DUR } })}

    ${pxBird(p.farRidge, { startX: -12, endX: 292, y: 36, dur: "24s", begin: "0.5s" })}
    ${pxBird(p.farRidge, { startX: -24, endX: 292, y: 39, dur: "25s", begin: "1.6s" })}
    ${pxBird(p.farRidge, { startX: -32, endX: 292, y: 33, dur: "26s", begin: "2.4s" })}
    ${pxBird(p.farRidge, { startX: -18, endX: 292, y: 30, dur: "28s", begin: "14s" })}

    ${pxHill(VW, VH, farFn, p.farRidge, { step: 2 })}
    ${pxHill(VW, VH, midFn, p.midRidge, { step: 2 })}
    ${pxHill(VW, VH, hillFn, p.ground, { rimColor: p.rim, rimHeight: 1, step: 2 })}
    ${pxRect(0, 88, VW, 8, p.groundDark)}

    <!-- Small rock where the Little Prince sits -->
    ${pxEllipse(174, 72, 10, 4, p.midRidge)}
    ${pxEllipse(174, 70, 8, 3, p.rim, { opacity: 0.72 })}

    <g transform="translate(248 82)">
      ${pxRect(-1, -11, 2, 12, p.leatherDark)}
      ${pxRect(-4, -8, 8, 2, p.leatherDark)}
      ${pxRect(-1, -11, 1, 11, p.rim, 'opacity="0.4"')}
    </g>

    ${grasses}
    ${windowVis(seated, [[0, 0.76], [0.96, 1]], { dur: DUR })}
    ${windowVis(smallStep, [[0.76, 0.90]], { dur: DUR })}
    ${windowVis(seatedAfterStep, [[0.90, 0.96]], { dur: DUR })}
    ${windMotes}

    <rect x="0" y="0" width="${VW}" height="${VH}" fill="${p.horizon}" opacity="0">
      ${bloomVeil}
    </rect>
  </g>
  ${pxFrame(VW, VH, p.panelBorder, { rivetCol: p.accent })}`;

  return svgDoc({
    w: W,
    h: H,
    vw: VW,
    vh: VH,
    title: "Sore (15:00-18:00 WIB): Little Prince sits beside his cat on a hilltop rock, watches the sunset, takes one small step toward it, then sits again.",
    defs,
    body,
  });
}
