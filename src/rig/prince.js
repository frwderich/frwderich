// Original Little Prince silhouette rig. The scarf is the sole warm character accent.
import { pxRect, pxCircle, pxSprite } from "../core/pixel.js";
import { frameCycle, smilTransform } from "../core/svg.js";

function princeColors(p) {
  return { I: p.helmDark, H: p.helmLight, S: p.accent };
}

const HEAD = [
  "...I.I.I....",
  "..IIIIIIII..",
  ".IIIIIIIIII.",
  ".IIIIIIIIII.",
  "..IIIIIIII..",
  "...IIIIII...",
];

const TORSO = [
  "...IIIIII...",
  "..IIIIIIII..",
  "..IIIIIIII..",
  "..IIIIIIII..",
  "...IIIIII...",
  "....IIII....",
];

const LEGS = [
  "...II..II...",
  "...II..II...",
  "...II..II...",
  "..III..III..",
  "..III..III..",
  ".IIII..IIII.",
];

const SIT_LEGS = [
  "..IIIIII....",
  ".IIIIIIII...",
  ".III..IIII..",
  "..II...IIII.",
  "..III..IIIII.",
];

const CAPE_FRAMES = [
  ["....III", "...IIII", "..IIIII", ".IIIIII", "IIIIII.", "IIIIII..", "IIIIII...", "IIIII....", "IIII.....", "III......", "II.......", "I........"],
  ["....III", "...IIII", "..IIIII", ".IIIIII", "IIIIII..", "IIIIII...", "IIIII....", "IIII.....", "III......", "II.......", "I........", "........."],
  ["....III", "...IIII", "..IIIII", ".IIIIII", "IIIIII...", "IIIII....", "IIII.....", "III......", "II.......", "I........", ".........", "........."],
];

const SCARF_FRAMES = [
  ["...............SSSS", "............SSS....", ".........SSS.......", ".....SSS...........", "SSSS..............."],
  ["...............SSSS", ".............SS....", "..........SS.......", ".......SS..........", "..SSSS............."],
  ["...............SSSS", "............SSS....", "........SS.........", "....SSS............", "SS................."],
];

function drawCrown(p) {
  const silver = p.helmLight;
  return [
    pxRect(-3, -31, 7, 1, silver),
    pxRect(-3, -33, 1, 2, silver),
    pxRect(0, -34, 1, 3, silver),
    pxRect(3, -33, 1, 2, silver),
  ].join("");
}

function drawScabbard(p, { x = 5, y = -22 } = {}) {
  return `<g transform="translate(${x} ${y}) rotate(32)">
    ${pxRect(-1, -1, 4, 16, p.helmDark)}
    ${pxRect(0, 1, 1, 11, p.helmMid)}
    ${pxRect(-2, 11, 6, 2, p.helmDark)}
  </g>`;
}

function drawHeadAndBody(p, { headAnim = "", torsoAnim = "", sitting = false, includeLegs = true } = {}) {
  const pal = princeColors(p);
  const legs = sitting ? SIT_LEGS : LEGS;
  const legY = sitting ? -6 : -6;
  const body = pxSprite(TORSO, pal, { x: -5, y: -24 });
  const head = pxSprite(HEAD, pal, { x: -6, y: -31 });
  const feet = pxSprite(legs, pal, { x: sitting ? -7 : -6, y: legY });
  return `<g>
    ${torsoAnim}
    ${drawScabbard(p)}
    ${pxRect(-7, -21, 2, 7, p.helmDark)}
    ${pxRect(5, -21, 2, 7, p.helmDark)}
    ${body}
    <g>${headAnim}${head}${drawCrown(p)}</g>
    ${includeLegs ? feet : ""}
  </g>`;
}

function scarfCycle(p, { dur = "1.8s", sitting = false } = {}) {
  const pal = princeColors(p);
  const frames = SCARF_FRAMES.map((rows) =>
    pxSprite(rows, pal, { x: sitting ? -26 : -30, y: sitting ? -26 : -27 })
  );
  return `<g>${pxRect(-8, -26, 4, 2, p.accent)}${frameCycle(frames, { dur })}</g>`;
}

export function drawBuckler(p, { x = 0, y = 0, scale = 1, rot = 0, anim = "" } = {}) {
  const r = Math.max(3, Math.round(4 * scale));
  return `<g transform="translate(${x} ${y}) rotate(${rot})">
    <g>${anim}
      ${pxCircle(0, 0, r, p.helmDark)}
      ${pxCircle(0, 0, Math.max(2, r - 1), p.helmMid)}
      ${pxRect(-1, -1, 3, 3, p.helmDark)}
      ${pxRect(0, 0, 1, 1, p.helmLight)}
    </g>
  </g>`;
}

