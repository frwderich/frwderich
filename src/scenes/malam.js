// MALAM (18:00-05:00 WIB): Dark starry forest campfire (32s seamless loop).
// Storyboard:
//  0.0 -  4.8s : Knight rests against mossy log, shield & planted sword beside him,
//                cat curled breathing against his leg. Fire flickers softly with warm glow.
//  4.8 -  8.5s : LOG #1 — Reaches to woodpile, lifts a log, places it on fire (~6.4s);
//                flame flares high, burst of sparks erupts, whole-scene light swells & settles.
//  9.5 - 13.5s : Stokes fire twice with a wooden stick (small spark puff).
// 13.8 - 17.6s : LOG #2 — Lifts a second log & feeds the fire (~15.5s); flare + embers + glow.
// 18.2 - 22.8s : Looks up at starry sky; shooting star streaks overhead (~20s); owl blinks.
// 23.8 - 27.6s : LOG #3 — Feeds a third log (~25.5s); warm burst, rising smoke curl;
//                cat lifts head, ears twitch, settles back to sleep.
// 27.6 - 32.0s : Knight nods off calmly dozing against the log back into exact t=0 seam.

import { PALETTES } from "../core/palettes.js";
import { svgDoc, roundedClipDef, frameBorder, linearGrad, radialGrad, smilTransform, smilAnim, easeSplines } from "../core/svg.js";
import { renderKnightSit, drawKiteShield, drawSword } from "../rig/knight.js";
import { renderCatCurl } from "../rig/cat.js";
import { drawPine, drawStars, drawMote } from "./env.js";

const W = 840;
const H = 290;
const DUR = "32s";

