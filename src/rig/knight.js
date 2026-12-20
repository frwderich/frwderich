// Articulated medieval knight vector rig (painterly-flat silhouette style).
// Origin (0, 0) = ground contact point centered beneath knight's feet (standing)
// or sitting base (sitting). Default natural height ≈ 92 units (helm top y ≈ -92).

import { smilTransform, smilAnim, easeSplines } from "../core/svg.js";

/** Reusable kite shield shape centered around (0, 0), height ≈ 38 */
export function drawKiteShield(p, { x = 0, y = 0, rot = 0, scale = 1, rimOpacity = 0.65, anim = "" } = {}) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
    ${anim}
    <path d="M-12,-16 C-6,-20 6,-20 12,-16 C12,-2 9,11 0,21 C-9,11 -12,-2 -12,-16 Z" fill="${p.tabardDark}" stroke="${p.helmDark}" stroke-width="1.2"/>
    <path d="M-10,-14.5 C-5,-18 5,-18 10,-14.5 C10,-2 7.5,9.5 0,18.5 C-7.5,9.5 -10,-2 -10,-14.5 Z" fill="${p.tabard}"/>
    <path d="M-10,-14.5 C-4,-17.5 1,-17.5 1,-17 L1,17.2 C-6.5,9 -10,-2 -10,-14.5 Z" fill="${p.tabardHi}" opacity="0.28"/>
    <!-- Steel outer rim bevel & heraldic star-cross emblem -->
    <path d="M-12,-16 C-6,-20 6,-20 12,-16 C12,-2 9,11 0,21 C-9,11 -12,-2 -12,-16 Z" fill="none" stroke="${p.helmMid}" stroke-width="1.8"/>
    <path d="M-11.4,-15.5 C-5.5,-19.2 1,-19.2 3,-18.8" fill="none" stroke="${p.rim}" stroke-width="1.3" stroke-linecap="round" opacity="${rimOpacity}"/>
    <path d="M0,-9 L2.2,-2.2 L8.2,-1.5 L2.2,0.5 L0,10.5 L-2.2,0.5 L-8.2,-1.5 L-2.2,-2.2 Z" fill="${p.shieldTrim}" opacity="0.88"/>
    <path d="M0,-9 L0,10.5 L-2.2,0.5 L-8.2,-1.5 L-2.2,-2.2 Z" fill="${p.rim}" opacity="0.32"/>
  </g>`;
}

/** Reusable longsword with hilt at (0, 0), blade pointing +Y (length ≈ 44). */
export function drawSword(p, { x = 0, y = 0, rot = 0, scale = 1, gleam = false, anim = "" } = {}) {
  const gleamEl = gleam
    ? `<rect x="-2.2" y="4" width="4.4" height="10" fill="${p.rim}" opacity="0">
        <animate attributeName="y" values="2;32;32" keyTimes="0;0.35;1" dur="4.2s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0;0.65;0" keyTimes="0;0.18;0.36;1" dur="4.2s" repeatCount="indefinite"/>
      </rect>`
    : "";
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
    ${anim}
    <!-- Pommel & grip -->
    <circle cx="0" cy="-12.5" r="2.8" fill="${p.shieldTrim}" stroke="${p.helmDark}" stroke-width="0.9"/>
    <rect x="-1.6" y="-10" width="3.2" height="9.2" rx="0.8" fill="${p.leather}" stroke="${p.leatherDark}" stroke-width="0.8"/>
    <path d="M-1.5,-7 L1.5,-6 M-1.5,-4 L1.5,-3" stroke="${p.leatherDark}" stroke-width="0.7"/>
    <!-- Crossguard -->
    <path d="M-8.5,-1.5 C-4,-2.6 4,-2.6 8.5,-1.5 L7.8,1.2 C4,0.4 -4,0.4 -7.8,1.2 Z" fill="${p.shieldTrim}" stroke="${p.helmDark}" stroke-width="0.9"/>
    <!-- Blade -->
    <path d="M-2.7,0.8 L2.7,0.8 L1.8,37.5 L0,43 L-1.8,37.5 Z" fill="${p.bladeDark}" stroke="${p.helmDark}" stroke-width="0.8"/>
    <path d="M-2.2,1.2 L0,1.2 L0,41.8 L-1.4,37.2 Z" fill="${p.blade}"/>
    <line x1="0" y1="2" x2="0" y2="34" stroke="${p.helmDark}" stroke-width="0.6" opacity="0.45"/>
    ${gleamEl}
  </g>`;
}