export function drawPrinceBlade(p, { x = 0, y = 0, scale = 1, rot = 0, gleam = false, anim = "" } = {}) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
    <g>${anim}
      ${pxRect(-1, -10, 3, 10, p.helmLight)}
      ${pxRect(0, -9, 1, 8, p.helmMid)}
      ${pxRect(-3, 0, 7, 2, p.helmDark)}
      ${pxRect(-1, 2, 3, 5, p.helmDark)}
      ${gleam ? pxRect(1, -8, 1, 3, p.textPrimary) : ""}
    </g>
  </g>`;
}

function bodyFrame(p, { capeFrame = 0, includeCape = true, headAnim = "", torsoAnim = "", sitting = false, includeLegs = true, arm = "" } = {}) {
  const pal = princeColors(p);
  const cape = includeCape ? pxSprite(CAPE_FRAMES[capeFrame], pal, { x: -14, y: -27 }) : "";
  return `${cape}${drawHeadAndBody(p, { headAnim, torsoAnim, sitting, includeLegs })}${arm}`;
}

export function renderPrinceWalk(p, { x = 0, y = 0, scale = 1, facing = 1, cycleDur = "1.2s", extraAnim = "" } = {}) {
  const pal = princeColors(p);
  const feet = [
    ["..III....III..", ".IIII....IIII.", "...II....II...", "...II....II...", "..III....III..", ".IIII....IIII."],
    ["...II..II.....", "...II..III....", "..III...III...", ".IIII....II...", ".IIII...III...", "..III..IIII..."],
    ["....IIII......", "...IIIII......", ".....III......", "...II.II......", "..III.III.....", ".IIII..IIII..."],
    [".....II..II...", "....III..II...", "...III...III..", "...II....IIII.", "...III...IIII.", "..IIII..III..."],
  ].map((rows) => pxSprite(rows, pal, { x: -7, y: -6 }));
  const cape = frameCycle(CAPE_FRAMES.map((rows) => pxSprite(rows, pal, { x: -14, y: -27 })), { dur: "1.6s" });
  const scarf = scarfCycle(p, { dur: "0.9s" });
  const upper = bodyFrame(p, { capeFrame: 0, includeCape: false, includeLegs: false });
  return `<g transform="translate(${Math.round(x)} ${Math.round(y)}) scale(${facing * scale} ${scale})">
    ${extraAnim}
    ${scarf}
    ${cape}
    ${upper}
    ${frameCycle(feet, { dur: cycleDur })}
  </g>`;
}

export function renderPrinceStand(
  p,
  { x = 0, y = 0, scale = 1, facing = 1, headAnim = "", torsoAnim = "", armAnim = "", cloakDur = "2.4s", extraAnim = "" } = {}
) {
  const arm = armAnim ? `<g>${armAnim}${pxRect(4, -16, 2, 6, p.helmDark)}${pxRect(4, -10, 2, 2, p.helmDark)}</g>` : "";
  const body = frameCycle(
    CAPE_FRAMES.map((_, i) => bodyFrame(p, { capeFrame: i, headAnim, torsoAnim, arm })),
    { dur: cloakDur }
  );
  return `<g transform="translate(${Math.round(x)} ${Math.round(y)}) scale(${facing * scale} ${scale})">
    ${extraAnim}
    ${scarfCycle(p, { dur: cloakDur })}
    ${body}
  </g>`;
}

export function renderPrinceSit(
  p,
  { x = 0, y = 0, scale = 1, facing = 1, headAnim = "", torsoAnim = "", armAnim = "", frontArmContent = "", scarfDur = "2.6s" } = {}
) {
  const arm = frontArmContent || (armAnim
    ? `<g>${armAnim}${pxRect(4, -16, 2, 6, p.helmDark)}${pxRect(4, -10, 2, 2, p.helmDark)}</g>`
    : `${pxRect(4, -16, 2, 6, p.helmDark)}${pxRect(4, -10, 2, 2, p.helmDark)}`);
  return `<g transform="translate(${Math.round(x)} ${Math.round(y)}) scale(${facing * scale} ${scale})">
    ${scarfCycle(p, { dur: scarfDur, sitting: true })}
    ${bodyFrame(p, { capeFrame: 0, headAnim, torsoAnim, sitting: true, arm })}
  </g>`;
}