export function buildMalam() {
  const p = PALETTES.malam;

  const defs = [
    roundedClipDef("clip-malam", W, H, 16),
    linearGrad("malam-sky", [
      { o: "0%", c: p.skyTop },
      { o: "48%", c: p.skyMid },
      { o: "100%", c: p.horizon },
    ]),
    radialGrad("malam-fire-ground", [
      { o: "0%", c: "#ff9b42", a: 0.48 },
      { o: "38%", c: "#c96228", a: 0.24 },
      { o: "72%", c: "#6e381e", a: 0.08 },
      { o: "100%", c: "#000000", a: 0 },
    ]),
    radialGrad("malam-fire-air", [
      { o: "0%", c: "#ffb357", a: 0.42 },
      { o: "42%", c: "#d96a29", a: 0.14 },
      { o: "100%", c: "#d96a29", a: 0 },
    ]),
    radialGrad("malam-moon-glow", [
      { o: "0%", c: "#e6edf7", a: 0.42 },
      { o: "40%", c: "#96add4", a: 0.12 },
      { o: "100%", c: "#96add4", a: 0 },
    ]),
    linearGrad("malam-flame-outer", [
      { o: "0%", c: "#ffbf5e" },
      { o: "55%", c: "#e87228" },
      { o: "100%", c: "#a83818" },
    ]),
    linearGrad("malam-flame-inner", [
      { o: "0%", c: "#fff3c4" },
      { o: "65%", c: "#ffbf57" },
      { o: "100%", c: "#e87c2c" },
    ]),
    linearGrad("malam-ground", [
      { o: "0%", c: "#182328" },
      { o: "100%", c: p.groundDark },
    ]),
  ].join("");

  // Shared flare envelope keyed precisely to the 3 firewood drops:
  //  #1 around t=0.20 (6.4s) | #2 around t=0.485 (15.5s) | #3 around t=0.795 (25.4s)
  const flareKeyTimes = "0;0.15;0.195;0.22;0.27;0.44;0.48;0.51;0.56;0.74;0.79;0.82;0.88;1";
  const lightSwellOp = smilAnim({
    attr: "opacity",
    values: "0.62;0.58;0.72;1.0;0.66;0.56;0.74;0.96;0.64;0.58;0.76;1.0;0.66;0.62",
    keyTimes: flareKeyTimes,
    keySplines: easeSplines(13),
    dur: DUR,
  });
  const flameFlareScale = smilTransform({
    type: "scale",
    values: "1 1;0.94 0.92;1.12 1.24;1.28 1.56;1.05 1.08;0.94 0.90;1.1 1.2;1.26 1.52;1.04 1.06;0.95 0.93;1.12 1.22;1.32 1.62;1.06 1.1;1 1",
    keyTimes: flareKeyTimes,
    keySplines: easeSplines(13),
    dur: DUR,
  });

  // Knight reaching arm choreography: 3 clear firewood placements + stick stoking!
  const reachKeyTimes = "0;0.14;0.165;0.195;0.225;0.26;0.31;0.34;0.36;0.38;0.40;0.43;0.455;0.485;0.515;0.55;0.73;0.76;0.79;0.82;0.86;1";
  const knightArm = `
    <g>
      <animateTransform attributeName="transform" type="rotate"
        values="0 6 -38;0 6 -38;48 6 -38;-32 6 -38;-46 6 -38;0 6 -38;0 6 -38;-26 6 -38;-14 6 -38;-28 6 -38;0 6 -38;0 6 -38;46 6 -38;-30 6 -38;-44 6 -38;0 6 -38;0 6 -38;48 6 -38;-34 6 -38;-48 6 -38;0 6 -38;0 6 -38"
        keyTimes="${reachKeyTimes}"
        keySplines="${easeSplines(21)}"
        calcMode="spline" dur="${DUR}" repeatCount="indefinite"/>
      <!-- Armored sleeve & gauntlet -->
      <path d="M5,-39 C14,-35 19,-26 20,-16 L13,-14 C12,-23 8,-30 1,-35 Z" fill="${p.helmMid}" stroke="${p.helmDark}" stroke-width="1"/>
      <path d="M13,-16 L20,-16 L19,-10 L13,-10 Z" fill="${p.leather}" stroke="${p.leatherDark}" stroke-width="0.9"/>
      <!-- Carried firewood log visible during the 3 lift-and-place beats! -->
      <g opacity="0">
        <animate attributeName="opacity"
          values="0;0;1;1;0;0;0;1;1;0;0;0;1;1;0;0"
          keyTimes="0;0.155;0.165;0.205;0.218;0.445;0.455;0.495;0.508;0.748;0.758;0.80;0.812;1"
          dur="${DUR}" repeatCount="indefinite"/>
        <rect x="8" y="-14" width="22" height="7" rx="3" fill="#5e3c28" stroke="#2d1a12" stroke-width="0.9"/>
        <ellipse cx="30" cy="-10.5" rx="2.2" ry="3.5" fill="#8f6344"/>
      </g>
      <!-- Stoking stick visible during stoke beat (9.5-13.5s) -->
      <line x1="16" y1="-13" x2="48" y2="-2" stroke="#6b452d" stroke-width="2.6" stroke-linecap="round" opacity="0">
        <animate attributeName="opacity" values="0;0;0.95;0.95;0;0" keyTimes="0;0.30;0.315;0.40;0.42;1" dur="${DUR}" repeatCount="indefinite"/>
      </line>
    </g>
  `;

  // Knight head gazes at fire -> looks up at stars (18.5-22.5s) -> nods off dozing (28-32s)
  const knightHeadAnim = smilTransform({
    type: "rotate",
    values: "10 0 0;4 0 0;10 0 0;2 0 0;8 0 0;-24 0 0;-22 0 0;6 0 0;15 0 0;10 0 0",
    keyTimes: "0;0.18;0.28;0.47;0.56;0.60;0.71;0.79;0.92;1",
    keySplines: easeSplines(9),
    dur: DUR,
  });

  // Cat lifts head curiously after Log #3 (~25.8s), ears twitch, then resettles warmly
  const catHeadLift = smilTransform({
    type: "translate",
    values: "0 0;0 0;0 -3.5;0 0;0 0;0 -4.5;0 -4;0 0;0 0",
    keyTimes: "0;0.20;0.23;0.27;0.78;0.82;0.86;0.90;1",
    keySplines: easeSplines(8),
    dur: DUR,
  });

  // Shooting star streaking across upper sky (around 19.5s - 21.5s)
  const shootingStar = `<g opacity="0">
    <animate attributeName="opacity" values="0;0;0.95;0.8;0;0" keyTimes="0;0.61;0.625;0.665;0.68;1" dur="${DUR}" repeatCount="indefinite"/>
    <animateTransform attributeName="transform" type="translate" values="0 0;0 0;210 68;210 68" keyTimes="0;0.61;0.675;1" dur="${DUR}" repeatCount="indefinite"/>
    <line x1="250" y1="34" x2="296" y2="50" stroke="#e8effa" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="296" cy="50" r="2.2" fill="#ffffff"/>
  </g>`;

  // Rising burst of sparks synced to fire flares + continuous embers
  let sparks = "";
  for (let i = 0; i < 14; i++) {
    const sx = 468 + ((i * 19) % 28) - 14;
    const dx = ((i * 13) % 34) - 17;
    const dy = -(78 + (i % 4) * 28);
    const dur = (3.8 + (i % 5) * 0.9).toFixed(1);
    const begin = ((i * 0.42) % 3.5).toFixed(2);
    sparks += `<circle cx="${sx}" cy="222" r="${i % 3 === 0 ? 1.9 : 1.3}" fill="${i % 2 === 0 ? "#ffd278" : "#ff8d3d"}" opacity="0">
      <animateTransform attributeName="transform" type="translate" values="0 0;${dx * 0.4} ${dy * 0.45};${dx} ${dy}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;0.95;0.65;0" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>
    </circle>`;
  }

  // Soft translucent rising smoke curls
  let smoke = "";
  for (let i = 0; i < 4; i++) {
    const begin = (i * 2.2).toFixed(1);
    smoke += `<ellipse cx="468" cy="196" rx="${9 + i * 2}" ry="${7 + i}" fill="#7f8da6" opacity="0">
      <animateTransform attributeName="transform" type="translate" values="0 0;${i % 2 === 0 ? 12 : -10} -58;${i % 2 === 0 ? 28 : -22} -118" dur="8.8s" begin="${begin}s" repeatCount="indefinite"/>
      <animate attributeName="rx" values="8;18;28" dur="8.8s" begin="${begin}s" repeatCount="indefinite"/>
      <animate attributeName="ry" values="7;14;20" dur="8.8s" begin="${begin}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;0.11;0.06;0" dur="8.8s" begin="${begin}s" repeatCount="indefinite"/>
    </ellipse>`;
  }

  // Distant owl perched in pine silhouette (calmly blinks!)
  const owl = `<g transform="translate(154 148)">
    <ellipse cx="0" cy="0" rx="5.5" ry="8" fill="#17202b"/>
    <path d="M-4,-6 L-5.5,-10.5 L-1.5,-7.5 M4,-6 L5.5,-10.5 L1.5,-7.5" fill="#17202b"/>
    <circle cx="-2.1" cy="-3.2" r="1.15" fill="#e6c373" opacity="0.85">
      <animate attributeName="opacity" values="0.85;0.85;0;0;0.85;0.85" keyTimes="0;0.61;0.625;0.64;0.655;1" dur="${DUR}" repeatCount="indefinite"/>
    </circle>
    <circle cx="2.1" cy="-3.2" r="1.15" fill="#e6c373" opacity="0.85">
      <animate attributeName="opacity" values="0.85;0.85;0;0;0.85;0.85" keyTimes="0;0.61;0.625;0.64;0.655;1" dur="${DUR}" repeatCount="indefinite"/>
    </circle>
  </g>`;

  // Drifting night fireflies across clearing
  const fireflies = [
    [224, 198, 0], [268, 174, 1.4], [588, 186, 2.2], [638, 206, 3.1], [678, 168, 0.8], [190, 212, 2.7],
  ].map(([fx, fy, b], i) =>
    drawMote({
      cx: fx,
      cy: fy,
      r: i % 2 === 0 ? 2.1 : 1.5,
      color: "#d9ed8a",
      dx: i % 2 === 0 ? 18 : -16,
      dy: -16,
      dur: `${6.4 + i * 0.7}s`,
      begin: `${b}s`,
      maxOpacity: 0.86,
    })
  ).join("");

  const body = `
  <g clip-path="url(#clip-malam)">
    <!-- Layer 1: Starry night sky -->
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#malam-sky)"/>
    ${drawStars(42, { w: W, maxH: 155, color: "#dce6f5" })}
    ${shootingStar}

    <!-- Quiet crescent moon -->
    <circle cx="146" cy="64" r="56" fill="url(#malam-moon-glow)"/>
    <path d="M146,42 A22,22 0 1,0 164,74 A18,18 0 1,1 146,42 Z" fill="${p.sunCore}" opacity="0.92"/>

    <!-- Layer 2: Far forest ridge & background pines -->
    <path d="M0,196 Q200,174 420,192 T840,184 L840,290 L0,290 Z" fill="${p.farRidge}"/>
    ${[42, 92, 196, 248, 304, 578, 628, 684, 742, 798].map((tx, i) =>
      drawPine(p, { x: tx, y: 204, h: 66 + (i % 3) * 18, color: p.treeBack, sway: i % 2 === 0, swayDur: `${9 + i}s` })
    ).join("")}

    <!-- Layer 3: Ground clearing + animated warm firelight radial pool -->
    <rect x="0" y="200" width="${W}" height="90" fill="url(#malam-ground)"/>
    <ellipse cx="468" cy="240" rx="220" ry="52" fill="url(#malam-fire-ground)">
      ${lightSwellOp}
    </ellipse>
    <circle cx="468" cy="212" r="165" fill="url(#malam-fire-air)">
      ${lightSwellOp}
    </circle>

    <!-- Layer 4: Framing foreground dark pines + perched owl -->
    ${drawPine(p, { x: 26, y: 248, h: 158, color: p.tree, rim: p.tabardHi })}
    ${drawPine(p, { x: 82, y: 234, h: 124, color: p.tree, rim: p.tabardHi, sway: true, swayDur: "10s" })}
    ${drawPine(p, { x: 148, y: 224, h: 98, color: "#152126", rim: "#ffaa5e" })}
    ${owl}
    ${drawPine(p, { x: 706, y: 228, h: 112, color: "#152126", rim: "#ffaa5e" })}
    ${drawPine(p, { x: 768, y: 240, h: 138, color: p.tree, rim: p.tabardHi, sway: true, swayDur: "11s" })}
    ${drawPine(p, { x: 822, y: 252, h: 162, color: p.tree })}

    <!-- Mossy fallen log behind knight -->
    <g transform="translate(278 214)">
      <rect x="0" y="0" width="118" height="28" rx="10" fill="#3a2a23" stroke="#1e1513" stroke-width="1"/>
      <path d="M6,2 Q48,-2 98,3 L96,10 Q48,6 8,9 Z" fill="#334538" opacity="0.72"/>
      <ellipse cx="114" cy="14" rx="7" ry="13" fill="#5e3e2c" stroke="#241712" stroke-width="1"/>
      <ellipse cx="114" cy="14" rx="3.8" ry="7" fill="#3b261c"/>
      <!-- Warm firelight rim along log end -->
      <path d="M119,4 C122,9 122,19 119,24" fill="none" stroke="${p.rim}" stroke-width="2" opacity="0.55">
        ${lightSwellOp}
      </path>
    </g>

    <!-- Woodpile on right side of knight (source of the 3 logs!) -->
    <g transform="translate(402 228)">
      <ellipse cx="0" cy="8" rx="18" ry="5" fill="${p.shadow}" opacity="0.6"/>
      <rect x="-14" y="0" width="24" height="7" rx="3" fill="#4f3323" stroke="#24150e" stroke-width="0.9"/>
      <rect x="-10" y="-6" width="22" height="7" rx="3" fill="#5e3d29" stroke="#24150e" stroke-width="0.9"/>
      <ellipse cx="10" cy="3.5" rx="2.5" ry="3.4" fill="#82593e"/>
      <ellipse cx="12" cy="-2.5" rx="2.5" ry="3.4" fill="#946848"/>
    </g>

    <!-- Ground shadows -->
    <ellipse cx="348" cy="246" rx="54" ry="6.5" fill="${p.shadow}" opacity="0.7"/>
    <ellipse cx="468" cy="246" rx="38" ry="6" fill="${p.shadow}" opacity="0.65"/>

    <!-- Planted sword & leaning kite shield beside knight -->
    ${drawSword(p, { x: 266, y: 204, rot: 2, scale: 1.0, gleam: true })}
    <ellipse cx="266" cy="246" rx="7" ry="2.2" fill="#212926"/>
    ${drawKiteShield(p, { x: 294, y: 224, rot: -10, scale: 0.98, rimOpacity: 0.55 })}

    <!-- Knight seated against log with 3 firewood drops, stoking, stargazing & dozing -->
    ${renderKnightSit(p, {
      x: 344,
      y: 235,
      scale: 1.08,
      rimSide: "right",
      headTilt: 10,
      headAnim: knightHeadAnim,
      frontArmContent: knightArm,
      fireRimOpacityAnim: lightSwellOp,
    })}

    <!-- Curled orange tabby cat warming against knight's leg -->
    ${renderCatCurl(p, { x: 392, y: 245, scale: 1.06, facing: 1, breathDur: "4.1s", headLiftAnim: catHeadLift })}

    <!-- Campfire ring, logs, smoke, layered licking flame & sparks -->
    ${smoke}
    <g transform="translate(468 238)">
      <!-- Stone ring -->
      ${[-22, -13, -4, 5, 14, 22].map((sx, i) =>
        `<ellipse cx="${sx}" cy="${i % 2 === 0 ? 4 : 5.5}" rx="6.2" ry="3.8" fill="${i % 2 === 0 ? "#4a4d57" : "#3a3e47"}" stroke="#1c1f26" stroke-width="0.9"/>`
      ).join("")}
      <!-- Crossed hearth logs -->
      <rect x="-18" y="-2" width="36" height="6" rx="2.5" transform="rotate(-14)" fill="#4d2f21" stroke="#21120c" stroke-width="0.9"/>
      <rect x="-18" y="-2" width="36" height="6" rx="2.5" transform="rotate(14)" fill="#5c3826" stroke="#21120c" stroke-width="0.9"/>
      <!-- Glowing ember bed -->
      <ellipse cx="0" cy="0" rx="14" ry="4.5" fill="#d95724" opacity="0.88"/>
      <!-- Layered flickering flames scaling cleanly with firewood flares -->
      <g>
        ${flameFlareScale}
        <path d="M-15,0 C-18,-14 -8,-22 -4,-34 C0,-26 4,-38 8,-44 C10,-30 18,-22 15,0 Z" fill="url(#malam-flame-outer)">
          <animate attributeName="d"
            values="M-15,0 C-18,-14 -8,-22 -4,-34 C0,-26 4,-38 8,-44 C10,-30 18,-22 15,0 Z;M-15,0 C-16,-16 -10,-26 -2,-40 C2,-28 6,-34 10,-38 C14,-24 18,-18 15,0 Z;M-15,0 C-19,-12 -6,-24 0,-42 C4,-30 8,-26 11,-34 C16,-22 17,-14 15,0 Z;M-15,0 C-18,-14 -8,-22 -4,-34 C0,-26 4,-38 8,-44 C10,-30 18,-22 15,0 Z"
            dur="1.15s" repeatCount="indefinite"/>
        </path>
        <path d="M-8,0 C-10,-10 -4,-18 0,-26 C4,-18 10,-10 8,0 Z" fill="url(#malam-flame-inner)">
          <animate attributeName="d"
            values="M-8,0 C-10,-10 -4,-18 0,-26 C4,-18 10,-10 8,0 Z;M-8,0 C-9,-12 -2,-20 2,-30 C6,-20 10,-12 8,0 Z;M-8,0 C-11,-9 -5,-16 -1,-24 C3,-16 9,-11 8,0 Z;M-8,0 C-10,-10 -4,-18 0,-26 C4,-18 10,-10 8,0 Z"
            dur="0.88s" repeatCount="indefinite"/>
        </path>
      </g>
    </g>

    ${sparks}
    ${fireflies}

    <!-- Subtle warm vignette frame tint pulsing lightly with fire -->
    <rect x="0" y="0" width="${W}" height="${H}" fill="#ff9e4a" opacity="0">
      <animate attributeName="opacity"
        values="0;0;0.04;0.08;0.01;0;0.03;0.07;0;0;0.04;0.09;0.01;0"
        keyTimes="${flareKeyTimes}" dur="${DUR}" repeatCount="indefinite"/>
    </rect>
  </g>
  ${frameBorder(W, H, p.panelBorder, 16, 1.5, 0.72)}`;

  return svgDoc({
    w: W,
    h: H,
    title: "Malam (18:00-05:00 WIB): Dark starry forest campfire — knight feeds three logs to the fire with flaring sparks and warm light swells, stokes embers, watches a shooting star, and dozes beside his sleeping orange tabby cat.",
    defs,
    body,
  });
}