/** Articulated great / bucket helm centered around neck pivot (0, 0), top ≈ -26 */
export function drawHelm(p, { headTilt = 6, rimSide = "right", breathMist = null, anim = "" } = {}) {
  const rimPath =
    rimSide === "left"
      ? `M-9.5,-22.5 C-11.5,-16 -11.5,-8 -10.5,-1.5`
      : `M9.5,-22.5 C11.5,-16 11.5,-8 10.5,-1.5`;
  const mistEl = breathMist
    ? `<g opacity="0">
        <ellipse cx="${rimSide === "left" ? -14 : 14}" cy="-7" rx="4" ry="2.2" fill="${p.mist}"/>
        <ellipse cx="${rimSide === "left" ? -18 : 18}" cy="-9" rx="2.6" ry="1.6" fill="${p.mist}" opacity="0.7"/>
        ${breathMist}
      </g>`
    : "";
  return `<g transform="rotate(${headTilt} 0 0)">
    ${anim}
    <!-- Neck chainmail gorget -->
    <path d="M-8,1 C-5,4 5,4 8,1 L7,-4 L-7,-4 Z" fill="${p.helmDark}"/>
    <!-- Cylindrical great helm silhouette -->
    <path d="M-10.5,-22 C-5,-26 5,-26 10.5,-22 C11.5,-14 11.5,-6 9.5,-1 C4,2 -4,2 -9.5,-1 C-11.5,-6 -11.5,-14 -10.5,-22 Z"
      fill="${p.helmMid}" stroke="${p.helmDark}" stroke-width="1.3"/>
    <!-- Vertical side shading -->
    <path d="M-10.2,-21 C-6,-24 0,-24.6 1,-24.6 L1,1.2 C-4,1.2 -8,0.2 -9.4,-1 C-11.2,-6 -11.2,-14 -10.2,-21 Z"
      fill="${p.helmLight}" opacity="${rimSide === "left" ? 0.42 : 0.16}"/>
    <path d="M1,-24.6 C5,-24.2 8.5,-23 10.2,-21 C11.2,-14 11.2,-6 9.4,-1 C7,0.4 4,1.2 1,1.2 Z"
      fill="${p.helmDark}" opacity="${rimSide === "left" ? 0.28 : 0.08}"/>
    <!-- Subtle brow cross reinforcement -->
    <path d="M-10.5,-11.2 L10.5,-11.2 M0,-24 L0,-0.5" stroke="${p.shieldTrim}" stroke-width="1.2" opacity="0.48"/>
    <!-- Narrow visor slit (bowed slightly downward for calm/melancholic feel) -->
    <path d="M-6.8,-10.2 L8.2,-9.2 L8.2,-7.1 L-6.8,-8.1 Z" fill="${p.helmDark}"/>
    <path d="M-5.2,-9.7 L7.2,-8.9" stroke="#10131f" stroke-width="0.8" opacity="0.7"/>
    <!-- Breathing pinhole dots -->
    <circle cx="3.8" cy="-4.8" r="0.65" fill="${p.helmDark}"/>
    <circle cx="6.2" cy="-4.4" r="0.65" fill="${p.helmDark}"/>
    <circle cx="4.8" cy="-2.6" r="0.65" fill="${p.helmDark}"/>
    <!-- Top rim sheen -->
    <path d="${rimPath}" fill="none" stroke="${p.rim}" stroke-width="1.7" stroke-linecap="round" opacity="0.78"/>
    ${mistEl}
  </g>`;
}

/**
 * Full 4-phase articulated walk cycle knight (contact -> down -> passing -> up).
 * Works cleanly inside a world-scrolling scene OR standalone journey dividers.
 */
