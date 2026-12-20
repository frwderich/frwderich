// SIANG (10:00-15:00 WIB): Quiet river bank (28s seamless loop).
// Storyboard:
//  0.0 -  4.0s : Knight sits calmly on mossy boulder gazing at the river; shield leans beside him.
//  4.0 -  9.5s : Picks up a pebble, tosses it into river (6.2s); concentric ripples bloom;
//                cat's head smoothly tracks the pebble arc and splash ripple.
//  9.5 - 16.0s : Raises sword horizontally & polishes blade with cloth strokes (steel gleam);
//                cat paws curiously at a floating leaf and tracks a drifting blue dragonfly.
// 16.0 - 22.0s : Lays sword across knees calmly watching shimmering water.
// 22.0 - 28.0s : Sighs softly (shoulders drop, helm tilts down), cat blinks & settles to t=0.

import { PALETTES } from "../core/palettes.js";
import { svgDoc, roundedClipDef, frameBorder, linearGrad, smilTransform, smilAnim, easeSplines } from "../core/svg.js";
import { renderKnightSit, drawKiteShield, drawSword } from "../rig/knight.js";
import { renderCatSit } from "../rig/cat.js";
import { drawCloud, drawPine, drawGrassCluster, drawMote, drawLightShafts } from "./env.js";

const W = 840;
const H = 290;
const DUR = "28s";

