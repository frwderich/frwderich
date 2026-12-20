// DAY CYCLE (72s seamless loop): Continuous painterly color grading through
// pagi -> siang -> sore -> malam -> pagi for the collapsed <details> gallery.

import { PALETTES } from "../core/palettes.js";
import { svgDoc, roundedClipDef, frameBorder, linearGrad, smilTransform, easeSplines } from "../core/svg.js";
import { renderKnightStand } from "../rig/knight.js";
import { renderCatSit } from "../rig/cat.js";
import { drawPine, drawStars, drawBird, drawMote } from "./env.js";
import { outlineText } from "../core/text.js";

const W = 840;
const H = 260;
const DUR = "72s";

export function buildDayCycle() {
  const { pagi, siang, sore, malam } = PALETTES;

  const defs = [
    roundedClipDef("clip-cycle", W, H, 16),
    linearGrad("dc-sky-pagi", [{ o: "0%", c: pagi.skyTop }, { o: "55%", c: pagi.skyMid }, { o: "100%", c: pagi.horizon }]),
    linearGrad("dc-sky-siang", [{ o: "0%", c: siang.skyTop }, { o: "55%", c: siang.skyMid }, { o: "100%", c: siang.horizon }]),
    linearGrad("dc-sky-sore", [{ o: "0%", c: sore.skyTop }, { o: "55%", c: sore.skyMid }, { o: "100%", c: sore.horizon }]),
    linearGrad("dc-sky-malam", [{ o: "0%", c: malam.skyTop }, { o: "55%", c: malam.skyMid }, { o: "100%", c: malam.horizon }]),
  ].join("");

  // Continuous smooth crossfade opacity curves summing visually across 0..1
  const opPagi = "1;1;0;0;0;1";
  const opSiang = "0;0;1;0;0;0";
  const opSore = "0;0;0;1;0;0";
  const opMalam = "0;0;0;0;1;0";
  const kt = "0;0.08;0.28;0.52;0.78;1";

  const sunArc = smilTransform({
    type: "translate",
    values: "0 65;-110 -50;-240 20;-280 120;240 120;0 65",
    keyTimes: kt,
    keySplines: easeSplines(5),
    dur: DUR,
  });

  const moonArc = smilTransform({
    type: "translate",
    values: "0 90;0 90;0 90;0 50;0 -48;0 90",
    keyTimes: kt,
    keySplines: easeSplines(5),
    dur: DUR,
  });

  const label = (txt, opVals) =>
    `<g opacity="0">
      <animate attributeName="opacity" values="${opVals}" keyTimes="${kt}" dur="${DUR}" repeatCount="indefinite"/>
      <rect x="20" y="18" width="210" height="28" rx="14" fill="#0e1320" opacity="0.58"/>
      ${outlineText(txt, 125, 36, { font: "display", size: 11, fill: "#f2eadc", align: "center", letterSpacing: 1.2 })}
    </g>`;

  const body = `
  <g clip-path="url(#clip-cycle)">
    <!-- Sky cross-fade stack -->
    <rect width="${W}" height="${H}" fill="url(#dc-sky-pagi)"/>
    <rect width="${W}" height="${H}" fill="url(#dc-sky-siang)" opacity="0">
      <animate attributeName="opacity" values="${opSiang}" keyTimes="${kt}" dur="${DUR}" repeatCount="indefinite"/>
    </rect>
    <rect width="${W}" height="${H}" fill="url(#dc-sky-sore)" opacity="0">
      <animate attributeName="opacity" values="${opSore}" keyTimes="${kt}" dur="${DUR}" repeatCount="indefinite"/>
    </rect>
    <rect width="${W}" height="${H}" fill="url(#dc-sky-malam)" opacity="0">
      <animate attributeName="opacity" values="${opMalam}" keyTimes="${kt}" dur="${DUR}" repeatCount="indefinite"/>
    </rect>

    <!-- Stars fade in smoothly for malam -->
    <g opacity="0">
      <animate attributeName="opacity" values="${opMalam}" keyTimes="${kt}" dur="${DUR}" repeatCount="indefinite"/>
      ${drawStars(34, { w: W, maxH: 145, color: "#dce6f5" })}
    </g>

    <!-- Continuous sun & moon arcs -->
    <g transform="translate(560 120)">
      <g>${sunArc}
        <circle cx="0" cy="0" r="68" fill="#ffe7b0" opacity="0.24"/>
        <circle cx="0" cy="0" r="28" fill="#fff4d6" opacity="0.92"/>
      </g>
    </g>
    <g transform="translate(460 112)">
      <g>${moonArc}
        <path d="M0,-18 A18,18 0 1,0 14,12 A14,14 0 1,1 0,-18 Z" fill="#e6ecf7" opacity="0.9"/>
      </g>
    </g>

    ${drawBird("#4a4a5e", { startX: -30, endX: 880, y: 76, dur: "32s", scale: 0.85 })}

    <!-- Layered hills shifting tint subtly with time -->
    <path d="M0,180 Q180,142 380,170 T840,164 L840,260 L0,260 Z" fill="#6b7285" opacity="0.72">
      <animate attributeName="fill" values="${pagi.farRidge};${pagi.farRidge};${siang.farRidge};${sore.farRidge};${malam.farRidge};${pagi.farRidge}" keyTimes="${kt}" dur="${DUR}" repeatCount="indefinite"/>
    </path>
    <path d="M0,202 Q210,178 420,196 T840,194 L840,260 L0,260 Z" fill="#4f5c63">
      <animate attributeName="fill" values="${pagi.midRidge};${pagi.midRidge};${siang.midRidge};${sore.midRidge};${malam.midRidge};${pagi.midRidge}" keyTimes="${kt}" dur="${DUR}" repeatCount="indefinite"/>
    </path>
    ${drawPine(pagi, { x: 112, y: 204, h: 52, color: "#1d2a30", sway: true, swayDur: "9s" })}
    ${drawPine(pagi, { x: 146, y: 207, h: 38, color: "#1d2a30" })}
    ${drawPine(pagi, { x: 702, y: 202, h: 58, color: "#1d2a30", sway: true, swayDur: "8.4s" })}

    <path d="M0,224 Q240,210 460,222 T840,226 L840,260 L0,260 Z" fill="#2c3a39">
      <animate attributeName="fill" values="${pagi.ground};${pagi.ground};${siang.ground};${sore.ground};${malam.ground};${pagi.ground}" keyTimes="${kt}" dur="${DUR}" repeatCount="indefinite"/>
    </path>

    <!-- Campfire embers appear subtly at night -->
    <g transform="translate(474 222)" opacity="0">
      <animate attributeName="opacity" values="${opMalam}" keyTimes="${kt}" dur="${DUR}" repeatCount="indefinite"/>
      <ellipse cx="0" cy="0" rx="28" ry="8" fill="#ff943d" opacity="0.34"/>
      <path d="M-7,0 C-8,-10 -2,-16 0,-22 C3,-16 8,-9 7,0 Z" fill="#f08935">
        <animate attributeName="d" values="M-7,0 C-8,-10 -2,-16 0,-22 C3,-16 8,-9 7,0 Z;M-7,0 C-6,-12 -1,-18 2,-26 C5,-18 8,-10 7,0 Z;M-7,0 C-8,-10 -2,-16 0,-22 C3,-16 8,-9 7,0 Z" dur="1.1s" repeatCount="indefinite"/>
      </path>
    </g>

    <!-- Knight & orange tabby cat vigil across the entire day -->
    ${renderKnightStand(pagi, { x: 416, y: 222, scale: 0.96, rimSide: "right", plantedSword: true })}
    ${renderCatSit(pagi, { x: 372, y: 224, scale: 0.96 })}

    ${drawMote({ cx: 280, cy: 170, r: 1.7, color: "#ffe7b5", dx: 24, dy: -22, dur: "11s" })}
    ${drawMote({ cx: 560, cy: 184, r: 1.5, color: "#d9ed8a", dx: -20, dy: -18, dur: "9.5s", begin: "2s" })}

    <!-- Phase pill label -->
    ${label("PAGI · 05:00–10:00 WIB", opPagi)}
    ${label("SIANG · 10:00–15:00 WIB", opSiang)}
    ${label("SORE · 15:00–18:00 WIB", opSore)}
    ${label("MALAM · 18:00–05:00 WIB", opMalam)}
  </g>
  ${frameBorder(W, H, "#64738f", 16, 1.5, 0.72)}`;

  return svgDoc({
    w: W,
    h: H,
    title: "72-second continuous Day Cycle through pagi, siang, sore, and malam WIB.",
    defs,
    body,
  });
}
