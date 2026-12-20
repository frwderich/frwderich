// Pixel-art medieval knight rig (crisp integer sprite grid, origin 0,0 = ground under feet).
// Natural standing height ≈ 30 logical pixels (helm top y ≈ -30).
// Every animation uses strict validated SMIL (frameCycle discrete frames or exact keyTimes).

import { pxSprite, pxRect } from "../core/pixel.js";
import { frameCycle, smilAnim, smilTransform } from "../core/svg.js";

function knightPal(p) {
  return {
    K: p.helmDark,    // dark steel / outline
    M: p.helmMid,     // mid steel
    L: p.helmLight,   // light steel
    R: p.rim,         // warm rim highlight
    D: p.tabardDark,  // dark tabard
    T: p.tabard,      // faded-blue tabard
    H: p.tabardHi,    // tabard highlight
    C: p.cloak,       // travel cloak
    G: p.shieldTrim,  // gold trim / emblem
    B: p.leather,     // leather belt / boot
    b: p.leatherDark, // dark leather
    S: p.blade,       // sword steel
    s: p.bladeDark,   // sword shade
    v: "#10131f",     // visor abyss
  };
}

/** Pixel kite shield centered around (0, 0), ≈ 9×13 px. */
export function drawKiteShield(p, { x = 0, y = 0, scale = 1, rot = 0, anim = "" } = {}) {
  const pal = knightPal(p);
  const grid = [
    ".KMMMMMK.",
    "KMRTTTMMK",
    "KMDTGTGKM",
    "KMTTGGTTM",
    "KMDTGTGKM",
    ".KMDTGDM.",
    ".KMDTTDK.",
    "..KMDMK..",
    "..KMDMK..",
    "...KMK...",
    "....K....",
  ];
  const tx = `translate(${Math.round(x)} ${Math.round(y)})${rot ? ` rotate(${rot})` : ""}${scale !== 1 ? ` scale(${scale})` : ""}`;
  return `<g transform="${tx}">${anim}${pxSprite(grid, pal, { x: -4, y: -5 })}</g>`;
}

/** Pixel longsword with hilt at (0, 0), blade pointing +Y (length ≈ 16 px). */
export function drawSword(p, { x = 0, y = 0, scale = 1, rot = 0, gleam = false, anim = "" } = {}) {
  const pal = knightPal(p);
  const grid = [
    "..G..",
    "..B..",
    "..b..",
    "GGGGG",
    ".KsS.",
    ".KsS.",
    ".KsS.",
    ".KsS.",
    ".KsS.",
    ".KsS.",
    ".KsS.",
    ".KsS.",
    ".KsS.",
    ".KsS.",
    "..S..",
    "..K..",
  ];
  const gleamEl = gleam
    ? `<rect x="-1" y="1" width="2" height="3" fill="${p.rim}" opacity="0">
        ${smilAnim({ attr: "y", values: "1;11;11;1", keyTimes: "0;0.34;0.36;1", dur: "4.2s" })}
        ${smilAnim({ attr: "opacity", values: "0;0.9;0;0", keyTimes: "0;0.18;0.36;1", dur: "4.2s" })}
      </rect>`
    : "";
  const tx = `translate(${Math.round(x)} ${Math.round(y)})${rot ? ` rotate(${rot})` : ""}${scale !== 1 ? ` scale(${scale})` : ""}`;
  return `<g transform="${tx}">${anim}${pxSprite(grid, pal, { x: -2, y: -3 })}${gleamEl}</g>`;
}

/** Pixel great helm centered around neck pivot (0, 0), top ≈ -9. */
export function drawHelm(p, { rimSide = "right", headShiftY = 0, headTilt = 0, anim = "" } = {}) {
  const pal = knightPal(p);
  const gridRight = [
    "..KMMMMMR.",
    ".KLLMMMMLR",
    ".KLLMGMMMR",
    ".KMMMGMMMR",
    ".KvvvGvvvR",
    ".KMMMGMMMR",
    ".KMLbMbMKR",
    "..KMMMMMK.",
  ];
  const gridLeft = [
    ".RMMMMMK..",
    "RLLMMMMMK.",
    "RLLMGMMMK.",
    "RMMMGMMMK.",
    "RvvvGvvvK.",
    "RMMMGMMMK.",
    "RMLbMbMKK.",
    ".KMMMMMK..",
  ];
  const grid = rimSide === "left" ? gridLeft : gridRight;
  return `<g transform="translate(0 ${Math.round(headShiftY)})"><g transform="rotate(${headTilt} 0 0)">${anim}${pxSprite(grid, pal, { x: -5, y: -8 })}</g></g>`;
}

