// 7 Unique Animated "Journey Path" section dividers continuing one story:
//  1. bridge    : Crossing a stone arch bridge over water
//  2. signpost  : Pausing & gazing at a weathered signpost
//  3. lantern   : Lighting an iron roadside lantern (warm glow blooms!)
//  4. steps     : Climbing mossy stone steps
//  5. map       : Pausing to unroll & read a parchment map
//  6. canteen   : Resting & lifting a canteen for a quiet drink
//  7. butterfly : Orange tabby cat playfully chasing a fluttering butterfly

import { svgDoc, roundedClipDef, frameBorder, linearGrad, radialGrad, smilTransform, smilAnim, easeSplines } from "../core/svg.js";
import { renderKnightWalk, renderKnightStand, renderKnightSit } from "../rig/knight.js";
import { renderCatTrot, renderCatSit } from "../rig/cat.js";
import { drawMote } from "../scenes/env.js";

const W = 840;
const H = 64;

function wrapStrip(p, id, title, content, extraDefs = "") {
  const defs = [
    roundedClipDef(`clip-div-${id}`, W, H, 10),
    linearGrad(`div-bg-${id}`, [
      { o: "0%", c: p.panelBg },
      { o: "55%", c: p.panelBgAlt },
      { o: "100%", c: p.groundDark },
    ]),
    extraDefs,
  ].join("");

  const body = `
  <g clip-path="url(#clip-div-${id})">
    <rect width="${W}" height="${H}" fill="url(#div-bg-${id})"/>
    <!-- Subtle thin storybook baseline rule -->
    <line x1="18" y1="50" x2="${W - 18}" y2="50" stroke="${p.accent}" stroke-width="1" opacity="0.34"/>
    ${content}
  </g>
  ${frameBorder(W, H, p.panelBorder, 10, 1, 0.45)}`;

  return svgDoc({ w: W, h: H, title, defs, body });
}

