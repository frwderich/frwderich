// Animated Banner Crest, Raven Post social buttons, and Horizon Footer.

import { svgDoc, roundedClipDef, frameBorder, linearGrad, radialGrad, smilTransform, easeSplines } from "../core/svg.js";
import { outlineText, measureText } from "../core/text.js";
import { drawKiteShield, drawSword, renderKnightWalk } from "../rig/knight.js";
import { renderCatTrot } from "../rig/cat.js";
import { drawMote } from "../scenes/env.js";

/** Animated Heraldic Crest & Nameplate with waving pennants & shine sweep. */
export function buildCrest(p, { name = "frwderich", handle = "@frwderich" } = {}) {
  const W = 580;
  const H = 82;
  const defs = [
    roundedClipDef("clip-crest", W, H, 14),
    linearGrad("crest-bg", [
      { o: "0%", c: p.panelBgAlt },
      { o: "100%", c: p.panelBg },
    ]),
    linearGrad("crest-shine", [
      { o: "0%", c: "#ffffff", a: 0 },
      { o: "45%", c: p.rim, a: 0.28 },
      { o: "55%", c: "#ffffff", a: 0.44 },
      { o: "100%", c: "#ffffff", a: 0 },
    ], "0%", "0%", "100%", "0%"),
  ].join("");

  const pennantL = `<path d="M52,22 L126,22 L114,34 L126,46 L52,46 Z" fill="${p.tabard}" stroke="${p.helmDark}" stroke-width="1">
    <animate attributeName="d"
      values="M52,22 L126,22 L114,34 L126,46 L52,46 Z;M52,22 L126,25 L112,37 L126,49 L52,46 Z;M52,22 L126,20 L116,32 L126,44 L52,46 Z;M52,22 L126,22 L114,34 L126,46 L52,46 Z"
      dur="3.6s" repeatCount="indefinite"/>
  </path>`;
  const pennantR = `<path d="M528,22 L454,22 L466,34 L454,46 L528,46 Z" fill="${p.tabard}" stroke="${p.helmDark}" stroke-width="1">
    <animate attributeName="d"
      values="M528,22 L454,22 L466,34 L454,46 L528,46 Z;M528,22 L454,25 L468,37 L454,49 L528,46 Z;M528,22 L454,20 L464,32 L454,44 L528,46 Z;M528,22 L454,22 L466,34 L454,46 L528,46 Z"
      dur="3.9s" repeatCount="indefinite"/>
  </path>`;

  const body = `
  <g clip-path="url(#clip-crest)">
    <rect width="${W}" height="${H}" fill="url(#crest-bg)"/>
    <!-- Subtle waving heraldic pennants -->
    <line x1="52" y1="14" x2="52" y2="68" stroke="${p.shieldTrim}" stroke-width="2.2"/>
    <line x1="528" y1="14" x2="528" y2="68" stroke="${p.shieldTrim}" stroke-width="2.2"/>
    ${pennantL}
    ${pennantR}
    <!-- Mini emblem crest flanking center -->
    <g transform="translate(88 36) scale(0.75)">
      ${drawSword(p, { x: -8, y: -10, rot: -32, scale: 0.65 })}
      ${drawSword(p, { x: 8, y: -10, rot: 32, scale: 0.65 })}
      ${drawKiteShield(p, { x: 0, y: 2, scale: 0.72 })}
    </g>
    <g transform="translate(492 36) scale(0.75)">
      ${drawSword(p, { x: -8, y: -10, rot: -32, scale: 0.65 })}
      ${drawSword(p, { x: 8, y: -10, rot: 32, scale: 0.65 })}
      ${drawKiteShield(p, { x: 0, y: 2, scale: 0.72 })}
    </g>
    <!-- Outlined Cinzel Display Title -->
    ${outlineText(name.toUpperCase(), W / 2, 43, { font: "display", size: 28, fill: p.textPrimary, align: "center", letterSpacing: 4 })}
    ${outlineText(`${handle}  ·  ${p.label}`, W / 2, 65, { font: "body", size: 12, fill: p.accent, align: "center", letterSpacing: 0.6 })}
    <!-- Animated metallic shine sweep -->
    <rect x="-120" y="0" width="90" height="${H}" fill="url(#crest-shine)" transform="skewX(-18)">
      <animate attributeName="x" values="-140;-140;740;740" keyTimes="0;0.15;0.48;1" dur="7.5s" repeatCount="indefinite"/>
    </rect>
    ${drawMote({ cx: 165, cy: 52, r: 1.4, color: p.ember, dx: 12, dy: -22, dur: "6s" })}
    ${drawMote({ cx: 410, cy: 60, r: 1.5, color: p.rim, dx: -14, dy: -24, dur: "6.8s", begin: "1.4s" })}
  </g>
  ${frameBorder(W, H, p.accent, 14, 1.4, 0.58)}`;

  return svgDoc({ w: W, h: H, title: `${name} (${handle}) heraldic crest`, defs, body });
}