/**
 * True 4-frame discrete pixel walk cycle (contact -> down -> passing -> up).
 * Origin (0,0) = ground contact point under knight's feet.
 */
export function renderKnightWalk(
  p,
  {
    x = 0,
    y = 0,
    scale = 1,
    facing = 1,
    cycleDur = "1.2s",
    rimSide = "right",
    carryShield = true,
    carrySword = true,
    extraAnim = "",
  } = {}
) {
  const pal = knightPal(p);

  const helm = (dy, xOff = 0) =>
    rimSide === "left"
      ? { rows: [
          ".......RMMMMMK..",
          "......RLLMMMMMK.",
          "......RLLMGMMMK.",
          "......RMMMGMMMK.",
          "......RvvvGvvvK.",
          "......RMMMGMMMK.",
          "......RMLbMbMKK.",
          ".......KMMMMMK..",
        ], dy, xOff }
      : { rows: [
          ".......KMMMMMR..",
          "......KLLMMMMLR.",
          "......KLLMGMMMR.",
          "......KMMMGMMMR.",
          "......KvvvGvvvR.",
          "......KMMMGMMMR.",
          "......KMLbMbMKR.",
          ".......KMMMMMK..",
        ], dy, xOff };

  const makeFrame = (bobY, cloakWave, legFrame) => {
    const body = [];
    // Helm (8 rows)
    const h = helm(bobY);
    for (const r of h.rows) body.push(r);
    // Shoulders & Torso (7 rows)
    const c1 = cloakWave === 0 ? "..CC" : cloakWave === 1 ? ".CCC" : "...C";
    const c2 = cloakWave === 0 ? ".CCC" : cloakWave === 1 ? "CCCC" : "..CC";
    const c3 = cloakWave === 0 ? "CCCC" : cloakWave === 1 ? "CCC." : ".CCC";
    const c4 = cloakWave === 0 ? "CCC." : cloakWave === 1 ? "CC.." : ".CCC";
    body.push(`....${c1.slice(2)}KMMTTHMMK`);
    body.push(`...${c2.slice(1)}KMMTGGTMMK`);
    body.push(`..${c3.slice(0, 3)}KMMTTGGTTK`);
    body.push(`..${c4.slice(0, 3)}KDTTHGTTDK`);
    body.push(`.${c3.slice(0, 4)}KBBBBgBBBK`);
    body.push(`.${c2.slice(0, 4)}KDTTHGTTDK`);
    body.push(`..${c4.slice(0, 3)}KDTTHHTTDK`);
    body.push(`..${c3.slice(0, 3)}KDTTTTTTDK`);
    // Legs + boots (7 rows)
    if (legFrame === 0) {
      // Wide contact stride
      body.push(".....KMMK..KMMK.");
      body.push("....KMMK....KMMK");
      body.push("...KMMK.....KMMK");
      body.push("...KbbK.....KBBK");
      body.push("..KbbbK.....KBBK");
      body.push("..KbbbKK....KBBB");
      body.push("............KKKK");
    } else if (legFrame === 1) {
      // Down weight shift
      body.push(".....KMMK.KMMK..");
      body.push(".....KMMK.KMMK..");
      body.push("....KMMK...KMMK.");
      body.push("....KbbK...KBBK.");
      body.push("....KbbbK..KBBK.");
      body.push("....KbbbK..KBBBK");
      body.push("............KKKK");
    } else if (legFrame === 2) {
      // Passing mid-stride
      body.push("......KMMMMMK...");
      body.push("......KMMMMMK...");
      body.push("......KMMKMMK...");
      body.push("......KbbKBBK...");
      body.push("......KbbbBBK...");
      body.push("......KbbKBBBK..");
      body.push("..........KKKK..");
    } else {
      // Opposite stride up
      body.push(".....KMMK..KMMK.");
      body.push("....KMMK....KMMK");
      body.push("...KMMK.....KMMK");
      body.push("...KBBK.....KbbK");
      body.push("...KBBBK...KbbbK");
      body.push("...KBBBK...KbbbK");
      body.push("...KKKK.........");
    }
    const offsetY = -body.length + (bobY ? 1 : 0);
    const shield = carryShield
      ? drawKiteShield(p, { x: legFrame % 2 === 0 ? -3 : -2, y: -15 + (bobY ? 1 : 0), scale: 0.9 })
      : "";
    const sword = carrySword
      ? drawSword(p, { x: 5, y: -13 + (bobY ? 1 : 0), rot: legFrame === 0 ? -18 : legFrame === 2 ? -6 : 12, scale: 0.78 })
      : "";
    return `${sword}${pxSprite(body, pal, { x: -10, y: offsetY })}${shield}`;
  };

  const frames = [
    makeFrame(0, 0, 0),
    makeFrame(1, 1, 1),
    makeFrame(0, 2, 2),
    makeFrame(1, 1, 3),
  ];

  return `<g transform="translate(${Math.round(x)} ${Math.round(y)}) scale(${facing * scale} ${scale})">
    ${extraAnim}
    ${frameCycle(frames, { dur: cycleDur })}
  </g>`;
}

