// DAY CYCLE (72s seamless pixel loop): Continuous cross-fade through
// pagi -> siang -> sore -> malam -> pagi for the collapsed <details> gallery.
// Fixes applied:
//  - Non-overlapping phase label pills (strict windowVis switching — zero double-exposure!)
//  - Warm campfire light rim subtly appears on prince & cat at night

import { PALETTES } from "../core/palettes.js";
import { svgDoc, pixelClipDef, smilTransform, smilAnim, easeSplines, windowVis, frameCycle } from "../core/svg.js";
import { pxRect, pxSkyDither, pxCircle, pxEllipse, pxHill, pxPine, pxStars, pxBird, pxMote, pxPrinceStar, pxFrame } from "../core/pixel.js";
import { renderPrinceStand } from "../rig/prince.js";
import { renderCatSit } from "../rig/cat.js";
import { pixelText } from "../core/text.js";

const VW = 280;
const VH = 86;
const W = 840;
const H = 258;
const DUR = "72s";

export function buildDayCycle() {
  const { pagi, siang, sore, malam } = PALETTES;

  const sPagi = pxSkyDither("dc-p", VW, VH, [pagi.skyTop, pagi.skyMid, pagi.skyLow, pagi.horizon], { bandRatios: [0, 0.25, 0.5, 0.72] });
  const sSiang = pxSkyDither("dc-d", VW, VH, [siang.skyTop, siang.skyMid, siang.skyLow, siang.horizon], { bandRatios: [0, 0.28, 0.56, 0.78] });
  const sSore = pxSkyDither("dc-s", VW, VH, [sore.skyTop, sore.skyMid, sore.skyLow, sore.horizon], { bandRatios: [0, 0.25, 0.5, 0.72] });
  const sMalam = pxSkyDither("dc-m", VW, VH, [malam.skyTop, malam.skyMid, malam.skyLow, malam.horizon], { bandRatios: [0, 0.28, 0.56, 0.78] });

  const defs = pixelClipDef("clip-cycle", VW, VH, 2) + sPagi.defs + sSiang.defs + sSore.defs + sMalam.defs;

  const kt = "0;0.08;0.28;0.52;0.78;1";
  const opSiang = "0;0;1;0;0;0";
  const opSore = "0;0;0;1;0;0";
  const opMalam = "0;0;0;0;1;0";

  const sunArc = smilTransform({
    type: "translate",
    values: "0 20;-36 -16;-80 6;-92 40;80 40;0 20",
    keyTimes: kt,
    keySplines: easeSplines(5),
    dur: DUR,
  });
  const moonArc = smilTransform({
    type: "translate",
    values: "0 30;0 30;0 30;0 16;0 -14;0 30",
    keyTimes: kt,
    keySplines: easeSplines(5),
    dur: DUR,
  });

  const pill = (txt) => `<g>
    ${pxRect(6, 6, 86, 11, "#0e1320", 'opacity="0.72"')}
    ${pxRect(6, 6, 86, 1, "#64738f")}
    ${pxRect(6, 16, 86, 1, "#64738f")}
    ${pixelText(txt, 49, 9, { font: "mini", scale: 1, fill: "#f2eadc", align: "center" })}
  </g>`;

  const farFn = (x) => 59 - Math.round(7 * Math.sin((x / 280) * Math.PI * 2) + 2 * Math.cos((x / 280) * Math.PI * 4));
  const midFn = (x) => 66 - Math.round(4 * Math.sin((x / 280) * Math.PI * 2 + 1));
  const fgFn = (x) => 74 - Math.round(2 * Math.sin((x / 280) * Math.PI * 2 + 0.4));

  const fire = frameCycle(
    [
      pxRect(-2, -4, 4, 4, "#f08935") + pxRect(-1, -6, 2, 3, "#ffdf78"),
      pxRect(-2, -5, 4, 5, "#f08935") + pxRect(0, -7, 2, 4, "#ffdf78"),
    ],
    { dur: "0.7s" }
  );

  const body = `
  <g clip-path="url(#clip-cycle)">
    <!-- Sky cross-fade stack -->
    ${sPagi.body}
    <g opacity="0">${smilAnim({ attr: "opacity", values: opSiang, keyTimes: kt, dur: DUR })}${sSiang.body}</g>
    <g opacity="0">${smilAnim({ attr: "opacity", values: opSore, keyTimes: kt, dur: DUR })}${sSore.body}</g>
    <g opacity="0">${smilAnim({ attr: "opacity", values: opMalam, keyTimes: kt, dur: DUR })}${sMalam.body}</g>

    <!-- Stars fade in smoothly at night -->
    <g opacity="0">
      ${smilAnim({ attr: "opacity", values: opMalam, keyTimes: kt, dur: DUR })}
      ${pxStars(34, { w: VW, maxH: 48, color: "#dce6f5" })}
    </g>
    ${pxPrinceStar(220, 11, { color: "#f1e6c8", dur: "9s" })}

    <!-- Sun & Moon arcs tucked cleanly behind hills -->
    <g transform="translate(186 38)">
      <g>${sunArc}
        ${pxCircle(0, 0, 20, "#ffe7b0", { opacity: 0.24 })}
        ${pxCircle(0, 0, 9, "#fff4d6", { opacity: 0.94 })}
      </g>
    </g>
    <g transform="translate(154 34)">
      <g>${moonArc}
        ${pxCircle(0, 0, 6, "#e6ecf7", { opacity: 0.92 })}
        ${pxCircle(3, -2, 5, malam.skyMid, { opacity: 0.95 })}
      </g>
    </g>

    ${pxBird("#4a4a5e", { startX: -12, endX: 292, y: 24, dur: "32s" })}

    <!-- Layered hills shifting color with WIB time -->
    <g>
      ${pxHill(VW, VH, farFn, pagi.farRidge, { step: 3 }).replace(/fill="[^"]+"/g, `fill="${pagi.farRidge}"`)}
    </g>
    <g opacity="0">${smilAnim({ attr: "opacity", values: opSiang, keyTimes: kt, dur: DUR })}${pxHill(VW, VH, farFn, siang.farRidge, { step: 3 })}</g>
    <g opacity="0">${smilAnim({ attr: "opacity", values: opSore, keyTimes: kt, dur: DUR })}${pxHill(VW, VH, farFn, sore.farRidge, { step: 3 })}</g>
    <g opacity="0">${smilAnim({ attr: "opacity", values: opMalam, keyTimes: kt, dur: DUR })}${pxHill(VW, VH, farFn, malam.farRidge, { step: 3 })}</g>

    <g>${pxHill(VW, VH, midFn, pagi.midRidge, { step: 3 })}</g>
    <g opacity="0">${smilAnim({ attr: "opacity", values: opSiang, keyTimes: kt, dur: DUR })}${pxHill(VW, VH, midFn, siang.midRidge, { step: 3 })}</g>
    <g opacity="0">${smilAnim({ attr: "opacity", values: opSore, keyTimes: kt, dur: DUR })}${pxHill(VW, VH, midFn, sore.midRidge, { step: 3 })}</g>
    <g opacity="0">${smilAnim({ attr: "opacity", values: opMalam, keyTimes: kt, dur: DUR })}${pxHill(VW, VH, midFn, malam.midRidge, { step: 3 })}</g>

    ${pxPine(pagi, { x: 38, y: 67, h: 18, color: "#1d2a30", sway: true, swayDur: "6s" })}
    ${pxPine(pagi, { x: 49, y: 68, h: 13, color: "#1d2a30" })}
    ${pxPine(pagi, { x: 234, y: 66, h: 20, color: "#1d2a30", sway: true, swayDur: "6.4s" })}

    <g>${pxHill(VW, VH, fgFn, pagi.ground, { step: 3 })}</g>
    <g opacity="0">${smilAnim({ attr: "opacity", values: opMalam, keyTimes: kt, dur: DUR })}${pxHill(VW, VH, fgFn, malam.ground, { step: 3 })}</g>

    <!-- Campfire appears subtly at night -->
    <g transform="translate(158 74)" opacity="0">
      ${smilAnim({ attr: "opacity", values: opMalam, keyTimes: kt, dur: DUR })}
      ${pxEllipse(0, 0, 12, 3, "#ff943d", { opacity: 0.34 })}
      ${fire}
    </g>

    <!-- Prince & orange tabby cat vigil across entire day -->
    ${renderPrinceStand(pagi, { x: 138, y: 74, rimSide: "right" })}
    ${renderCatSit(pagi, { x: 122, y: 75 })}

    ${pxMote({ x: 92, y: 54, color: "#ffe7b5", dx: 8, dy: -7, dur: "11s" })}
    ${pxMote({ x: 186, y: 58, color: "#d9ed8a", dx: -7, dy: -6, dur: "9.5s", begin: "2s" })}

    <!-- Strictly non-overlapping phase label pills -->
    ${windowVis(pill("PAGI 05-10 WIB"), [[0, 0.22]], { dur: DUR })}
    ${windowVis(pill("SIANG 10-15 WIB"), [[0.22, 0.45]], { dur: DUR })}
    ${windowVis(pill("SORE 15-18 WIB"), [[0.45, 0.68]], { dur: DUR })}
    ${windowVis(pill("MALAM 18-05 WIB"), [[0.68, 1]], { dur: DUR })}
  </g>
  ${pxFrame(VW, VH, "#64738f", { rivetCol: "#e3b97b" })}`;

  return svgDoc({
    w: W,
    h: H,
    vw: VW,
    vh: VH,
    title: "72-second continuous pixel-art Day Cycle through pagi, siang, sore, and malam WIB.",
    defs,
    body,
  });
}
