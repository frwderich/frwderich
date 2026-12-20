// MALAM (18:00-05:00 WIB): Pixel-art starry forest campfire (32s seamless loop).
// Logical pixel grid: 280x96 -> rendered crisp 3x at 840x288.
// Fixes applied:
//  - Carried firewood log opacity values/keyTimes EXACT 16 === 16 match (all 3 logs visibly appear!)
//  - Anatomically correct arm rotation: reaches RIGHT/DOWN to woodpile (never backward through torso!),
//    then lifts forward/up to place each log onto the campfire!
//  - Fireflare, warm ground/air pixel glow, rim sheen, and frame tint strictly synced to all 3 drops.

import { PALETTES } from "../core/palettes.js";
import { svgDoc, pixelClipDef, smilTransform, smilAnim, easeSplines, frameCycle } from "../core/svg.js";
import { pxRect, pxSkyDither, pxCircle, pxEllipse, pxHill, pxPine, pxStars, pxMote, pxFrame } from "../core/pixel.js";
import { renderKnightSit, drawKiteShield, drawSword } from "../rig/knight.js";
import { renderCatCurl } from "../rig/cat.js";

const VW = 280;
const VH = 96;
const W = 840;
const H = 288;
const DUR = "32s";

export function buildMalam() {
  const p = PALETTES.malam;
  const sky = pxSkyDither("malam", VW, 66, [p.skyTop, p.skyMid, p.skyLow, p.horizon], {
    bandRatios: [0, 0.34, 0.68, 0.88],
  });
  const defs = pixelClipDef("clip-malam", VW, VH, 2) + sky.defs;

  // Shared flare envelope keyed to 3 firewood drops:
  //  #1 ~ t=0.20 (6.4s) | #2 ~ t=0.485 (15.5s) | #3 ~ t=0.795 (25.4s)
  const flareKT = "0;0.15;0.195;0.22;0.27;0.44;0.48;0.51;0.56;0.74;0.79;0.82;0.88;1";
  const lightSwellOp = smilAnim({
    attr: "opacity",
    values: "0.52;0.48;0.66;1;0.58;0.46;0.68;0.96;0.56;0.48;0.7;1;0.58;0.52",
    keyTimes: flareKT,
    keySplines: easeSplines(13),
    dur: DUR,
  });
  const flameScale = smilTransform({
    type: "scale",
    values: "1 1;0.92 0.9;1.12 1.24;1.3 1.56;1.05 1.08;0.92 0.9;1.1 1.22;1.28 1.5;1.04 1.06;0.94 0.92;1.14 1.24;1.32 1.62;1.06 1.1;1 1",
    keyTimes: flareKT,
    keySplines: easeSplines(13),
    dur: DUR,
  });

  // Knight arm choreography (anatomically correct!):
  // Shoulder pivot at (3, -12) in knight local space (knight sits at 114, 77).
  // Negative rotation = counter-clockwise = REACHES FORWARD/RIGHT/UP toward woodpile & campfire!
  const reachKT = "0;0.14;0.165;0.195;0.225;0.26;0.31;0.34;0.36;0.38;0.40;0.43;0.455;0.485;0.515;0.55;0.73;0.76;0.79;0.82;0.86;1";
  const armRotVals = [
    0,     // 0.00 rest
    0,     // 0.14 idle
    -26,   // 0.165 reach down-right to woodpile & grab log #1
    -64,   // 0.195 lift log #1 forward toward fire
    -42,   // 0.225 drop log #1 onto fire
    0,     // 0.26 rest
    0,     // 0.31 pick up stick
    -38,   // 0.34 stoke #1
    -24,   // 0.36 pull back
    -42,   // 0.38 stoke #2
    0,     // 0.40 rest
    0,     // 0.43 idle
    -26,   // 0.455 grab log #2
    -62,   // 0.485 lift log #2 forward toward fire
    -40,   // 0.515 drop log #2
    0,     // 0.55 rest
    0,     // 0.73 idle
    -26,   // 0.76 grab log #3
    -64,   // 0.79 lift log #3 forward toward fire
    -44,   // 0.82 drop log #3
    0,     // 0.86 rest
    0,     // 1.00 seamless rest
  ].map((a) => `${a} 3 -12`).join(";");

  // EXACT 16 === 16 match for carried firewood log opacity!
  const logOpVals = "0;0;1;1;0;0;1;1;0;0;1;1;0;0;0;0";
  const logOpKT   = "0;0.160;0.168;0.208;0.220;0.450;0.458;0.498;0.510;0.755;0.763;0.805;0.818;0.880;0.940;1";

  const knightArm = `
    <g>
      ${smilTransform({
        type: "rotate",
        values: armRotVals,
        keyTimes: reachKT,
        keySplines: easeSplines(21),
        dur: DUR,
      })}
      ${pxRect(2, -12, 3, 6, p.helmMid)}
      ${pxRect(3, -6, 2, 2, p.leather)}
      <!-- Carried firewood log (visible on ALL 3 lifts!) -->
      <g opacity="0">
        ${smilAnim({ attr: "opacity", values: logOpVals, keyTimes: logOpKT, dur: DUR })}
        ${pxRect(3, -7, 8, 3, "#6b432a")}
        ${pxRect(3, -7, 8, 1, "#875739")}
        ${pxRect(10, -7, 1, 3, "#a87752")}
      </g>
      <!-- Stoking wooden stick (9.5-13.5s) -->
      <g opacity="0">
        ${smilAnim({ attr: "opacity", values: "0;0;1;1;0;0", keyTimes: "0;0.30;0.315;0.40;0.415;1", dur: DUR })}
        ${pxRect(5, -5, 11, 1, "#825638")}
      </g>
    </g>
  `;

  // Knight head gazes at fire -> looks up at shooting star (0.60-0.71) -> nods off dozing (0.92)
  const knightHeadAnim = smilTransform({
    type: "rotate",
    values: "6 0 0;2 0 0;6 0 0;0 0 0;6 0 0;-20 0 0;-18 0 0;4 0 0;12 0 0;6 0 0",
    keyTimes: "0;0.18;0.28;0.47;0.56;0.60;0.71;0.79;0.92;1",
    keySplines: easeSplines(9),
    dur: DUR,
  });

  // Cat wakes briefly after Log #3 (~0.80) then settles back to sleep
  const catHeadLift = smilTransform({
    type: "translate",
    values: "0 0;0 0;0 -2;0 0;0 0;0 -2;0 -2;0 0;0 0",
    keyTimes: "0;0.20;0.23;0.27;0.78;0.82;0.86;0.90;1",
    calcMode: "discrete",
    dur: DUR,
  });

  // Shooting star streaking across upper sky (0.61 -> 0.675)
  const shootingStar = `<g opacity="0">
    ${smilAnim({ attr: "opacity", values: "0;0;1;0.85;0;0", keyTimes: "0;0.61;0.625;0.665;0.68;1", dur: DUR })}
    ${smilTransform({ type: "translate", values: "0 0;0 0;68 22;68 22", keyTimes: "0;0.61;0.675;1", dur: DUR })}
    ${pxRect(84, 12, 5, 1, "#9db2d4")}
    ${pxRect(89, 13, 4, 1, "#d8e4f5")}
    ${pxRect(93, 14, 3, 1, "#e8f0fc")}
    ${pxRect(96, 15, 2, 2, "#ffffff")}
  </g>`;

  // Layered discrete 3-frame licking pixel flame
  const flameF0 = [
    "....Y....",
    "...YYY...",
    "..OOYOO..",
    ".OOYYYOO.",
    ".OOYYYOO.",
    "RROYYYYOR",
    "RROYYYYOR",
    ".RRROORR.",
  ];
  const flameF1 = [
    ".....Y...",
    "...OYYO..",
    "..OOYYO..",
    ".OOYYYOO.",
    "ROOYYYYO.",
    "RROYYYYOR",
    "RROYYYYOR",
    ".RRROORR.",
  ];
  const flameF2 = [
    "...Y.....",
    "..OYYO...",
    "..OYYOO..",
    ".OOYYYOO.",
    ".OYYYYOOR",
    "RROYYYYOR",
    "RROYYYYOR",
    ".RRROORR.",
  ];
  const flamePal = { R: "#b83c1a", O: "#f07e2b", Y: "#ffdf78" };
  const flameFrames = frameCycle(
    [flameF0, flameF1, flameF2].map((g) => {
      const rects = [];
      for (let ry = 0; ry < g.length; ry++) {
        for (let rx = 0; rx < g[ry].length; rx++) {
          const c = flamePal[g[ry][rx]];
          if (c) rects.push(`<rect x="${rx - 4}" y="${ry - 8}" width="1" height="1" fill="${c}"/>`);
        }
      }
      return rects.join("");
    }),
    { dur: "0.72s" }
  );

  // Rising pixel sparks
  let sparks = "";
  for (let i = 0; i < 12; i++) {
    const sx = 156 + ((i * 7) % 10) - 5;
    const dx = ((i * 5) % 12) - 6;
    const dy = -(24 + (i % 4) * 9);
    const dur = (3.4 + (i % 5) * 0.8).toFixed(1);
    const begin = ((i * 0.42) % 3.2).toFixed(2);
    sparks += `<rect x="${sx}" y="73" width="1" height="1" fill="${i % 2 === 0 ? "#ffd278" : "#ff8d3d"}" opacity="0">
      ${smilTransform({ type: "translate", values: `0 0;${Math.round(dx * 0.4)} ${Math.round(dy * 0.45)};${dx} ${dy}`, dur, begin })}
      ${smilAnim({ attr: "opacity", values: "0;1;0.7;0", dur, begin })}
    </rect>`;
  }

  // Rising translucent pixel smoke curls
  let smoke = "";
  for (let i = 0; i < 4; i++) {
    const begin = (i * 2.2).toFixed(1);
    smoke += `<g opacity="0">
      ${smilTransform({ type: "translate", values: `0 0;${i % 2 === 0 ? 4 : -4} -18;${i % 2 === 0 ? 9 : -8} -36`, dur: "8.8s", begin })}
      ${smilAnim({ attr: "opacity", values: "0;0.14;0.08;0", dur: "8.8s", begin })}
      ${pxRect(154, 65, 4, 2, "#8796b0")}
      ${pxRect(155, 63, 2, 1, "#8796b0")}
    </g>`;
  }

  // Perched blinking pixel owl in left pine
  const owl = `<g transform="translate(50 49)">
    ${pxRect(-2, -3, 4, 5, "#151e29")}
    ${pxRect(-2, -4, 1, 1, "#151e29")}
    ${pxRect(1, -4, 1, 1, "#151e29")}
    <g opacity="1">
      ${smilAnim({ attr: "opacity", values: "1;1;0;0;1;1", keyTimes: "0;0.61;0.625;0.64;0.655;1", dur: DUR })}
      ${pxRect(-1, -2, 1, 1, "#e6c373")}
      ${pxRect(1, -2, 1, 1, "#e6c373")}
    </g>
  </g>`;

  // Drifting night fireflies
  const fireflies = [
    [74, 66, 0], [88, 57, 1.4], [196, 62, 2.2], [212, 68, 3.1], [226, 56, 0.8], [62, 70, 2.7],
  ]
    .map(([fx, fy, b], i) =>
      pxMote({
        x: fx,
        y: fy,
        color: "#d9ed8a",
        dx: i % 2 === 0 ? 6 : -5,
        dy: -5,
        dur: `${6.4 + i * 0.7}s`,
        begin: `${b}s`,
        maxOpacity: 0.9,
      })
    )
    .join("");

  const farFn = (x) => 64 - Math.round(5 * Math.sin((x / 280) * Math.PI * 2 + 0.5) + 2 * Math.cos((x / 280) * Math.PI * 6));

  const body = `
  <g clip-path="url(#clip-malam)">
    <!-- Sky & Stars -->
    ${sky.body}
    ${pxStars(40, { w: VW, maxH: 52, color: "#dce6f5" })}
    ${shootingStar}

    <!-- Crescent pixel moon -->
    ${pxCircle(48, 21, 14, "#96add4", { opacity: 0.16 })}
    ${pxCircle(48, 21, 9, "#96add4", { opacity: 0.22 })}
    ${pxCircle(48, 21, 6, p.sunCore, { opacity: 0.94 })}
    ${pxCircle(51, 19, 5, p.skyTop, { opacity: 1 })}

    <!-- Far ridge & background pines -->
    ${pxHill(VW, 72, farFn, p.farRidge, { step: 3 })}
    ${[14, 30, 64, 82, 100, 192, 208, 228, 248, 266]
      .map((tx, i) => pxPine(p, { x: tx, y: 68, h: 20 + (i % 3) * 6, color: p.treeBack, sway: i % 2 === 0, swayDur: `${6.5 + i * 0.4}s` }))
      .join("")}

    <!-- Ground clearing + layered pixel firelight pools synced to log drops -->
    ${pxRect(0, 66, VW, 30, "#152024")}
    ${pxRect(0, 86, VW, 10, p.groundDark)}
    <g opacity="0.52">
      ${lightSwellOp}
      ${pxEllipse(156, 79, 68, 12, "#8c461f", { opacity: 0.24 })}
      ${pxEllipse(156, 79, 44, 8, "#d96a29", { opacity: 0.28 })}
      ${pxEllipse(156, 79, 24, 5, "#ff9b42", { opacity: 0.34 })}
    </g>

    <!-- Framing dark pines + perched owl -->
    ${pxPine(p, { x: 8, y: 82, h: 52, color: p.tree, rim: p.tabardHi, rimSide: "right" })}
    ${pxPine(p, { x: 26, y: 78, h: 42, color: p.tree, rim: p.tabardHi, rimSide: "right", sway: true, swayDur: "7s" })}
    ${pxPine(p, { x: 48, y: 74, h: 33, color: "#152126", rim: "#ffaa5e", rimSide: "right" })}
    ${owl}
    ${pxPine(p, { x: 234, y: 75, h: 37, color: "#152126", rim: "#ffaa5e", rimSide: "left" })}
    ${pxPine(p, { x: 256, y: 80, h: 46, color: p.tree, rim: p.tabardHi, rimSide: "left", sway: true, swayDur: "7.8s" })}
    ${pxPine(p, { x: 274, y: 84, h: 54, color: p.tree })}

    <!-- Mossy fallen log behind knight -->
    <g transform="translate(92 71)">
      ${pxRect(0, 0, 38, 9, "#3a2a23")}
      ${pxRect(2, 0, 32, 2, "#334538")}
      ${pxRect(37, 1, 3, 7, "#5e3e2c")}
      ${pxRect(38, 3, 1, 3, "#3b261c")}
      <g opacity="0.5">${lightSwellOp}${pxRect(39, 1, 1, 7, p.rim)}</g>
    </g>

    <!-- Woodpile right side of knight (source of the 3 logs!) -->
    <g transform="translate(133 76)">
      ${pxEllipse(0, 3, 6, 1, p.shadow, { opacity: 0.65 })}
      ${pxRect(-5, 0, 9, 2, "#4f3323")}
      ${pxRect(-4, -2, 8, 2, "#613f2b")}
      ${pxRect(4, 0, 1, 2, "#875c40")}
      ${pxRect(4, -2, 1, 2, "#9c6e4c")}
    </g>

    <!-- Ground contact shadows -->
    ${pxEllipse(116, 82, 18, 2, p.shadow, { opacity: 0.72 })}
    ${pxEllipse(156, 82, 12, 2, p.shadow, { opacity: 0.65 })}

    <!-- Planted sword & leaning kite shield -->
    ${drawSword(p, { x: 88, y: 68, rot: 2, gleam: true })}
    ${pxRect(86, 81, 5, 1, "#212926")}
    ${drawKiteShield(p, { x: 98, y: 74, rot: -10 })}

    <!-- Seated knight: 3 firewood drops, stoking, stargazing & dozing -->
    ${renderKnightSit(p, {
      x: 114,
      y: 77,
      rimSide: "right",
      headAnim: knightHeadAnim,
      frontArmContent: knightArm,
      fireRimOpacityAnim: lightSwellOp,
    })}

    <!-- Curled orange tabby cat warming against knight's leg -->
    ${renderCatCurl(p, { x: 130, y: 81, facing: 1, breathDur: "3.4s", headLiftAnim: catHeadLift })}

    <!-- Campfire ring, logs, smoke, layered flame & sparks -->
    ${smoke}
    <g transform="translate(156 79)">
      ${pxRect(-8, 1, 4, 2, "#4a4d57")}
      ${pxRect(-4, 2, 4, 2, "#3a3e47")}
      ${pxRect(0, 2, 4, 2, "#4a4d57")}
      ${pxRect(4, 1, 4, 2, "#3a3e47")}
      ${pxRect(-5, -1, 10, 2, "#593424")}
      ${pxRect(-4, -1, 8, 1, "#d95724")}
      <g>${flameScale}${flameFrames}</g>
    </g>

    ${sparks}
    ${fireflies}

    <!-- Subtle warm vignette tint pulsing lightly with fire flares -->
    <rect x="0" y="0" width="${VW}" height="${VH}" fill="#ff9e4a" opacity="0">
      ${smilAnim({
        attr: "opacity",
        values: "0;0;0.04;0.09;0.01;0;0.03;0.07;0;0;0.04;0.1;0.01;0",
        keyTimes: flareKT,
        dur: DUR,
      })}
    </rect>
  </g>
  ${pxFrame(VW, VH, p.panelBorder, { rivetCol: p.accent })}`;

  return svgDoc({
    w: W,
    h: H,
    vw: VW,
    vh: VH,
    title: "Malam (18:00-05:00 WIB): Pixel-art starry forest campfire — knight feeds three logs to the fire with flaring sparks and warm light swells, stokes embers, watches a shooting star, and dozes beside his sleeping orange tabby cat.",
    defs,
    body,
  });
}