/**
 * Standing lonely knight (2-frame gentle breath + cloak ripple + optional breath mist & arm raise).
 * Origin (0,0) = ground contact beneath boots.
 */
export function renderKnightStand(
  p,
  {
    x = 0,
    y = 0,
    scale = 1,
    facing = 1,
    rimSide = "left",
    headTilt = 8,
    breathMist = null,
    plantedSword = true,
    showShield = true,
    cloakDur = "1.8s",
    raisedArm = false,
    extraAnim = "",
    extraBodyAnim = "",
    headAnim = "",
    armAnim = "",
    armFrontExtra = "",
  } = {}
) {
  const pal = knightPal(p);

  const legs = [
    "......KMMK.KMMK.",
    "......KMMK.KMMK.",
    "......KMMK.KMMK.",
    "......KMMK.KMMK.",
    "......KbbK.KBBK.",
    "......Kbbb.KBBBK",
    "......KKKK.KKKK.",
  ];

  const makeTorso = (cloakState) => {
    const c = cloakState === 0
      ? ["..CC", ".CCC", "CCCC", "CCCC", "CCC.", "CCC.", "..CC", "..CC"]
      : [".CCC", "CCCC", "CCC.", "CCCC", "CCCC", ".CCC", "..CC", "..CC"];
    const rows = [
      `${c[0]}KMMTTHMMK`,
      `${c[1]}KMMTGGTMMK`,
      `${c[2]}KMMTTGGTTK`,
      `${c[3]}KDTTHGTTDK`,
      `${c[4]}KBBBBgBBBK`,
      `${c[5]}KDTTHGTTDK`,
      `${c[6]}KDTTHHTTDK`,
      `${c[7]}KDTTTTTTDK`,
    ];
    return pxSprite(rows, pal, { x: -10, y: -15 });
  };

  const cloakF0 = makeTorso(0);
  const cloakF1 = makeTorso(1);

  const mistEl = breathMist
    ? `<g opacity="0">
        ${pxRect(rimSide === "left" ? -9 : 6, -20, 2, 1, p.mist)}
        ${pxRect(rimSide === "left" ? -11 : 8, -21, 1, 1, p.mist)}
        ${breathMist}
      </g>`
    : "";

  const sword = plantedSword
    ? drawSword(p, { x: 6, y: -14, rot: 2, scale: 0.9, gleam: true })
    : "";
  const shield = showShield
    ? drawKiteShield(p, { x: -5, y: -14, scale: 0.9 })
    : "";

  // Optional animated right arm (used for lighting roadside lantern!)
  const frontArm = raisedArm || armAnim || armFrontExtra
    ? `<g>${armAnim || armFrontExtra}${pxRect(3, -15, 2, 6, p.helmMid)}${pxRect(3, -9, 2, 2, p.leather)}</g>`
    : "";

  const upperBody = `
    <g>
      ${smilTransform({
        type: "translate",
        values: "0 0;0 1;0 0",
        keyTimes: "0;0.5;1",
        calcMode: "discrete",
        dur: "3.2s",
      })}
      ${frameCycle([cloakF0, cloakF1], { dur: cloakDur })}
      <g transform="translate(0 -15)">
        ${drawHelm(p, { rimSide, headTilt, anim: headAnim })}
        ${mistEl}
      </g>
      ${shield}
      ${frontArm}
    </g>`;

  return `<g transform="translate(${Math.round(x)} ${Math.round(y)}) scale(${facing * scale} ${scale})">
    ${extraAnim || extraBodyAnim}
    ${pxSprite(legs, pal, { x: -10, y: -7 })}
    ${upperBody}
    ${sword}
  </g>`;
}

