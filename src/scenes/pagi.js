// PAGI (05:00-10:00 WIB): Misty sunrise meadow (28s seamless loop).
// Storyboard:
//  0.0 -  9.5s : Parallax meadow scrolls left; knight walks (full cycle), cat trots behind,
//                lags slightly (3.5-6s), catches up (6.5-9s).
//  9.5 - 17.5s : World eases smoothly to a stop; knight stands, looks toward rising sun,
//                shoulders drop, exhales breath mist twice. Cat sits and looks up at him.
// 17.5 - 28.0s : Knight resumes walking, cat trots happily after him back to t=0 seam.

import { PALETTES } from "../core/palettes.js";
import { svgDoc, roundedClipDef, frameBorder, linearGrad, radialGrad, smilTransform, smilAnim, easeSplines } from "../core/svg.js";
import { renderKnightWalk, renderKnightStand } from "../rig/knight.js";
import { renderCatTrot, renderCatSit } from "../rig/cat.js";
import { drawCloud, drawPine, drawGrassCluster, drawBird, drawMote, drawLightShafts } from "./env.js";

const W = 840;
const H = 290;
const DUR = "28s";

export function buildPagi() {
  const p = PALETTES.pagi;

  const defs = [
    roundedClipDef("clip-pagi", W, H, 16),
    linearGrad("pagi-sky", [
      { o: "0%", c: p.skyTop },
      { o: "38%", c: p.skyMid },
      { o: "72%", c: p.skyLow },
      { o: "100%", c: p.horizon },
    ]),
    radialGrad("pagi-sun-halo", [
      { o: "0%", c: p.sunCore, a: 0.95 },
      { o: "22%", c: p.sunGlow, a: 0.55 },
      { o: "60%", c: p.skyLow, a: 0.14 },
      { o: "100%", c: p.skyLow, a: 0 },
    ]),
    linearGrad("pagi-mist-grad", [
      { o: "0%", c: p.mist, a: 0 },
      { o: "50%", c: p.mist, a: 0.52 },
      { o: "100%", c: p.mist, a: 0 },
    ], "0%", "0%", "0%", "100%"),
    linearGrad("pagi-ground", [
      { o: "0%", c: p.nearRidge },
      { o: "40%", c: p.ground },
      { o: "100%", c: p.groundDark },
    ]),
  ].join("");

  // Seamless repeating terrain strip helper (1 tile width = 840, overlapped 4px to hide AA seams)
  const repeatFar = `M-2,185 Q140,146 280,172 T560,158 T842,185 L842,292 L-2,292 Z`;
  const repeatMid = `M-2,204 Q110,178 240,196 T520,182 T842,204 L842,292 L-2,292 Z`;
  const repeatFg = `M-2,224 Q190,214 420,226 T842,224 L842,292 L-2,292 Z`;

  // Parallax scroll curve: steady left walk -> eased stop (9.5-17.5s) -> resume to exactly -840 at 28s
  const farScroll = smilTransform({
    type: "translate",
    values: "0 0;-150 0;-150 0;-420 0",
    keyTimes: "0;0.34;0.63;1",
    keySplines: "0.25 0.05 0.58 1;0 0 1 1;0.42 0 0.7 1",
    dur: DUR,
  });
  const midScroll = smilTransform({
    type: "translate",
    values: "0 0;-300 0;-300 0;-840 0",
    keyTimes: "0;0.34;0.63;1",
    keySplines: "0.25 0.05 0.58 1;0 0 1 1;0.42 0 0.7 1",
    dur: DUR,
  });
  const fgScroll = smilTransform({
    type: "translate",
    values: "0 0;-360 0;-360 0;-840 0",
    keyTimes: "0;0.34;0.63;1",
    keySplines: "0.25 0.05 0.58 1;0 0 1 1;0.42 0 0.7 1",
    dur: DUR,
  });

  // Character cross-fade synced cleanly to stop window (9.5s - 17.5s => 0.34 - 0.63)
  const walkVis = smilAnim({
    attr: "opacity",
    values: "1;1;0;0;1;1",
    keyTimes: "0;0.33;0.35;0.62;0.64;1",
    dur: DUR,
  });
  const stopVis = smilAnim({
    attr: "opacity",
    values: "0;0;1;1;0;0",
    keyTimes: "0;0.33;0.35;0.62;0.64;1",
    dur: DUR,
  });

  // Cat lag and catch-up during the walk phase
  const catLag = smilTransform({
    type: "translate",
    values: "0 0;-28 0;4 0;0 0",
    keyTimes: "0;0.20;0.31;1",
    keySplines: easeSplines(3),
    dur: DUR,
  });

  // Subtle head lift toward sunrise + exhale breath mist twice during stop (11s-16.5s)
  const breathMist = `
    <animate attributeName="opacity" values="0;0;0.78;0.15;0;0.72;0;0" keyTimes="0;0.39;0.43;0.47;0.50;0.54;0.59;1" dur="${DUR}" repeatCount="indefinite"/>
    <animateTransform attributeName="transform" type="translate" values="0 0;0 0;8 -8;18 -17;0 0;8 -9;20 -18;0 0" keyTimes="0;0.39;0.43;0.48;0.50;0.54;0.59;1" dur="${DUR}" repeatCount="indefinite"/>
  `;
  const stopHeadAnim = smilTransform({
    type: "rotate",
    values: "0 0 0;-9 0 0;-2 0 0;-8 0 0;0 0 0",
    keyTimes: "0;0.41;0.49;0.55;1",
    keySplines: easeSplines(4),
    dur: DUR,
  });
  const catLookUp = smilTransform({
    type: "rotate",
    values: "0 0 0;-22 0 0;-18 0 0;-6 0 0;0 0 0",
    keyTimes: "0;0.42;0.54;0.60;1",
    keySplines: easeSplines(4),
    dur: DUR,
  });

  // Repeated pine trees & grass clusters along scrolling mid & foreground layers
  let midTrees = "";
  for (const offset of [0, 840]) {
    midTrees += drawPine(p, { x: offset + 85, y: 204, h: 52, color: p.treeBack, rim: p.rim, sway: true, swayDur: "7.5s" });
    midTrees += drawPine(p, { x: offset + 116, y: 207, h: 38, color: p.treeBack, sway: true, swayDur: "6.4s", begin: "1s" });
    midTrees += drawPine(p, { x: offset + 438, y: 196, h: 60, color: p.treeBack, rim: p.rim, sway: true, swayDur: "8.2s", begin: "0.5s" });
    midTrees += drawPine(p, { x: offset + 474, y: 201, h: 42, color: p.treeBack });
    midTrees += drawPine(p, { x: offset + 742, y: 204, h: 56, color: p.treeBack, rim: p.rim, sway: true, swayDur: "7.1s", begin: "2s" });
  }
  let fgDecor = "";
  for (const offset of [0, 840]) {
    for (const [gx, gy, sc, b] of [
      [58, 250, 0.9, "0s"], [174, 244, 0.72, "0.6s"], [290, 260, 1.1, "1.1s"],
      [428, 248, 0.85, "0.3s"], [565, 258, 1.0, "1.8s"], [692, 245, 0.78, "0.9s"],
      [796, 262, 1.05, "1.5s"],
    ]) {
      fgDecor += drawGrassCluster(p, offset + gx, gy, { scale: sc, dur: "4.6s", begin: b });
    }
    // Weathered wooden signpost passing by
    fgDecor += `<g transform="translate(${offset + 625} 238)">
      <rect x="-3" y="-44" width="6" height="46" rx="1.5" fill="${p.leatherDark}"/>
      <rect x="-2" y="-44" width="2" height="46" fill="${p.leather}"/>
      <path d="M-2,-36 L28,-36 L34,-30 L28,-24 L-2,-24 Z" fill="${p.leather}" stroke="${p.leatherDark}" stroke-width="0.9"/>
      <path d="M-2,-36 L28,-36" stroke="${p.rim}" stroke-width="1" opacity="0.45"/>
    </g>`;
    // Dew wildflowers
    for (const [fx, fy] of [[120, 252], [356, 258], [512, 250], [748, 256]]) {
      fgDecor += `<circle cx="${offset + fx}" cy="${fy}" r="2.1" fill="${p.horizon}" opacity="0.72">
        <animate attributeName="opacity" values="0.4;0.95;0.4" dur="3.8s" begin="${(fx % 3).toFixed(1)}s" repeatCount="indefinite"/>
      </circle>`;
    }
  }

  const body = `
  <g clip-path="url(#clip-pagi)">
    <!-- Layer 1: Sky & Sunrise -->
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#pagi-sky)"/>
    <circle cx="672" cy="176" r="145" fill="url(#pagi-sun-halo)"/>
    <circle cx="672" cy="176" r="34" fill="${p.sunCore}" opacity="0.92">
      <animate attributeName="r" values="33.5;35.5;33.5" dur="8s" repeatCount="indefinite"/>
    </circle>
    ${drawLightShafts(p.sunCore, { x0: 540, y0: 0, count: 4, angle: 16, opacity: 0.08 })}

    <!-- Layer 2: Drifting multi-puff clouds -->
    ${drawCloud(p, { x: 120, y: 58, scale: 1.15, opacity: 0.72, drift: { values: "0 0;60 0;0 0", dur: DUR } })}
    ${drawCloud(p, { x: 420, y: 42, scale: 0.9, opacity: 0.62, drift: { values: "0 0;45 0;0 0", dur: DUR } })}
    ${drawCloud(p, { x: 700, y: 74, scale: 1.25, opacity: 0.66, drift: { values: "0 0;-50 0;0 0", dur: DUR } })}

    <!-- Distant crossing birds -->
    ${drawBird(p.treeBack, { startX: -40, endX: 900, y: 82, dur: "24s", begin: "1s", scale: 0.85 })}
    ${drawBird(p.treeBack, { startX: -70, endX: 900, y: 94, dur: "27s", begin: "6s", scale: 0.7 })}
    ${drawBird(p.treeBack, { startX: -20, endX: 900, y: 72, dur: "28s", begin: "14s", scale: 0.95 })}

    <!-- Layer 3: Far hazy sunrise ridge (parallax) -->
    <g>
      ${farScroll}
      <path d="${repeatFar}" fill="${p.farRidge}" opacity="0.9"/>
      <g transform="translate(420 0)"><path d="${repeatFar}" fill="${p.farRidge}" opacity="0.9"/></g>
      <g transform="translate(840 0)"><path d="${repeatFar}" fill="${p.farRidge}" opacity="0.9"/></g>
    </g>

    <!-- Valley mist ribbon -->
    <rect x="0" y="162" width="${W}" height="48" fill="url(#pagi-mist-grad)">
      <animate attributeName="opacity" values="0.65;0.92;0.65" dur="10s" repeatCount="indefinite"/>
    </rect>

    <!-- Layer 4: Mid meadow ridge + pines (parallax) -->
    <g>
      ${midScroll}
      <path d="${repeatMid}" fill="${p.midRidge}"/>
      <g transform="translate(840 0)"><path d="${repeatMid}" fill="${p.midRidge}"/></g>
      ${midTrees}
    </g>

    <!-- Low drifting mist veil -->
    <ellipse cx="260" cy="212" rx="220" ry="18" fill="${p.mist}" opacity="0.22">
      ${smilTransform({ type: "translate", values: "0 0;60 0;0 0", keyTimes: "0;0.5;1", keySplines: easeSplines(2), dur: "16s" })}
    </ellipse>
    <ellipse cx="640" cy="216" rx="240" ry="16" fill="${p.mist}" opacity="0.18">
      ${smilTransform({ type: "translate", values: "0 0;-50 0;0 0", keyTimes: "0;0.5;1", keySplines: easeSplines(2), dur: "14s" })}
    </ellipse>

    <!-- Layer 5: Foreground meadow, dirt path & grass (parallax) -->
    <g>
      ${fgScroll}
      <path d="${repeatFg}" fill="url(#pagi-ground)"/>
      <g transform="translate(840 0)"><path d="${repeatFg}" fill="url(#pagi-ground)"/></g>
      <!-- Worn dirt trail -->
      <path d="M0,236 Q210,232 420,238 T840,236 T1260,238 T1680,236 L1680,252 Q1260,254 840,252 T0,252 Z" fill="${p.path}" opacity="0.72"/>
      <path d="M0,237 Q210,233 420,239 T840,237 T1260,239 T1680,237" fill="none" stroke="${p.pathHi}" stroke-width="1.8" opacity="0.55"/>
      ${fgDecor}
    </g>

    <!-- Soft contact shadows beneath characters -->
    <ellipse cx="362" cy="246" rx="34" ry="5.5" fill="${p.shadow}" opacity="0.45"/>
    <ellipse cx="286" cy="246" rx="18" ry="3.8" fill="${p.shadow}" opacity="0.42"/>

    <!-- ACTING LAYER: Walking state (0-9.5s & 17.5-28s) -->
    <g>
      ${walkVis}
      ${renderKnightWalk(p, { x: 362, y: 245, scale: 1.04, cycleDur: "1.65s", rimSide: "right" })}
      <g>${catLag}
        ${renderCatTrot(p, { x: 288, y: 245, scale: 1.02, cycleDur: "0.78s" })}
      </g>
    </g>

    <!-- ACTING LAYER: Stopped sunrise-contemplation state (9.5-17.5s) -->
    <g opacity="0">
      ${stopVis}
      ${renderKnightStand(p, {
        x: 362,
        y: 245,
        scale: 1.04,
        rimSide: "right",
        headTilt: 7,
        breathMist,
        plantedSword: true,
        headAnim: stopHeadAnim,
      })}
      ${renderCatSit(p, { x: 298, y: 245, scale: 1.02, headAnim: catLookUp })}
    </g>

    <!-- Ambient drifting morning dew & golden pollen motes -->
    ${drawMote({ cx: 140, cy: 196, r: 1.8, color: p.particle, dx: 24, dy: -18, dur: "8.2s" })}
    ${drawMote({ cx: 310, cy: 184, r: 1.3, color: p.sunCore, dx: -16, dy: -22, dur: "9.4s", begin: "2s" })}
    ${drawMote({ cx: 495, cy: 192, r: 1.9, color: p.particle, dx: 18, dy: -16, dur: "7.6s", begin: "1.2s" })}
    ${drawMote({ cx: 620, cy: 174, r: 2.1, color: p.sunCore, dx: -14, dy: -20, dur: "8.8s", begin: "3.4s" })}
    ${drawMote({ cx: 740, cy: 204, r: 1.5, color: p.particle, dx: 12, dy: -14, dur: "6.9s", begin: "0.6s" })}

    <!-- Subtle foreground vignette corners -->
    <rect x="0" y="264" width="${W}" height="26" fill="${p.groundDark}" opacity="0.34"/>
  </g>
  ${frameBorder(W, H, p.panelBorder, 16, 1.5, 0.7)}`;

  return svgDoc({
    w: W,
    h: H,
    title: "Pagi (05:00-10:00 WIB): Misty sunrise meadow — knight walks with orange tabby cat, pauses to watch the dawn and exhale mist, then resumes walking.",
    defs,
    body,
  });
}