export function buildDividers(p) {
  const out = {};

  // 1. Stone arch bridge crossing
  out.bridge = wrapStrip(
    p,
    "bridge",
    "Journey Path: Crossing the stone arch bridge",
    `
    <rect x="330" y="50" width="180" height="14" fill="${p.water}" opacity="0.72"/>
    <path d="M350,56 Q372,53 394,56 T442,56 T490,56" fill="none" stroke="${p.waterHi}" stroke-width="1.3" opacity="0.6">
      <animateTransform attributeName="transform" type="translate" values="-8 0;8 0;-8 0" dur="5s" repeatCount="indefinite"/>
    </path>
    <!-- Arch bridge -->
    <path d="M312,50 Q420,24 528,50 L528,56 Q420,38 312,56 Z" fill="${p.midRidge}" stroke="${p.helmDark}" stroke-width="1"/>
    <path d="M312,48 Q420,22 528,48" fill="none" stroke="${p.rim}" stroke-width="1.2" opacity="0.45"/>
    <g>
      <animateMotion path="M160,50 Q420,26 680,50" dur="14s" repeatCount="indefinite"/>
      ${renderKnightWalk(p, { x: 0, y: 0, scale: 0.44, cycleDur: "1.3s" })}
    </g>
    <g>
      <animateMotion path="M126,50 Q420,26 646,50" dur="14s" repeatCount="indefinite"/>
      ${renderCatTrot(p, { x: 0, y: 0, scale: 0.48, cycleDur: "0.7s" })}
    </g>
    `
  );

  // 2. Resting at weathered signpost
  out.signpost = wrapStrip(
    p,
    "signpost",
    "Journey Path: Pausing at the crossroads signpost",
    `
    <g transform="translate(462 50)">
      <rect x="-2" y="-36" width="4.5" height="36" fill="${p.leatherDark}"/>
      <path d="M-1,-32 L26,-32 L32,-27 L26,-22 L-1,-22 Z" fill="${p.leather}"/>
      <path d="M1,-20 L-22,-20 L-28,-15 L-22,-10 L1,-10 Z" fill="${p.leatherDark}"/>
    </g>
    ${renderKnightStand(p, { x: 422, y: 50, scale: 0.46, rimSide: "right", headTilt: -3, plantedSword: true })}
    ${renderCatSit(p, { x: 392, y: 50, scale: 0.5, tailDur: "3.2s" })}
    ${drawMote({ cx: 486, cy: 26, r: 1.4, color: p.particle, dx: 12, dy: -12, dur: "6s" })}
    `
  );

  // 3. Lighting roadside lantern
  const lanternGlow = radialGrad("ln-glow", [
    { o: "0%", c: "#ffcf73", a: 0.85 },
    { o: "45%", c: "#f08e35", a: 0.32 },
    { o: "100%", c: "#f08e35", a: 0 },
  ]);
  out.lantern = wrapStrip(
    p,
    "lantern",
    "Journey Path: Lighting the iron roadside lantern",
    `
    <g transform="translate(446 50)">
      <path d="M0,0 L0,-38 Q0,-44 8,-44 L14,-44" fill="none" stroke="${p.helmDark}" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="14" y1="-44" x2="14" y2="-36" stroke="${p.helmDark}" stroke-width="1.2"/>
      <rect x="9.5" y="-36" width="9" height="11" rx="2" fill="#2a3140" stroke="${p.helmDark}" stroke-width="0.9"/>
      <circle cx="14" cy="-30.5" r="26" fill="url(#ln-glow)" opacity="0.2">
        <animate attributeName="opacity" values="0.18;0.18;0.96;0.82;0.95;0.18" keyTimes="0;0.24;0.34;0.62;0.82;1" dur="9s" repeatCount="indefinite"/>
      </circle>
      <circle cx="14" cy="-30.5" r="2.6" fill="#ffd98a" opacity="0.2">
        <animate attributeName="opacity" values="0.18;0.18;1;0.86;1;0.18" keyTimes="0;0.24;0.34;0.62;0.82;1" dur="9s" repeatCount="indefinite"/>
      </circle>
    </g>
    ${renderKnightStand(p, {
      x: 422,
      y: 50,
      scale: 0.46,
      rimSide: "right",
      plantedSword: false,
      raisedArm: true,
      armAnim: smilTransform({ type: "rotate", values: "0 3 -12;-48 3 -12;-48 3 -12;0 3 -12;0 3 -12", keyTimes: "0;0.24;0.42;0.58;1", dur: "9s" }),
    })}
    ${renderCatSit(p, { x: 392, y: 50, scale: 0.48 })}
    `,
    lanternGlow
  );

  // 4. Climbing mossy stone steps
  out.steps = wrapStrip(
    p,
    "steps",
    "Journey Path: Climbing mossy stone steps",
    `
    <g fill="${p.midRidge}" stroke="${p.helmDark}" stroke-width="0.8">
      <rect x="330" y="46" width="38" height="8" rx="1"/>
      <rect x="366" y="40" width="38" height="14" rx="1"/>
      <rect x="402" y="34" width="38" height="20" rx="1"/>
      <rect x="438" y="28" width="46" height="26" rx="1"/>
      <rect x="482" y="36" width="36" height="18" rx="1"/>
      <rect x="516" y="44" width="36" height="10" rx="1"/>
    </g>
    <g>
      <animateMotion path="M260,50 L330,46 L366,40 L402,34 L438,28 L482,36 L516,44 L590,50" dur="12s" repeatCount="indefinite"/>
      ${renderKnightWalk(p, { x: 0, y: 0, scale: 0.42, cycleDur: "1.15s" })}
    </g>
    <g>
      <animateMotion path="M228,50 L330,46 L366,40 L402,34 L438,28 L482,36 L516,44 L558,50" dur="12s" repeatCount="indefinite"/>
      ${renderCatTrot(p, { x: 0, y: 0, scale: 0.45, cycleDur: "0.66s" })}
    </g>
    `
  );

  // 5. Reading a parchment map
  out.map = wrapStrip(
    p,
    "map",
    "Journey Path: Reading a parchment map",
    `
    ${renderKnightStand(p, { x: 408, y: 50, scale: 0.48, rimSide: "right", headTilt: 14, plantedSword: true })}
    <!-- Unrolling glowing map held in front -->
    <g transform="translate(426 26)">
      <rect x="0" y="0" width="14" height="14" rx="1.5" fill="#e6d6b5" stroke="${p.leatherDark}" stroke-width="0.9">
        <animate attributeName="width" values="6;18;18;6" keyTimes="0;0.25;0.78;1" dur="8s" repeatCount="indefinite"/>
      </rect>
      <path d="M3,5 Q7,2 11,6 T15,9" fill="none" stroke="#8a684a" stroke-width="0.8" opacity="0">
        <animate attributeName="opacity" values="0;0.85;0.85;0" keyTimes="0;0.25;0.78;1" dur="8s" repeatCount="indefinite"/>
      </path>
    </g>
    ${renderCatSit(p, { x: 452, y: 50, scale: 0.48, facing: -1 })}
    `
  );

  // 6. Resting & drinking from canteen
  out.canteen = wrapStrip(
    p,
    "canteen",
    "Journey Path: Resting and drinking from a canteen",
    `
    <ellipse cx="418" cy="48" rx="18" ry="8" fill="${p.midRidge}"/>
    ${renderKnightSit(p, {
      x: 416,
      y: 44,
      scale: 0.48,
      rimSide: "right",
      headAnim: smilTransform({ type: "rotate", values: "0 0 0;-18 0 0;-18 0 0;0 0 0;0 0 0", keyTimes: "0;0.32;0.56;0.76;1", keySplines: easeSplines(4), dur: "7.5s" }),
      frontArmContent: `<g>
        <animateTransform attributeName="transform" type="rotate" values="0 6 -38;-56 6 -38;-56 6 -38;0 6 -38;0 6 -38" keyTimes="0;0.30;0.56;0.78;1" keySplines="${easeSplines(4)}" calcMode="spline" dur="7.5s" repeatCount="indefinite"/>
        <path d="M5,-39 L15,-22 L10,-19 L2,-34 Z" fill="${p.helmMid}" stroke="${p.helmDark}" stroke-width="0.8"/>
        <ellipse cx="14" cy="-20" rx="3.4" ry="4.4" fill="${p.leather}" stroke="${p.leatherDark}" stroke-width="0.8"/>
      </g>`,
    })}
    ${renderCatSit(p, { x: 448, y: 50, scale: 0.48, facing: -1 })}
    `
  );

  // 7. Orange tabby cat playfully chasing a fluttering butterfly
  out.butterfly = wrapStrip(
    p,
    "butterfly",
    "Journey Path: Cat playfully chasing a fluttering butterfly",
    `
    <g>
      <animateMotion path="M260,30 Q360,12 460,32 T660,24 Q580,44 460,22 T260,30" dur="10s" repeatCount="indefinite"/>
      <ellipse cx="-3.5" cy="0" rx="3.8" ry="2.2" fill="#e6c373" opacity="0.9">
        <animate attributeName="ry" values="2.2;0.5;2.2" dur="0.28s" repeatCount="indefinite"/>
      </ellipse>
      <ellipse cx="3.5" cy="0" rx="3.8" ry="2.2" fill="#f7de9c" opacity="0.9">
        <animate attributeName="ry" values="2.2;0.5;2.2" dur="0.28s" repeatCount="indefinite"/>
      </ellipse>
    </g>
    <g>
      <animateTransform attributeName="transform" type="translate" values="300 50;560 50;300 50" keyTimes="0;0.5;1" keySplines="${easeSplines(2)}" calcMode="spline" dur="10s" repeatCount="indefinite"/>
      ${renderCatTrot(p, { x: 0, y: 0, scale: 0.56, cycleDur: "0.58s" })}
    </g>
    ${renderKnightStand(p, { x: 196, y: 50, scale: 0.46, rimSide: "right", plantedSword: true })}
    `
  );

  return out;
}