export function renderKnightWalk(
  p,
  {
    x = 0,
    y = 0,
    scale = 1,
    facing = 1,
    cycleDur = "1.7s",
    rimSide = "right",
    pausedAnim = "",
    headTiltExtra = 0,
    carryShield = true,
    carrySword = true,
  } = {}
) {
  // Opposing leg & arm swing timings for organic walk
  const backLeg = smilTransform({
    type: "rotate",
    values: "-24 0 -30;2 0 -30;22 0 -30;-4 0 -30;-24 0 -30",
    keyTimes: "0;0.25;0.5;0.75;1",
    keySplines: easeSplines(4),
    dur: cycleDur,
  });
  const frontLeg = smilTransform({
    type: "rotate",
    values: "22 0 -30;-4 0 -30;-24 0 -30;2 0 -30;22 0 -30",
    keyTimes: "0;0.25;0.5;0.75;1",
    keySplines: easeSplines(4),
    dur: cycleDur,
  });
  const frontKnee = smilTransform({
    type: "rotate",
    values: "6 0 15;24 0 15;10 0 15;4 0 15;6 0 15",
    keyTimes: "0;0.25;0.5;0.75;1",
    keySplines: easeSplines(4),
    dur: cycleDur,
  });
  const backKnee = smilTransform({
    type: "rotate",
    values: "10 0 15;4 0 15;6 0 15;24 0 15;10 0 15",
    keyTimes: "0;0.25;0.5;0.75;1",
    keySplines: easeSplines(4),
    dur: cycleDur,
  });
  const bodyBob = smilTransform({
    type: "translate",
    values: "0 0;0 2.6;0 -1.2;0 2.4;0 0",
    keyTimes: "0;0.25;0.5;0.75;1",
    keySplines: easeSplines(4),
    dur: cycleDur,
  });
  const cloakWave = smilTransform({
    type: "rotate",
    values: "4 -8 -61;11 -8 -61;2 -8 -61;9 -8 -61;4 -8 -61",
    keyTimes: "0;0.25;0.5;0.75;1",
    keySplines: easeSplines(4),
    dur: cycleDur,
  });
  const tabardSway = smilTransform({
    type: "skewX",
    values: "3;-4;5;-3;3",
    keyTimes: "0;0.25;0.5;0.75;1",
    keySplines: easeSplines(4),
    dur: cycleDur,
  });
  const backArm = smilTransform({
    type: "rotate",
    values: "18 0 -58;-16 0 -58;18 0 -58",
    keyTimes: "0;0.5;1",
    keySplines: easeSplines(2),
    dur: cycleDur,
  });
  const frontArm = smilTransform({
    type: "rotate",
    values: "-14 0 -58;16 0 -58;-14 0 -58",
    keyTimes: "0;0.5;1",
    keySplines: easeSplines(2),
    dur: cycleDur,
  });
  const headNod = smilTransform({
    type: "rotate",
    values: "0 0 -64;3 0 -64;-1 0 -64;2.5 0 -64;0 0 -64",
    keyTimes: "0;0.25;0.5;0.75;1",
    keySplines: easeSplines(4),
    dur: cycleDur,
  });

  const swordEl = carrySword ? drawSword(p, { x: 6, y: -42, rot: -26, scale: 0.86 }) : "";
  const shieldEl = carryShield ? drawKiteShield(p, { x: -4, y: -44, rot: 4, scale: 0.88 }) : "";

  return `<g transform="translate(${x} ${y}) scale(${facing * scale} ${scale})">
    ${pausedAnim}
    <g>
      ${bodyBob}
      <!-- Back flowing travel cloak -->
      <g>
        ${cloakWave}
        <path d="M-8,-61 C-19,-47 -24,-28 -25,-12 C-17,-14 -10,-15 -4,-13 L-4,-58 Z" fill="${p.cloak}" stroke="${p.helmDark}" stroke-width="1"/>
        <path d="M-8,-61 C-16,-48 -20,-32 -21,-18" fill="none" stroke="${p.tabardHi}" stroke-width="1" opacity="0.22"/>
      </g>
      <!-- Back arm + sword -->
      <g>
        ${backArm}
        <path d="M-2,-58 C4,-54 7,-44 6,-34 L1,-33 C1,-42 -2,-49 -6,-53 Z" fill="${p.helmDark}"/>
        ${swordEl}
      </g>
      <!-- Back leg (thigh -> shin -> boot) -->
      <g>
        ${backLeg}
        <path d="M-5,-30 L4,-30 L3,-14 L-4,-14 Z" fill="${p.helmDark}"/>
        <g transform="translate(0 -30)">
          <g>
            ${backKnee}
            <path d="M-3.5,14 L3.5,14 L3,28 L-3,28 Z" fill="${p.helmDark}"/>
            <path d="M-4,26 L7,26 C8.5,27 8.5,30 6.5,30.5 L-4,30.5 Z" fill="${p.leatherDark}"/>
          </g>
        </g>
      </g>
      <!-- Front leg -->
      <g>
        ${frontLeg}
        <path d="M-5,-30 L5,-30 L4,-14 L-4,-14 Z" fill="${p.helmMid}" stroke="${p.helmDark}" stroke-width="1"/>
        <g transform="translate(0 -30)">
          <g>
            ${frontKnee}
            <path d="M-3.6,14 L3.6,14 L3.2,27.5 L-3.2,27.5 Z" fill="${p.helmMid}" stroke="${p.helmDark}" stroke-width="1"/>
            <path d="M-4,26 L8,26 C9.5,27 9.5,30 7,30.5 L-4,30.5 Z" fill="${p.leather}" stroke="${p.leatherDark}" stroke-width="0.9"/>
          </g>
        </g>
      </g>
      <!-- Torso & faded-blue tabard -->
      <path d="M-11,-61 C-6,-65 6,-65 11,-61 L10,-38 L-10,-38 Z" fill="${p.tabard}" stroke="${p.helmDark}" stroke-width="1.2"/>
      <path d="M-10,-60 C-5,-63 2,-63 4,-62 L2,-39 L-9,-39 Z" fill="${p.tabardHi}" opacity="0.24"/>
      <!-- Tabard skirt follow-through -->
      <g transform="translate(0 -38)">
        <g>
          ${tabardSway}
          <path d="M-10,0 L10,0 L11.5,19 C6,21 -6,21 -11.5,18.5 Z" fill="${p.tabard}" stroke="${p.helmDark}" stroke-width="1.1"/>
          <path d="M-1.5,2 L1.5,2 L1.5,19.5 L-1.5,19.5 Z" fill="${p.tabardDark}" opacity="0.35"/>
          <path d="M-8,16 L8,16.5" stroke="${p.shieldTrim}" stroke-width="1.1" opacity="0.5"/>
        </g>
      </g>
      <!-- Belt & small crest on chest -->
      <rect x="-10.5" y="-40.5" width="21" height="4" rx="1" fill="${p.leather}" stroke="${p.leatherDark}" stroke-width="0.9"/>
      <rect x="-2" y="-41" width="4" height="5" rx="0.6" fill="${p.shieldTrim}"/>
      <path d="M0,-57 L2,-52 L6,-51.5 L2,-50 L0,-44 L-2,-50 L-6,-51.5 L-2,-52 Z" fill="${p.shieldTrim}" opacity="0.82"/>
      <!-- Pauldron shoulder armor -->
      <path d="M-13,-59 C-13,-64 -5,-66 -1,-62 L-2,-53 C-6,-52 -11,-53 -13,-59 Z" fill="${p.helmMid}" stroke="${p.helmDark}" stroke-width="1"/>
      <path d="M13,-59 C13,-64 5,-66 1,-62 L2,-53 C6,-52 11,-53 13,-59 Z" fill="${p.helmMid}" stroke="${p.helmDark}" stroke-width="1"/>
      <!-- Head / Great Helm -->
      <g transform="translate(1 -64)">
        ${drawHelm(p, { headTilt: 7 + headTiltExtra, rimSide, anim: headNod })}
      </g>
      <!-- Front arm + kite shield -->
      <g>
        ${frontArm}
        <path d="M-1,-58 C4,-54 7,-45 5,-38 L0,-38 C0,-45 -2,-50 -6,-54 Z" fill="${p.helmMid}" stroke="${p.helmDark}" stroke-width="0.9"/>
        ${shieldEl}
      </g>
    </g>
  </g>`;
}

