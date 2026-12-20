// SORE (15:00-18:00 WIB): Golden-hour hilltop (30s seamless loop).
// Storyboard:
//  0.0 -  6.0s : Knight walks slowly up the hilltop slope toward the sunset; cat trots behind.
//  6.0 - 11.0s : Reaches crest, plants sword firmly in earth, rests hands on pommel.
//                Wind ripples tabard/cloak and golden grass; bird flock crosses sky.
// 11.0 - 20.5s : Sun sinks slowly lower behind a drifting cloud bank as long shadows stretch
//                rightward across the grass. Cat sits faithfully at his foot, tail swishing.
//                Soft golden bloom veil (18.5-22s) masks the seamless sun reset (zero pop!).
// 20.5 - 27.5s : Knight sits slowly into the warm grass beside his planted sword & shield;
//                cat curls peacefully against his boot.
// 27.5 - 30.0s : Quiet breathing calm easing seamlessly back into t=0.

import { PALETTES } from "../core/palettes.js";
import { svgDoc, roundedClipDef, frameBorder, linearGrad, radialGrad, smilTransform, smilAnim, easeSplines } from "../core/svg.js";
import { renderKnightWalk, renderKnightStand, renderKnightSit, drawKiteShield, drawSword } from "../rig/knight.js";
import { renderCatTrot, renderCatSit, renderCatCurl } from "../rig/cat.js";
import { drawCloud, drawGrassCluster, drawBird, drawMote, drawLightShafts } from "./env.js";

const W = 840;
const H = 290;
const DUR = "30s";