export function buildSiang() {
  const p = PALETTES.siang;

  const defs = [
    roundedClipDef("clip-siang", W, H, 16),
    linearGrad("siang-sky", [
      { o: "0%", c: p.skyTop },
      { o: "48%", c: p.skyMid },
      { o: "82%", c: p.skyLow },
      { o: "100%", c: p.horizon },
    ]),
    linearGrad("siang-water", [
      { o: "0%", c: "#7ca2b8" },
      { o: "45%", c: p.water },
      { o: "100%", c: "#3f657d" },
    ]),
    linearGrad("siang-bank", [
      { o: "0%", c: p.nearRidge },
      { o: "55%", c: p.ground },
      { o: "100%", c: p.groundDark },
    ]),
  ].join("");

  // Knight arm action choreography:
  //  0-4s rest | 4-6.5s toss pebble | 9.5-15.5s polish sword | 16-28s rest
  const frontArm = `
    <g>
      <animateTransform attributeName="transform" type="rotate"
        values="0 6 -38;38 6 -38;-34 6 -38;0 6 -38;-16 6 -38;-26 6 -38;-14 6 -38;-24 6 -38;0 6 -38;0 6 -38"
        keyTimes="0;0.17;0.23;0.30;0.38;0.44;0.50;0.55;0.61;1"
        keySplines="${easeSplines(9)}"
        calcMode="spline" dur="${DUR}" repeatCount="indefinite"/>
      <path d="M5,-39 C13,-34 17,-24 17,-15 L11,-14 C10,-22 7,-29 1,-35 Z" fill="${p.helmMid}" stroke="${p.helmDark}" stroke-width="1"/>
      <circle cx="14" cy="-14" r="3.6" fill="${p.leather}" stroke="${p.leatherDark}" stroke-width="0.9"/>
      <!-- Soft polishing cloth visible only during polish beat -->
      <ellipse cx="16.5" cy="-13" rx="5.5" ry="3.4" fill="#d9cfb8" opacity="0">
        <animate attributeName="opacity" values="0;0;0.92;0.92;0;0" keyTimes="0;0.35;0.37;0.56;0.59;1" dur="${DUR}" repeatCount="indefinite"/>
      </ellipse>
    </g>
  `;

  // Sword lifts slightly during polish beat (9.5-16s), otherwise rests peacefully across knees
  const lapSword = `
    <g>
      <animateTransform attributeName="transform" type="translate"
        values="0 0;0 0;2 -12;2 -12;0 0;0 0"
        keyTimes="0;0.33;0.37;0.56;0.60;1"
        keySplines="${easeSplines(5)}"
        calcMode="spline" dur="${DUR}" repeatCount="indefinite"/>
      ${drawSword(p, { x: -4, y: -12, rot: -84, scale: 0.94, gleam: true })}
    </g>
  `;

  // Knight head & torso sigh beat (22-28s)
  const headAnim = smilTransform({
    type: "rotate",
    values: "0 0 0;5 0 0;-8 0 0;2 0 0;4 0 0;-2 0 0;10 0 0;0 0 0",
    keyTimes: "0;0.15;0.24;0.38;0.56;0.74;0.88;1",
    keySplines: easeSplines(7),
    dur: DUR,
  });
  const torsoSigh = smilTransform({
    type: "translate",
    values: "0 0;0 1.2;0 0;0 -2;0 2.8;0 0",
    keyTimes: "0;0.35;0.72;0.81;0.91;1",
    keySplines: easeSplines(5),
    dur: DUR,
  });

  // Cat head tracks tossed pebble arc (6-9s) then dragonfly (11-15s)
  const catHeadAnim = smilTransform({
    type: "rotate",
    values: "0 0 0;-18 0 0;10 0 0;4 0 0;-22 0 0;-8 0 0;0 0 0",
    keyTimes: "0;0.21;0.27;0.36;0.44;0.56;1",
    keySplines: easeSplines(6),
    dur: DUR,
  });

  // Pebble toss arc (visible 5.9s -> 6.6s) into water at (462, 206)
  const pebble = `<circle cx="316" cy="196" r="2.6" fill="#4f5963" opacity="0">
    <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.21;0.215;0.238;0.245;1" dur="${DUR}" repeatCount="indefinite"/>
    <animateMotion path="M0,0 Q76,-68 146,12" keyTimes="0;0.212;0.242;1" keyPoints="0;0;1;1" calcMode="linear" dur="${DUR}" repeatCount="indefinite"/>
  </circle>`;

  // Expanding concentric ripples at splash point (462, 208)
  const ripples = [0, 0.025, 0.05].map((delay, i) => {
    const t0 = (0.24 + delay).toFixed(3);
    const t1 = (0.37 + delay).toFixed(3);
    return `<ellipse cx="462" cy="208" rx="4" ry="1.5" fill="none" stroke="${p.waterHi}" stroke-width="${1.6 - i * 0.35}" opacity="0">
      <animate attributeName="rx" values="4;4;${46 + i * 16};${52 + i * 16}" keyTimes="0;${t0};${t1};1" dur="${DUR}" repeatCount="indefinite"/>
      <animate attributeName="ry" values="1.5;1.5;${11 + i * 4};${13 + i * 4}" keyTimes="0;${t0};${t1};1" dur="${DUR}" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;0;0.85;0;0" keyTimes="0;${t0};${(parseFloat(t0) + 0.015).toFixed(3)};${t1};1" dur="${DUR}" repeatCount="indefinite"/>
    </ellipse>`;
  }).join("");

  // Flowing water highlight glints
  let riverHighlights = "";
  const hlSpecs = [
    [60, 178, 68, "0s", "9s"], [220, 186, 54, "2s", "11s"], [480, 176, 82, "1s", "10s"],
    [610, 192, 64, "3.2s", "12s"], [520, 212, 74, "0.6s", "9.5s"], [690, 206, 56, "4s", "10.5s"],
    [570, 228, 86, "2.5s", "11.5s"], [440, 222, 48, "1.8s", "8.8s"],
  ];
  for (const [hx, hy, hw, begin, dur] of hlSpecs) {
    riverHighlights += `<rect x="${hx}" y="${hy}" width="${hw}" height="2.6" rx="1.3" fill="${p.waterHi}" opacity="0.32">
      <animateTransform attributeName="transform" type="translate" values="-18 0;22 0;-18 0" dur="${dur}" begin="${begin}" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.12;0.52;0.18;0.44;0.12" dur="${dur}" begin="${begin}" repeatCount="indefinite"/>
    </rect>`;
  }

  // Drifting fallen autumn leaf (cat watches it pass bank!)
  const leaf = `<g opacity="0.88">
    <animateMotion path="M370,214 Q425,220 490,216 T660,224" dur="${DUR}" repeatCount="indefinite"/>
    <ellipse cx="0" cy="0" rx="5.5" ry="2.6" fill="#c9743c" transform="rotate(-12)">
      <animateTransform attributeName="transform" type="rotate" values="-12;16;-10;8;-12" dur="6s" repeatCount="indefinite"/>
    </ellipse>
  </g>`;

  // Shimmering blue dragonfly darting near the reeds (11s-16s spotlight!)
  const dragonfly = `<g opacity="0.85">
    <animateMotion path="M520,175 Q465,148 410,168 Q378,180 398,160 Q458,136 520,175" dur="14s" repeatCount="indefinite"/>
    <line x1="-5" y1="0" x2="5" y2="0" stroke="#427aa1" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="-2" cy="-2.2" rx="4.2" ry="1.4" fill="#d9f0ff" opacity="0.85">
      <animate attributeName="ry" values="1.4;0.4;1.4" dur="0.22s" repeatCount="indefinite"/>
    </ellipse>
    <ellipse cx="2" cy="-2.2" rx="4.2" ry="1.4" fill="#d9f0ff" opacity="0.85">
      <animate attributeName="ry" values="0.4;1.4;0.4" dur="0.22s" repeatCount="indefinite"/>
    </ellipse>
  </g>`;

  const body = `
  <g clip-path="url(#clip-siang)">
    <!-- Sky & sunlit shafts -->
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#siang-sky)"/>
    ${drawLightShafts(p.sunCore, { x0: 150, y0: 0, count: 4, angle: -18, opacity: 0.08 })}

    <!-- Clouds -->
    ${drawCloud(p, { x: 140, y: 52, scale: 1.25, opacity: 0.82, drift: { values: "0 0;55 0;0 0", dur: DUR } })}
    ${drawCloud(p, { x: 460, y: 66, scale: 1.1, opacity: 0.72, drift: { values: "0 0;38 0;0 0", dur: DUR } })}
    ${drawCloud(p, { x: 740, y: 44, scale: 0.88, opacity: 0.78, drift: { values: "0 0;-40 0;0 0", dur: DUR } })}

    <!-- Far quiet hills & pine shore -->
    <path d="M0,152 Q160,118 340,144 T680,130 T840,148 L840,175 L0,175 Z" fill="${p.farRidge}"/>
    <path d="M0,162 Q180,150 400,162 T840,158 L840,172 L0,172 Z" fill="${p.midRidge}"/>
    ${drawPine(p, { x: 64, y: 162, h: 48, color: p.treeBack, sway: true, swayDur: "8s" })}
    ${drawPine(p, { x: 92, y: 164, h: 36, color: p.treeBack })}
    ${drawPine(p, { x: 540, y: 162, h: 52, color: p.treeBack, sway: true, swayDur: "7.2s", begin: "1s" })}
    ${drawPine(p, { x: 572, y: 164, h: 38, color: p.treeBack })}
    ${drawPine(p, { x: 760, y: 160, h: 56, color: p.treeBack, sway: true, swayDur: "8.6s", begin: "2s" })}

    <!-- Quiet flowing river -->
    <rect x="0" y="168" width="${W}" height="122" fill="url(#siang-water)"/>
    ${riverHighlights}
    ${ripples}
    ${leaf}

    <!-- Near grassy riverbank curving gently to reveal open water on right -->
    <path d="M0,198 Q180,192 340,204 C410,210 432,240 520,254 Q670,268 840,260 L840,290 L0,290 Z" fill="url(#siang-bank)"/>
    <path d="M0,198 Q180,192 340,204 C410,210 432,240 520,254 Q670,268 840,260" fill="none" stroke="${p.grassHi}" stroke-width="2.4" opacity="0.55"/>

    <!-- Reeds along water edge -->
    <g>
      <path d="M402,216 Q400,192 396,174 M410,218 Q414,190 416,168 M418,220 Q424,196 426,180" fill="none" stroke="${p.tree}" stroke-width="2" stroke-linecap="round">
        <animateTransform attributeName="transform" type="rotate" values="-2 410 218;3 410 218;-2 410 218" dur="5.2s" repeatCount="indefinite"/>
      </path>
      <ellipse cx="416" cy="168" rx="2.4" ry="5.2" fill="#59473a">
        <animateTransform attributeName="transform" type="rotate" values="-2 410 218;3 410 218;-2 410 218" dur="5.2s" repeatCount="indefinite"/>
      </ellipse>
    </g>

    <!-- Mossy sitting boulder -->
    <ellipse cx="294" cy="236" rx="46" ry="20" fill="#576369"/>
    <path d="M250,234 C252,216 280,210 318,216 C332,219 338,226 338,236 Z" fill="#6f7d82"/>
    <path d="M262,218 C278,212 302,212 316,217" fill="none" stroke="#9db0a8" stroke-width="2.8" stroke-linecap="round" opacity="0.72"/>

    <!-- Soft character shadows -->
    <ellipse cx="288" cy="246" rx="46" ry="6" fill="${p.shadow}" opacity="0.46"/>
    <ellipse cx="364" cy="244" rx="19" ry="4" fill="${p.shadow}" opacity="0.4"/>

    <!-- Leaning kite shield beside boulder -->
    ${drawKiteShield(p, { x: 244, y: 218, rot: -11, scale: 1.02, rimOpacity: 0.72 })}

    <!-- Knight sitting peacefully on boulder with pebble toss + blade polish + sigh -->
    ${renderKnightSit(p, {
      x: 288,
      y: 230,
      scale: 1.06,
      rimSide: "left",
      headTilt: 9,
      headAnim,
      torsoAnim: torsoSigh,
      frontArmContent: frontArm,
      legsLapSword: lapSword,
    })}

    <!-- Tossed pebble -->
    ${pebble}

    <!-- Orange tabby cat sitting right beside knight, tracking pebble & dragonfly -->
    ${renderCatSit(p, { x: 364, y: 242, scale: 1.08, headAnim: catHeadAnim })}

    <!-- Fluttering dragonfly -->
    ${dragonfly}

    <!-- Foreground swaying grass tufts -->
    ${drawGrassCluster(p, 118, 256, { scale: 1.05, dur: "5.2s" })}
    ${drawGrassCluster(p, 186, 266, { scale: 0.85, dur: "4.6s", begin: "1s" })}
    ${drawGrassCluster(p, 690, 274, { scale: 0.92, dur: "5.6s", begin: "0.4s" })}

    <!-- Quiet sunlit pollen motes -->
    ${drawMote({ cx: 210, cy: 174, r: 1.7, color: p.particle, dx: 20, dy: -16, dur: "8s" })}
    ${drawMote({ cx: 430, cy: 158, r: 1.4, color: "#fffef5", dx: -18, dy: -12, dur: "9.2s", begin: "1.8s" })}
    ${drawMote({ cx: 610, cy: 186, r: 1.8, color: p.particle, dx: 14, dy: -14, dur: "7.8s", begin: "3s" })}
  </g>
  ${frameBorder(W, H, p.panelBorder, 16, 1.5, 0.7)}`;

  return svgDoc({
    w: W,
    h: H,
    title: "Siang (10:00-15:00 WIB): Quiet riverbank — knight sits on a boulder tossing a pebble into the water, polishing his blade, and sighing calmly beside his orange tabby cat.",
    defs,
    body,
  });
}