/**
 * Standing lonely knight (breathing, slight forward bow, cloak wave).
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
    cloakDur = "5.5s",
    extraBodyAnim = "",
    headAnim = "",
    armFrontExtra = "",
  } = {}
) {
  const breath = smilTransform({
    type: "translate",
    values: "0 0;0 1.4;0 0",
    keyTimes: "0;0.5;1",
    keySplines: easeSplines(2),
    dur: "4.6s",
  });
  const cloakWave = smilTransform({
    type: "rotate",
    values: "3 -9 -61;9 -9 -61;1 -9 -61;7 -9 -61;3 -9 -61",
    keyTimes: "0;0.28;0.58;0.82;1",
    keySplines: easeSplines(4),
    dur: cloakDur,
  });
  const sword = plantedSword
    ? drawSword(p, { x: 11, y: -42, rot: 3, scale: 0.96, gleam: true })
    : "";
  const shield = showShield
    ? drawKiteShield(p, { x: -12, y: -43, rot: -6, scale: 0.88 })
    : "";

  return `<g transform="translate(${x} ${y}) scale(${facing * scale} ${scale})">
    ${extraBodyAnim}
    <!-- Legs planted calmly -->
    <path d="M-8,-30 L-1,-30 L-2,-2 L-8,-2 Z" fill="${p.helmDark}"/>
    <path d="M-9,-3 L2,-3 C3,-1.5 2.5,0.5 0,0.8 L-9,0.8 Z" fill="${p.leatherDark}"/>
    <path d="M1,-30 L9,-30 L8,-2 L1,-2 Z" fill="${p.helmMid}" stroke="${p.helmDark}" stroke-width="1"/>
    <path d="M0,-3 L11,-3 C12,-1.5 11.5,0.5 9,0.8 L0,0.8 Z" fill="${p.leather}" stroke="${p.leatherDark}" stroke-width="0.9"/>
    <g>
      ${breath}
      <!-- Wind-rippled cloak -->
      <g>
        ${cloakWave}
        <path d="M-9,-61 C-21,-45 -27,-27 -27,-9 C-18,-12 -11,-12 -5,-11 L-4,-58 Z" fill="${p.cloak}" stroke="${p.helmDark}" stroke-width="1.1"/>
        <path d="M-9,-60 C-17,-47 -22,-31 -22,-15" fill="none" stroke="${p.rim}" stroke-width="1.1" opacity="0.24"/>
      </g>
      <!-- Torso & tabard -->
      <path d="M-11.5,-61 C-6,-65 6,-65 11.5,-61 L11,-21 C5,-18.5 -5,-18.5 -11,-21 Z" fill="${p.tabard}" stroke="${p.helmDark}" stroke-width="1.2"/>
      <path d="M-10,-60 C-5,-63 1,-63 3,-62 L1,-21 C-4,-20.5 -8,-21 -10,-22 Z" fill="${p.tabardHi}" opacity="0.22"/>
      <rect x="-11" y="-40.5" width="22" height="4" rx="1" fill="${p.leather}" stroke="${p.leatherDark}" stroke-width="0.9"/>
      <rect x="-2" y="-41" width="4" height="5" rx="0.6" fill="${p.shieldTrim}"/>
      <path d="M0,-57 L2,-52 L6,-51.5 L2,-50 L0,-44 L-2,-50 L-6,-51.5 L-2,-52 Z" fill="${p.shieldTrim}" opacity="0.86"/>
      <!-- Pauldrons -->
      <path d="M-13.5,-59 C-13.5,-64 -5,-66 -1,-62 L-2,-53 C-6,-52 -11,-53 -13.5,-59 Z" fill="${p.helmMid}" stroke="${p.helmDark}" stroke-width="1"/>
      <path d="M13.5,-59 C13.5,-64 5,-66 1,-62 L2,-53 C6,-52 11,-53 13.5,-59 Z" fill="${p.helmMid}" stroke="${p.helmDark}" stroke-width="1"/>
      <!-- Head -->
      <g transform="translate(1 -64)">
        ${drawHelm(p, { headTilt, rimSide, breathMist, anim: headAnim })}
      </g>
      <!-- Shield arm & resting sword arm -->
      ${shield}
      <g>
        ${armFrontExtra}
        <path d="M6,-57 C11,-53 13,-47 12,-42 L7,-42 C7,-46 5,-50 2,-54 Z" fill="${p.helmMid}" stroke="${p.helmDark}" stroke-width="0.9"/>
      </g>
    </g>
    ${sword}
  </g>`;
}

/**
 * Seated knight base for River (siang) and Campfire (malam).
 * Callers inject custom action overlays for arm/hand/head/prop choreography.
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
    backArmContent = "",
    legsLapSword = "",
    shieldSide = null,
    breathMist = null,
    fireRimOpacityAnim = "",
  } = {}
) {
  const defaultBreath = torsoAnim || smilTransform({
    type: "translate",
    values: "0 0;0 1.2;0 0",
    keyTimes: "0;0.5;1",
    keySplines: easeSplines(2),
    dur: "5s",
  });

  const fireRimEl = fireRimOpacityAnim
    ? `<path d="M9.5,-56 C13,-46 13,-30 11,-18" fill="none" stroke="${p.rim}" stroke-width="2.2" stroke-linecap="round" opacity="0.25">${fireRimOpacityAnim}</path>`
    : "";

  return `<g transform="translate(${x} ${y}) scale(${facing * scale} ${scale})">
    ${shieldSide ?? ""}
    <!-- Seated cloak draped behind -->
    <path d="M-12,-44 C-22,-32 -25,-12 -20,2 L-2,2 L-2,-42 Z" fill="${p.cloak}" stroke="${p.helmDark}" stroke-width="1.1"/>
    <!-- Seated legs bent forward -->
    <path d="M-2,-12 L19,-11 C24,-10 26,-6 25,-1 L16,2 L-2,2 Z" fill="${p.helmMid}" stroke="${p.helmDark}" stroke-width="1.1"/>
    <path d="M18,-9 L27,-2 C28.5,0 27.5,2 24,2.5 L15,2.5 L14,-7 Z" fill="${p.helmDark}"/>
    <path d="M19,0 L31,0.5 C32.5,2 32,4 28,4.2 L18,4.2 Z" fill="${p.leather}" stroke="${p.leatherDark}" stroke-width="0.9"/>
    ${legsLapSword}
    <g>
      ${defaultBreath}
      ${backArmContent}
      <!-- Torso / tabard -->
      <path d="M-11,-44 C-5,-48 6,-48 11,-43 L13,-10 C5,-7 -6,-7 -12,-10 Z" fill="${p.tabard}" stroke="${p.helmDark}" stroke-width="1.2"/>
      <path d="M-10,-43 C-4,-46 2,-46 4,-45 L4,-10 C-3,-9 -8,-10 -11,-11 Z" fill="${p.tabardHi}" opacity="0.22"/>
      <rect x="-11" y="-22" width="23" height="3.8" rx="1" fill="${p.leather}" stroke="${p.leatherDark}" stroke-width="0.9"/>
      <path d="M0,-39 L2,-34 L6,-33.5 L2,-32 L0,-26 L-2,-32 L-6,-33.5 L-2,-34 Z" fill="${p.shieldTrim}" opacity="0.82"/>
      ${fireRimEl}
      <!-- Pauldrons -->
      <path d="M-13,-42 C-13,-47 -5,-49 -1,-45 L-2,-36 C-6,-35 -11,-36 -13,-42 Z" fill="${p.helmMid}" stroke="${p.helmDark}" stroke-width="1"/>
      <path d="M13,-42 C13,-47 5,-49 1,-45 L2,-36 C6,-35 11,-36 13,-42 Z" fill="${p.helmMid}" stroke="${p.helmDark}" stroke-width="1"/>
      <!-- Great Helm -->
      <g transform="translate(2 -47)">
        ${drawHelm(p, { headTilt, rimSide, breathMist, anim: headAnim })}
      </g>
      ${frontArmContent || `<path d="M7,-40 C13,-34 15,-22 14,-13 L8,-13 C8,-22 6,-30 2,-36 Z" fill="${p.helmMid}" stroke="${p.helmDark}" stroke-width="1"/>`}
    </g>
  </g>`;
}