export function buildSore() {
  const p = PALETTES.sore;

  const defs = [
    roundedClipDef("clip-sore", W, H, 16),
    linearGrad("sore-sky", [
      { o: "0%", c: p.skyTop },
      { o: "36%", c: p.skyMid },
      { o: "72%", c: p.skyLow },
      { o: "100%", c: p.horizon },
    ]),
    radialGrad("sore-sun-halo", [
      { o: "0%", c: p.sunCore, a: 0.96 },
      { o: "22%", c: p.sunGlow, a: 0.56 },
      { o: "60%", c: p.skyLow, a: 0.16 },
      { o: "100%", c: p.skyLow, a: 0 },
    ]),
    radialGrad("sore-bloom-reset", [
      { o: "0%", c: p.horizon, a: 0.85 },
      { o: "55%", c: p.sunGlow, a: 0.42 },
      { o: "100%", c: p.skyMid, a: 0 },
    ]),
    linearGrad("sore-hill", [
      { o: "0%", c: p.nearRidge },
      { o: "45%", c: p.ground },
      { o: "100%", c: p.groundDark },
    ]),
  ].join("");

  // Character state cross-fades:
  //  Walk up slope : 0.00 - 0.20 (0-6s)
  //  Stand vigil   : 0.20 - 0.68 (6-20.4s)
  //  Sit in grass  : 0.68 - 0.96 (20.4-28.8s)
  //  Bloom mask    : 0.91 - 1.00 / 0.00 - 0.04 gently hides reset to slope walk
  const walkOpacity = smilAnim({
    attr: "opacity",
    values: "1;1;0;0;1",
    keyTimes: "0;0.18;0.21;0.96;1",
    dur: DUR,
  });
  const walkPos = smilTransform({
    type: "translate",
    values: "618 242;518 214;518 214;618 242",
    keyTimes: "0;0.20;0.95;1",
    keySplines: easeSplines(3),
    dur: DUR,
  });
  const catWalkPos = smilTransform({
    type: "translate",
    values: "676 258;568 228;568 228;676 258",
    keyTimes: "0;0.20;0.95;1",
    keySplines: easeSplines(3),
    dur: DUR,
  });

  const standOpacity = smilAnim({
    attr: "opacity",
    values: "0;0;1;1;0;0",
    keyTimes: "0;0.18;0.21;0.66;0.70;1",
    dur: DUR,
  });

  const sitOpacity = smilAnim({
    attr: "opacity",
    values: "0;0;1;1;0;0",
    keyTimes: "0;0.66;0.70;0.93;0.97;1",
    dur: DUR,
  });

  // Sun slowly sinks and resets seamlessly under the soft bloom veil
  const sunMotion = smilTransform({
    type: "translate",
    values: "0 -14;0 24;0 24;0 -14",
    keyTimes: "0;0.62;0.93;1",
    keySplines: easeSplines(3),
    dur: DUR,
  });
  const bloomVeil = smilAnim({
    attr: "opacity",
    values: "0.22;0.04;0.08;0.24;0.72;0.22",
    keyTimes: "0;0.10;0.55;0.84;0.95;1",
    keySplines: easeSplines(5),
    dur: DUR,
  });

  // Long shadow stretching rightward as sun sinks
  const knightShadowStretch = smilTransform({
    type: "scale",
    values: "0.8 1;1.0 1;1.55 1;1.15 1;0.8 1",
    keyTimes: "0;0.22;0.64;0.90;1",
    keySplines: easeSplines(4),
    dur: DUR,
  });

  // Drifting golden grass gusts
  let grasses = "";
  for (const [gx, gy, sc, b] of [
    [96, 258, 0.9, "0s"], [214, 246, 0.78, "0.6s"], [328, 252, 0.96, "1.3s"],
    [438, 224, 0.85, "0.2s"], [588, 226, 0.92, "0.9s"], [648, 244, 1.05, "1.7s"],
    [736, 252, 0.88, "0.4s"], [794, 264, 1.08, "1.2s"],
  ]) {
    grasses += drawGrassCluster(p, gx, gy, { scale: sc, dur: "3.9s", begin: b, amp: 11 });
  }

  // Wind-blown golden pollen petals
  let windMotes = "";
  for (let i = 0; i < 9; i++) {
    windMotes += drawMote({
      cx: 120 + i * 78,
      cy: 150 + (i % 4) * 28,
      r: i % 3 === 0 ? 2.1 : 1.5,
      color: i % 2 === 0 ? p.particle : p.sunGlow,
      dx: 42 + (i % 3) * 14,
      dy: -14 + (i % 2) * 8,
      dur: `${5.8 + (i % 4) * 1.1}s`,
      begin: `${(i * 0.55).toFixed(2)}s`,
      maxOpacity: 0.72,
    });
  }

  const body = `
  <g clip-path="url(#clip-sore)">
    <!-- Layer 1: Golden-hour sky -->
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#sore-sky)"/>

    <!-- Sinking sun group -->
    <g>
      ${sunMotion}
      <circle cx="192" cy="170" r="165" fill="url(#sore-sun-halo)"/>
      <circle cx="192" cy="170" r="40" fill="${p.sunCore}" opacity="0.95"/>
    </g>

    ${drawLightShafts(p.sunGlow, { x0: 150, y0: 0, count: 4, angle: 28, opacity: 0.08 })}

    <!-- Layer 2: Stretched dusk clouds (one drifts across sun path!) -->
    ${drawCloud(p, { x: 180, y: 74, scale: 1.3, opacity: 0.65, drift: { values: "-40 0;55 0;-40 0", dur: DUR } })}
    ${drawCloud(p, { x: 510, y: 58, scale: 1.45, opacity: 0.58, drift: { values: "0 0;65 0;0 0", dur: DUR } })}
    ${drawCloud(p, { x: 740, y: 88, scale: 1.0, opacity: 0.52, drift: { values: "0 0;-45 0;0 0", dur: DUR } })}

    <!-- Flock of birds drifting calmly across sunset -->
    ${drawBird(p.farRidge, { startX: -40, endX: 900, y: 108, dur: "24s", begin: "0.5s", scale: 0.92, flapDur: "0.85s" })}
    ${drawBird(p.farRidge, { startX: -68, endX: 900, y: 118, dur: "25s", begin: "1.6s", scale: 0.78, flapDur: "0.95s" })}
    ${drawBird(p.farRidge, { startX: -94, endX: 900, y: 100, dur: "26s", begin: "2.4s", scale: 0.72, flapDur: "0.78s" })}
    ${drawBird(p.farRidge, { startX: -52, endX: 900, y: 92, dur: "28s", begin: "14s", scale: 0.85, flapDur: "0.9s" })}

    <!-- Layer 3: Far violet ridge -->
    <path d="M0,192 Q150,158 320,182 T660,168 T840,188 L840,290 L0,290 Z" fill="${p.farRidge}"/>

    <!-- Layer 4: Mid warm umber ridge -->
    <path d="M0,214 Q190,186 380,208 T720,194 T840,208 L840,290 L0,290 Z" fill="${p.midRidge}"/>

    <!-- Layer 5: Sweeping foreground hilltop crest -->
    <path d="M0,248 Q180,236 330,224 C430,212 490,206 540,210 C600,216 690,246 840,256 L840,290 L0,290 Z" fill="url(#sore-hill)"/>
    <path d="M0,248 Q180,236 330,224 C430,212 490,206 540,210 C600,216 690,246 840,256" fill="none" stroke="${p.rim}" stroke-width="2.4" opacity="0.52"/>

    <!-- Long dramatic stretching sunset shadows anchored on crest -->
    <g transform="translate(520 214)">
      <g>${knightShadowStretch}
        <polygon points="0,0 132,34 114,42 -10,4" fill="${p.shadow}" opacity="0.52"/>
      </g>
    </g>

    <!-- Weathered wooden fence post / cairn far right -->
    <g transform="translate(744 246)">
      <rect x="-2.5" y="-32" width="5" height="34" rx="1" fill="${p.leatherDark}"/>
      <rect x="-12" y="-22" width="24" height="4" rx="1" fill="${p.leatherDark}"/>
      <line x1="-2.5" y1="-32" x2="-2.5" y2="2" stroke="${p.rim}" stroke-width="1" opacity="0.45"/>
    </g>

    ${grasses}

    <!-- PHASE A: Walking up the hilltop slope (0-6s) -->
    <g>
      ${walkOpacity}
      <g>${walkPos}
        ${renderKnightWalk(p, { x: 0, y: 0, scale: 1.02, facing: -1, cycleDur: "1.9s", rimSide: "left" })}
      </g>
      <g>${catWalkPos}
        ${renderCatTrot(p, { x: 0, y: 0, scale: 1.0, facing: -1, cycleDur: "0.84s" })}
      </g>
    </g>

    <!-- PHASE B: Standing vigil at crest, sword planted, wind rippling cloak (6-20.4s) -->
    <g opacity="0">
      ${standOpacity}
      ${renderKnightStand(p, {
        x: 518,
        y: 214,
        scale: 1.04,
        facing: -1,
        rimSide: "left",
        headTilt: 9,
        plantedSword: true,
        cloakDur: "3.4s",
      })}
      ${renderCatSit(p, { x: 564, y: 218, scale: 1.02, facing: -1, tailDur: "2.9s" })}
    </g>

    <!-- PHASE C: Sitting quietly in golden grass; cat curled against boot (20.4-28.8s) -->
    <g opacity="0">
      ${sitOpacity}
      ${drawSword(p, { x: 492, y: 178, rot: -4, scale: 0.96, gleam: true })}
      ${drawKiteShield(p, { x: 550, y: 204, rot: 14, scale: 0.92 })}
      ${renderKnightSit(p, {
        x: 522,
        y: 214,
        scale: 1.02,
        facing: -1,
        rimSide: "left",
        headTilt: 13,
      })}
      ${renderCatCurl(p, { x: 486, y: 218, scale: 1.04, facing: -1, breathDur: "4s" })}
    </g>

    <!-- Wind-swept sunset motes -->
    ${windMotes}

    <!-- Soft golden bloom veil that invisibly masks the sun & loop seam reset -->
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#sore-bloom-reset)" opacity="0">
      ${bloomVeil}
    </rect>
  </g>
  ${frameBorder(W, H, p.panelBorder, 16, 1.5, 0.7)}`;

  return svgDoc({
    w: W,
    h: H,
    title: "Sore (15:00-18:00 WIB): Golden-hour hilltop — knight walks to the crest facing the sinking sun, plants his sword, then sits in the grass as the cat curls beside him.",
    defs,
    body,
  });
}