/** Raven Post animated social link pill button. */
export function buildSocialButton(p, item) {
  const isTodo = item.status === "placeholder";
  const label = isTodo ? `${item.label}: TODO` : item.label;
  const textW = measureText(label, "display", 10.5, 0.8);
  const W = Math.max(114, Math.ceil(42 + textW + 18));
  const H = 36;
  const icon = item.icon || "portfolio";

  const defs = [
    roundedClipDef(`clip-soc-${icon}`, W, H, 10),
    linearGrad(`soc-bg-${icon}`, [
      { o: "0%", c: isTodo ? p.panelBg : p.panelBgAlt },
      { o: "100%", c: p.panelBg },
    ]),
  ].join("");

  // Subtle flapping raven / glinting wax-seal icon per link
  let iconEl = "";
  if (icon === "portfolio" || icon === "email") {
    // Glinting parchment letter & red wax seal
    iconEl = `<g transform="translate(20 18)">
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -1.6;0 0" dur="3.4s" repeatCount="indefinite"/>
        <rect x="-10" y="-7" width="20" height="14" rx="2" fill="#e8dcc4" stroke="${p.helmDark}" stroke-width="0.9"/>
        <path d="M-10,-7 L0,1.5 L10,-7" fill="none" stroke="#9e876a" stroke-width="1"/>
        <circle cx="0" cy="1.8" r="3.2" fill="${isTodo ? "#6e6570" : "#b8443b"}"/>
        <circle cx="-1" cy="0.8" r="1" fill="#f7c8b8" opacity="0.6">
          <animate attributeName="opacity" values="0.2;0.95;0.2" dur="3.2s" repeatCount="indefinite"/>
        </circle>
      </g>
    </g>`;
  } else {
    // Small animated medieval raven silhouette with wing flap
    iconEl = `<g transform="translate(20 19)">
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -2;0 0" dur="2.9s" begin="${icon.length * 0.25}s" repeatCount="indefinite"/>
        <ellipse cx="0" cy="1" rx="6.5" ry="4" fill="${isTodo ? "#5a6375" : "#222938"}" stroke="${p.accent}" stroke-width="0.7"/>
        <circle cx="5.5" cy="-2.2" r="2.8" fill="${isTodo ? "#5a6375" : "#222938"}"/>
        <polygon points="8,-2.8 12,-1.6 8,-0.5" fill="${p.accent}"/>
        <circle cx="6.2" cy="-2.6" r="0.6" fill="#f5e7cb"/>
        <path d="M-2,0 Q-9,-9 -12,-2 Q-7,1 -2,2 Z" fill="${isTodo ? "#4e5668" : "#303a4f"}">
          <animateTransform attributeName="transform" type="rotate" values="0 -2 0;-28 -2 0;4 -2 0;0 -2 0" keyTimes="0;0.25;0.55;1" dur="2.9s" begin="${icon.length * 0.25}s" repeatCount="indefinite"/>
        </path>
      </g>
    </g>`;
  }

  const body = `
  <g clip-path="url(#clip-soc-${icon})">
    <rect width="${W}" height="${H}" fill="url(#soc-bg-${icon})"/>
    ${iconEl}
    ${outlineText(label, 38, 22, { font: "display", size: 10.5, fill: isTodo ? p.textMuted : p.textPrimary, letterSpacing: 0.8 })}
    <!-- Soft border glint dot -->
    <rect x="-24" y="0" width="18" height="${H}" fill="${p.rim}" opacity="0.16" transform="skewX(-20)">
      <animate attributeName="x" values="-30;${W + 30};${W + 30}" keyTimes="0;0.35;1" dur="6.8s" begin="${icon.length * 0.4}s" repeatCount="indefinite"/>
    </rect>
  </g>
  ${frameBorder(W, H, isTodo ? p.panelBorder : p.accent, 10, 1.2, isTodo ? 0.48 : 0.72)}`;

  return svgDoc({ w: W, h: H, title: `${item.label}: ${item.text}`, defs, body });
}

