// SIANG (10:00-15:00 WIB): Pixel-art quiet river bank (28s seamless loop).
// Logical pixel grid: 280x96 -> rendered crisp 3x at 840x288.
// Fixes applied:
//  - Pebble spawns accurately from knight's forward hand release position (104, 62) -> water (154, 69)
//  - Fallen autumn leaf stays strictly on water (starts right of shore reeds at x=144)
//  - Concentric pixel ripples & blade polish cloth strokes synced cleanly

import { PALETTES } from "../core/palettes.js";
import { svgDoc, pixelClipDef, smilTransform, smilAnim, easeSplines } from "../core/svg.js";
import { pxRect, pxSkyDither, pxEllipse, pxEllipseRing, pxHill, pxCloud, pxPine, pxGrass, pxMote, pxLightShafts, pxFrame } from "../core/pixel.js";
import { renderKnightSit, drawKiteShield, drawSword } from "../rig/knight.js";
import { renderCatSit } from "../rig/cat.js";

const VW = 280;
const VH = 96;
const W = 840;
const H = 288;
const DUR = "28s";

export function buildSiang() {
  const p = PALETTES.siang;
  const sky = pxSkyDither("siang", VW, 58, [p.skyTop, p.skyMid, p.skyLow, p.horizon], {
    bandRatios: [0, 0.34, 0.68, 0.88],
  });
  const waterDither = pxSkyDither("siang-w", VW, 42, ["#7aa0b8", p.water, "#416780"], {
    bandRatios: [0, 0.36, 0.72],
  });
  const defs = pixelClipDef("clip-siang", VW, VH, 2) + sky.defs + waterDither.defs;

  // Knight arm action: rest (0-4s) | toss pebble (4-7.5s) | polish sword (9.5-16s) | rest (16-28s)
  // Shoulder pivot at (3, -12) in knight local space (knight sits at 96, 76)
  const frontArm = `
    <g>
      ${smilTransform({
        type: "rotate",
        values: "0 3 -12;34 3 -12;-36 3 -12;0 3 -12;-18 3 -12;-28 3 -12;-14 3 -12;-26 3 -12;0 3 -12;0 3 -12",
        keyTimes: "0;0.17;0.22;0.30;0.38;0.44;0.50;0.55;0.61;1",
        keySplines: easeSplines(9),
        dur: DUR,
      })}
      ${pxRect(2, -12, 3, 6, p.helmMid)}
      ${pxRect(3, -7, 2, 2, p.leather)}
      <g opacity="0">
        ${smilAnim({ attr: "opacity", values: "0;0;1;1;0;0", keyTimes: "0;0.35;0.37;0.56;0.59;1", dur: DUR })}
        ${pxRect(4, -7, 3, 2, "#dfd5be")}
      </g>
    </g>
  `;

  // Sword lifts slightly during polish beat (9.5-16s), otherwise rests horizontally across lap
  const lapSword = `
    <g>
      ${smilTransform({
        type: "translate",
        values: "0 0;0 0;1 -4;1 -4;0 0;0 0",
        keyTimes: "0;0.33;0.37;0.56;0.60;1",
        keySplines: easeSplines(5),
        dur: DUR,
      })}
      ${drawSword(p, { x: -1, y: -4, rot: -84, scale: 0.9, gleam: true })}
    </g>
  `;

  // Knight head & torso sigh beat (22-28s)
  const headAnim = smilTransform({
    type: "rotate",
    values: "0 0 0;6 0 0;-8 0 0;2 0 0;4 0 0;-2 0 0;10 0 0;0 0 0",
    keyTimes: "0;0.15;0.24;0.38;0.56;0.74;0.88;1",
    keySplines: easeSplines(7),
    dur: DUR,
  });
  const torsoSigh = smilTransform({
    type: "translate",
    values: "0 0;0 0;0 1;0 -1;0 1;0 0",
    keyTimes: "0;0.32;0.50;0.81;0.90;1",
    calcMode: "discrete",
    dur: DUR,
  });

  // Cat head tracks pebble arc (0.21-0.27) then blue dragonfly (0.36-0.56)
  const catHeadAnim = smilTransform({
    type: "rotate",
    values: "0 0 0;-18 0 0;10 0 0;4 0 0;-20 0 0;-8 0 0;0 0 0",
    keyTimes: "0;0.21;0.27;0.36;0.44;0.56;1",
    keySplines: easeSplines(6),
    dur: DUR,
  });

  // Pebble spawns accurately at knight's forward hand release (104, 62) -> splashes at (154, 69)
  const pebble = `<rect x="104" y="62" width="2" height="2" fill="#4f5963" opacity="0">
    ${smilAnim({ attr: "opacity", values: "0;0;1;1;0;0", keyTimes: "0;0.212;0.216;0.240;0.244;1", dur: DUR })}
    <animateMotion path="M0,0 Q26,-22 50,7" keyTimes="0;0.214;0.242;1" keyPoints="0;0;1;1" calcMode="linear" dur="${DUR}" repeatCount="indefinite"/>
  </rect>`;

  // Expanding concentric pixel ellipse ripples anchored at splash point (154, 69)
  const ripples = [0, 0.03, 0.06].map((delay, i) => {
    const t0 = (0.242 + delay).toFixed(3);
    const t1 = (0.36 + delay).toFixed(3);
    return `<g opacity="0">
      ${smilAnim({
        attr: "opacity",
        values: "0;0;0.9;0;0",
        keyTimes: `0;${t0};${(Number(t0) + 0.02).toFixed(3)};${t1};1`,
        dur: DUR,
      })}
      ${pxEllipseRing(154, 69, 4 + i * 5, 1 + (i === 2 ? 1 : 0), p.waterHi)}
    </g>`;
  }).join("");

  // River pixel highlight glints drifting smoothly
  const hlSpecs = [
    [20, 60, 22, "0s", "9s"], [74, 63, 18, "2s", "11s"], [162, 59, 26, "1s", "10s"],
    [206, 65, 20, "3.2s", "12s"], [174, 71, 24, "0.6s", "9.5s"], [232, 69, 18, "4s", "10.5s"],
    [192, 76, 28, "2.5s", "11.5s"], [148, 74, 16, "1.8s", "8.8s"],
  ];
  const riverHighlights = hlSpecs
    .map(([hx, hy, hw, begin, dur]) =>
      `<rect x="${hx}" y="${hy}" width="${hw}" height="1" fill="${p.waterHi}" opacity="0.35">
        ${smilTransform({ type: "translate", values: "-6 0;8 0;-6 0", dur, begin })}
        ${smilAnim({ attr: "opacity", values: "0.15;0.6;0.2;0.5;0.15", dur, begin })}
      </rect>`
    )
    .join("");

  // Autumn leaf stays strictly on water (starts right of shore reeds at x=144)
  const leaf = `<g>
    <animateMotion path="M144,72 Q172,74 198,71 T248,75" dur="${DUR}" repeatCount="indefinite"/>
    ${pxRect(-2, 0, 4, 1, "#c9743c")}
    ${pxRect(-1, -1, 2, 1, "#e08e52")}
  </g>`;

  // Fluttering blue pixel dragonfly darting above reeds
  const dragonfly = `<g>
    <animateMotion path="M174,58 Q154,48 136,56 Q128,60 134,52 Q154,44 174,58" dur="14s" repeatCount="indefinite"/>
    ${pxRect(-2, 0, 4, 1, "#427aa1")}
    <g visibility="visible">
      ${smilAnim({ attr: "visibility", values: "visible;hidden;visible", keyTimes: "0;0.5;1", calcMode: "discrete", dur: "0.28s" })}
      ${pxRect(-1, -1, 1, 1, "#d9f0ff")}
      ${pxRect(1, -1, 1, 1, "#d9f0ff")}
    </g>
    <g visibility="hidden">
      ${smilAnim({ attr: "visibility", values: "hidden;visible;hidden", keyTimes: "0;0.5;1", calcMode: "discrete", dur: "0.28s" })}
      ${pxRect(-1, 1, 1, 1, "#d9f0ff")}
      ${pxRect(1, 1, 1, 1, "#d9f0ff")}
    </g>
  </g>`;

  const farFn = (x) => 51 - Math.round(6 * Math.sin((x / 280) * Math.PI * 2) + 3 * Math.cos((x / 280) * Math.PI * 4));
  const midFn = (x) => 54 - Math.round(2 * Math.sin((x / 280) * Math.PI * 3));
  const bankFn = (x) => {
    if (x < 110) return 66;
    if (x < 155) return 66 + Math.round(((x - 110) / 45) * 14);
    if (x < 210) return 80 + Math.round(((x - 155) / 55) * 6);
    return 86 - Math.round(((x - 210) / 70) * 2);
  };

  const body = `
  <g clip-path="url(#clip-siang)">
    <!-- Sky & sunlit pixel shafts -->
    ${sky.body}
    ${pxLightShafts(p.sunCore, { x0: 48, count: 3, h: VH, opacity: 0.08, slant: -14 })}

    <!-- Clouds -->
    ${pxCloud(p, { x: 36, y: 15, opacity: 0.86, drift: { values: "0 0;16 0;0 0", dur: DUR } })}
    ${pxCloud(p, { x: 148, y: 20, opacity: 0.78, drift: { values: "0 0;12 0;0 0", dur: DUR } })}
    ${pxCloud(p, { x: 240, y: 12, opacity: 0.82, drift: { values: "0 0;-12 0;0 0", dur: DUR } })}

    <!-- Far quiet hills & pine shore -->
    ${pxHill(VW, 58, farFn, p.farRidge, { step: 3 })}
    ${pxHill(VW, 58, midFn, p.midRidge, { step: 3 })}
    ${pxPine(p, { x: 21, y: 54, h: 17, color: p.treeBack, sway: true, swayDur: "5.8s" })}
    ${pxPine(p, { x: 31, y: 55, h: 12, color: p.treeBack })}
    ${pxPine(p, { x: 180, y: 54, h: 18, color: p.treeBack, sway: true, swayDur: "5.2s", begin: "1s" })}
    ${pxPine(p, { x: 191, y: 55, h: 13, color: p.treeBack })}
    ${pxPine(p, { x: 253, y: 53, h: 19, color: p.treeBack, sway: true, swayDur: "6.4s", begin: "2s" })}

    <!-- Quiet flowing pixel river -->
    <g transform="translate(0 56)">
      ${waterDither.body}
    </g>
    ${riverHighlights}
    ${ripples}
    ${leaf}

    <!-- Near grassy riverbank curving gently to reveal open water on right -->
    ${pxHill(VW, VH, bankFn, p.ground, { rimColor: p.grassHi, rimHeight: 1, step: 2 })}
    ${pxRect(0, 88, VW, 8, p.groundDark)}

    <!-- Reeds along water edge (discrete 2-frame sway) -->
    <g transform="translate(136 72)">
      ${smilTransform({ type: "rotate", values: "-3 0 0;3 0 0;-3 0 0", keyTimes: "0;0.5;1", keySplines: easeSplines(2), dur: "4.6s" })}
      ${pxRect(-3, -12, 1, 12, p.tree)}
      ${pxRect(0, -15, 1, 15, p.tree)}
      ${pxRect(0, -15, 1, 3, "#59473a")}
      ${pxRect(3, -10, 1, 10, p.tree)}
    </g>

    <!-- Mossy sitting boulder -->
    ${pxEllipse(98, 79, 15, 6, "#576369")}
    ${pxEllipse(98, 76, 13, 4, "#6f7d82")}
    ${pxRect(89, 72, 18, 1, "#9db0a8")}

    <!-- Ground contact shadows -->
    ${pxEllipse(96, 82, 14, 2, p.shadow, { opacity: 0.48 })}
    ${pxEllipse(122, 81, 6, 1, p.shadow, { opacity: 0.42 })}

    <!-- Leaning kite shield beside boulder -->
    ${drawKiteShield(p, { x: 82, y: 72, rot: -10, scale: 1 })}

    <!-- Seated knight with pebble toss, blade polish & calm sigh -->
    ${renderKnightSit(p, {
      x: 96,
      y: 76,
      rimSide: "left",
      headAnim,
      torsoAnim: torsoSigh,
      frontArmContent: frontArm,
      legsLapSword: lapSword,
    })}

    <!-- Tossed pebble (spawns from knight hand!) -->
    ${pebble}

    <!-- Orange tabby cat sitting right beside knight -->
    ${renderCatSit(p, { x: 122, y: 81, headAnim: catHeadAnim })}

    <!-- Fluttering blue dragonfly -->
    ${dragonfly}

    <!-- Foreground grass tufts -->
    ${pxGrass(p, 40, 85, { dur: "4.2s" })}
    ${pxGrass(p, 62, 88, { dur: "3.8s", begin: "1s" })}
    ${pxGrass(p, 232, 91, { dur: "4.6s", begin: "0.4s" })}

    <!-- Quiet sunlit pollen motes -->
    ${pxMote({ x: 70, y: 58, color: p.particle, dx: 6, dy: -5, dur: "8s" })}
    ${pxMote({ x: 144, y: 52, color: "#fffef5", dx: -6, dy: -4, dur: "9.2s", begin: "1.8s" })}
    ${pxMote({ x: 204, y: 62, color: p.particle, dx: 5, dy: -5, dur: "7.8s", begin: "3s" })}
  </g>
  ${pxFrame(VW, VH, p.panelBorder, { rivetCol: p.accent })}`;

  return svgDoc({
    w: W,
    h: H,
    vw: VW,
    vh: VH,
    title: "Siang (10:00-15:00 WIB): Pixel-art quiet riverbank — knight sits on a boulder tossing a pebble into the water, polishing his blade, and sighing calmly beside his orange tabby cat.",
    defs,
    body,
  });
}