/**
 * Seated knight base for River (siang), Campfire (malam), Canteen divider, and Tavern.
 * Origin (0,0) = base seat contact.
 */
export function renderKnightSit(
  p,
  {
    x = 0,
    y = 0,
    scale = 1,
    facing = 1,
    rimSide = "right",
    headTilt = 10,
    headAnim = "",
    torsoAnim = "",
    frontArmContent = "",
    legsLapSword = "",
    fireRimOpacityAnim = "",
  } = {}
) {
  const pal = knightPal(p);

  const seatAndLegs = [
    "...CCC...........",
    "..CCCCKMMTTHMMK..",
    ".CCCCKMMTGGTMMK..",
    ".CCCCKMMTTGGTTK..",
    ".CCCCKDTTHGTTDK..",
    ".CCCCKBBBBgBBBK..",
    ".CCCCKDTTTTTTDK..",
    "..CCCKMMMMMMMMMK.",
    "...CCKMMMMMKKKKK.",
    "....CKMMK..KBBBK.",
    "...........KKKKK.",
  ];

  // We render lower cloak/legs statically and animate torso+head cleanly
  const lower = [
    "..CCCKMMMMMMMMMK.",
    "...CCKMMMMMKKKKK.",
    "....CKMMK..KBBBK.",
    "...........KKKKK.",
  ];
  const torso = [
    "...CCC...........",
    "..CCCCKMMTTHMMK..",
    ".CCCCKMMTGGTMMK..",
    ".CCCCKMMTTGGTTK..",
    ".CCCCKDTTHGTTDK..",
    ".CCCCKBBBBgBBBK..",
    ".CCCCKDTTTTTTDK..",
  ];

  const defaultBreath = torsoAnim || smilTransform({
    type: "translate",
    values: "0 0;0 1;0 0",
    keyTimes: "0;0.5;1",
    calcMode: "discrete",
    dur: "4s",
  });

  const fireRim = fireRimOpacityAnim
    ? `<g opacity="0.3">${fireRimOpacityAnim}${pxRect(5, -13, 1, 9, p.rim)}${pxRect(4, -21, 1, 6, p.rim)}</g>`
    : "";

  const defaultArm = `<g>${pxRect(3, -12, 3, 5, p.helmMid)}${pxRect(4, -7, 2, 2, p.leather)}</g>`;

  return `<g transform="translate(${Math.round(x)} ${Math.round(y)}) scale(${facing * scale} ${scale})">
    ${pxSprite(lower, pal, { x: -10, y: -4 })}
    ${legsLapSword}
    <g>
      ${defaultBreath}
      ${pxSprite(torso, pal, { x: -10, y: -13 })}
      ${fireRim}
      <g transform="translate(0 -13)">
        ${drawHelm(p, { rimSide, headTilt, anim: headAnim })}
      </g>
      ${frontArmContent || defaultArm}
    </g>
  </g>`;
}