/** Animated Horizon Footer: knight & cat walking together toward distant glow. */
export function buildFooter(p, { closingLine = "Still wandering. Still building. One commit at a time." } = {}) {
  const W = 840;
  const H = 128;
  const DUR = "26s";

  const defs = [
    roundedClipDef("clip-footer", W, H, 14),
    linearGrad("ft-sky", [
      { o: "0%", c: p.panelBg },
      { o: "58%", c: p.skyMid },
      { o: "100%", c: p.horizon },
    ]),
    radialGrad("ft-horizon-glow", [
      { o: "0%", c: p.sunGlow, a: 0.48 },
      { o: "100%", c: p.sunGlow, a: 0 },
    ]),
  ].join("");

  const walkTravel = smilTransform({
    type: "translate",
    values: "90 100;760 100",
    dur: DUR,
  });
  const catTravel = smilTransform({
    type: "translate",
    values: "42 100;712 100",
    dur: DUR,
  });

  const body = `
  <g clip-path="url(#clip-footer)">
    <rect width="${W}" height="${H}" fill="url(#ft-sky)"/>
    <ellipse cx="760" cy="86" rx="180" ry="64" fill="url(#ft-horizon-glow)"/>
    <path d="M0,92 Q220,76 460,88 T840,80 L840,128 L0,128 Z" fill="${p.midRidge}" opacity="0.72"/>
    <path d="M0,100 Q240,94 480,100 T840,96 L840,128 L0,128 Z" fill="${p.groundDark}"/>
    <g>
      ${walkTravel}
      ${renderKnightWalk(p, { x: 0, y: 0, scale: 0.52, cycleDur: "1.45s", rimSide: "right" })}
    </g>
    <g>
      ${catTravel}
      ${renderCatTrot(p, { x: 0, y: 0, scale: 0.56, cycleDur: "0.72s" })}
    </g>
    ${drawMote({ cx: 210, cy: 62, r: 1.5, color: p.ember, dx: 24, dy: -22, dur: "7.2s" })}
    ${drawMote({ cx: 480, cy: 52, r: 1.8, color: p.particle, dx: -18, dy: -26, dur: "8.4s", begin: "1.5s" })}
    ${drawMote({ cx: 690, cy: 68, r: 1.5, color: p.ember, dx: 14, dy: -18, dur: "6.5s", begin: "2.8s" })}
    ${outlineText(closingLine, W / 2, 34, { font: "medievalReg", size: 15, fill: p.textPrimary, align: "center", letterSpacing: 0.4 })}
    <line x1="220" y1="44" x2="620" y2="44" stroke="${p.accent}" stroke-width="0.9" opacity="0.42"/>
  </g>
  ${frameBorder(W, H, p.panelBorder, 14, 1.3, 0.62)}`;

  return svgDoc({ w: W, h: H, title: closingLine, defs, body });
}
