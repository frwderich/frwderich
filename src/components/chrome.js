// Animated Banner Crest, Raven Post social buttons, and Horizon Footer.

import { svgDoc, roundedClipDef, frameBorder, linearGrad } from "../core/svg.js";
import { outlineText, pixelText } from "../core/text.js";
import { drawBuckler, drawPrinceBlade, renderPrinceSit } from "../rig/prince.js";
import { drawMote } from "../scenes/env.js";
import { pxMote, pxRect, pxRoseDome } from "../core/pixel.js";
import { renderCatCurl } from "../rig/cat.js";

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
      ${drawPrinceBlade(p, { x: -8, y: -10, rot: -32, scale: 0.65 })}
      ${drawPrinceBlade(p, { x: 8, y: -10, rot: 32, scale: 0.65 })}
      ${drawBuckler(p, { x: 0, y: 2, scale: 0.72 })}
    </g>
    <g transform="translate(492 36) scale(0.75)">
      ${drawPrinceBlade(p, { x: -8, y: -10, rot: -32, scale: 0.65 })}
      ${drawPrinceBlade(p, { x: 8, y: -10, rot: 32, scale: 0.65 })}
      ${drawBuckler(p, { x: 0, y: 2, scale: 0.72 })}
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

function socialGlyph(icon, p, label) {
  const ink = p.helmDark;
  const fill = p.accent;
  const light = p.helmLight;
  const guildShield = `<polygon points="19,19 45,19 43,38 32,47 21,38" fill="${fill}" stroke="${ink}" stroke-width="2"/><rect x="21" y="24" width="22" height="4" fill="${light}"/><rect x="25" y="32" width="14" height="3" fill="${ink}"/>`;

  switch (String(icon || "").toLowerCase()) {
    case "portfolio":
    case "website":
      return `<rect x="19" y="20" width="26" height="26" fill="${fill}" stroke="${ink}" stroke-width="2"/><rect x="25" y="28" width="14" height="18" fill="${light}" stroke="${ink}" stroke-width="2"/><rect x="29" y="34" width="6" height="12" fill="${ink}"/><polygon points="17,20 32,12 47,20" fill="${light}" stroke="${ink}" stroke-width="2"/><rect x="14" y="46" width="36" height="3" fill="${ink}"/>`;
    case "linktree":
    case "link-hub":
      return `<rect x="30" y="17" width="4" height="33" fill="${ink}"/><rect x="15" y="20" width="17" height="5" fill="${fill}" stroke="${ink}" stroke-width="1.5"/><rect x="32" y="28" width="17" height="5" fill="${light}" stroke="${ink}" stroke-width="1.5"/><rect x="16" y="37" width="16" height="5" fill="${light}" stroke="${ink}" stroke-width="1.5"/><polygon points="29,48 35,48 32,54" fill="${fill}"/>`;
    case "linkedin":
      return `${guildShield}<rect x="17" y="16" width="30" height="5" fill="${light}" stroke="${ink}" stroke-width="1.5"/><rect x="23" y="51" width="18" height="3" fill="${ink}"/>`;
    case "email":
      return `<rect x="18" y="20" width="28" height="25" fill="${light}" stroke="${ink}" stroke-width="2"/><rect x="20" y="22" width="24" height="3" fill="${fill}"/><polygon points="19,24 32,34 45,24 43,22 32,30 21,22" fill="${ink}"/><circle cx="32" cy="40" r="5" fill="${fill}" stroke="${ink}" stroke-width="1.5"/>`;
    case "instagram":
      return `<rect x="19" y="15" width="26" height="38" fill="${ink}"/><polygon points="22,20 42,20 42,49 22,49" fill="${light}"/><polygon points="24,22 31,22 31,34 24,34" fill="${fill}"/><polygon points="33,22 40,22 40,34 33,34" fill="${p.panelBg}"/><polygon points="24,36 31,36 31,47 24,47" fill="${p.panelBg}"/><polygon points="33,36 40,36 40,47 33,47" fill="${fill}"/>`;
    case "youtube":
      return `<circle cx="32" cy="32" r="17" fill="${fill}" stroke="${ink}" stroke-width="2"/><polygon points="32,19 40,26 38,38 32,45 24,38 23,27" fill="${light}" stroke="${ink}" stroke-width="1.5"/><circle cx="32" cy="32" r="4" fill="${ink}"/><polygon points="31,17 33,12 35,18" fill="${light}"/>`;
    case "tiktok":
      return `<ellipse cx="28" cy="39" rx="10" ry="8" fill="${fill}" stroke="${ink}" stroke-width="2"/><rect x="34" y="16" width="4" height="25" fill="${ink}"/><rect x="34" y="16" width="13" height="4" fill="${light}" stroke="${ink}" stroke-width="1.5"/><rect x="43" y="17" width="4" height="13" fill="${ink}"/><line x1="23" y1="33" x2="36" y2="22" stroke="${light}" stroke-width="2"/>`;
    case "x":
    case "twitter":
      return `<polygon points="16,36 24,22 34,29 45,18 39,34 47,39 34,39 26,46 28,37" fill="${ink}"/><polygon points="20,35 24,30 30,35 26,40" fill="${fill}"/><polygon points="43,26 51,28 43,31" fill="${fill}"/>`;
    case "discord":
      return `<rect x="18" y="21" width="28" height="25" fill="${fill}" stroke="${ink}" stroke-width="2"/><polygon points="19,23 24,16 29,21 35,21 40,16 45,23" fill="${light}" stroke="${ink}" stroke-width="2"/><rect x="23" y="31" width="5" height="4" fill="${ink}"/><rect x="36" y="31" width="5" height="4" fill="${ink}"/><rect x="23" y="40" width="18" height="3" fill="${ink}"/>`;
    case "telegram":
      return `<ellipse cx="31" cy="31" rx="12" ry="9" fill="${fill}" stroke="${ink}" stroke-width="2"/><polygon points="22,32 13,29 22,26" fill="${light}" stroke="${ink}" stroke-width="1.5"/><polygon points="39,29 49,25 42,35" fill="${light}" stroke="${ink}" stroke-width="1.5"/><polygon points="29,36 31,48 36,37" fill="${ink}"/><circle cx="35" cy="30" r="1.5" fill="${ink}"/>`;
    case "whatsapp":
      return `<path d="M18 21h28v23H30l-8 7v-7h-4z" fill="${fill}" stroke="${ink}" stroke-width="2"/><rect x="23" y="29" width="18" height="3" fill="${light}"/><rect x="26" y="35" width="12" height="3" fill="${ink}"/>`;
    case "medium":
    case "blog":
      return `<rect x="18" y="42" width="28" height="5" fill="${ink}"/><polygon points="21,39 31,22 34,24 27,42" fill="${fill}" stroke="${ink}" stroke-width="1.5"/><polygon points="34,23 40,18 42,21 36,27" fill="${light}" stroke="${ink}" stroke-width="1.5"/><circle cx="21" cy="20" r="4" fill="${light}" stroke="${ink}" stroke-width="1.5"/>`;
    case "github":
      return `<path d="M19 18h22l6 6v23H19z" fill="${light}" stroke="${ink}" stroke-width="2"/><polygon points="41,18 41,25 47,25" fill="${fill}" stroke="${ink}" stroke-width="1.5"/><rect x="24" y="31" width="13" height="2" fill="${fill}"/><rect x="24" y="37" width="18" height="2" fill="${ink}"/><rect x="24" y="42" width="14" height="2" fill="${ink}"/>`;
    default: {
      const initial = String(label || icon || "?").trim().charAt(0).toUpperCase() || "?";
      return `<circle cx="32" cy="32" r="13" fill="${fill}" stroke="${ink}" stroke-width="2"/>${pixelText(initial, 32, 25, { font: "display", scale: 2, fill: light, align: "center", spacing: 0 })}`;
    }
  }
}

/** Original 64px medieval social medallion with a restrained, staggered shine. */
export function buildSocialButton(p, item) {
  const icon = String(item.icon || item.label || "seal").toLowerCase();
  const clipId = `clip-social-${icon.replace(/[^a-z0-9-]/g, "-")}`;
  const delay = (([...icon].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 8) * 0.4).toFixed(1);
  const defs = `<clipPath id="${clipId}"><circle cx="32" cy="32" r="26"/></clipPath>`;
  const body = `
    <circle cx="32" cy="32" r="29" fill="${p.panelBg}" stroke="${p.accent}" stroke-width="3"/>
    <circle cx="32" cy="32" r="24" fill="${p.panelBgAlt}" stroke="${p.helmDark}" stroke-width="1.5"/>
    ${socialGlyph(icon, p, item.label)}
    <g clip-path="url(#${clipId})" opacity="0.17">
      <rect x="-20" y="7" width="8" height="50" fill="${p.helmLight}" transform="skewX(-18)">
        <animate attributeName="x" values="-18;70;70" keyTimes="0;0.35;1" dur="9s" begin="${delay}s" repeatCount="indefinite"/>
      </rect>
    </g>
  `;
  return svgDoc({ w: 64, h: 64, vw: 64, vh: 64, title: `${item.label} medieval medallion`, defs, body });
}

/** Quiet pixel footer: a little fire, glass-domed rose, Prince, cat, and embers. */
export function buildFooter(p, { closingLine = "Still wandering. Still building. One commit at a time." } = {}) {
  const W = 840;
  const H = 128;
  const defs = roundedClipDef("clip-footer", W, H, 14);
  const fire = `<g transform="translate(302 108)">
    ${pxRect(-14, 5, 28, 3, p.leatherDark)}
    ${pxRect(-11, 2, 22, 3, p.leather)}
    <g opacity="0.45"><animate attributeName="opacity" values="0.35;0.58;0.35" dur="1.8s" repeatCount="indefinite"/>
      ${pxRect(-5, -7, 10, 10, p.ember)}${pxRect(-2, -12, 5, 6, p.sunCore)}
    </g>
  </g>`;

  const body = `
  <g clip-path="url(#clip-footer)">
    ${pxRect(0, 0, W, H, p.panelBg)}
    ${pxRect(0, 77, W, 51, p.groundDark)}
    ${pxRect(0, 77, W, 2, p.midRidge)}
    ${fire}
    ${pxRoseDome(p, 338, 117)}
    ${renderPrinceSit(p, { x: 398, y: 116, scale: 0.62 })}
    ${renderCatCurl(p, { x: 425, y: 121, scale: 0.58, breathDur: "3.4s" })}
    ${pxMote({ x: 288, y: 99, color: p.ember, size: 2, dx: -5, dy: -21, dur: "5.8s" })}
    ${pxMote({ x: 310, y: 96, color: p.accentSoft, size: 1, dx: 4, dy: -18, dur: "7.4s", begin: "1.2s" })}
    ${pxMote({ x: 322, y: 104, color: p.ember, size: 1, dx: 8, dy: -23, dur: "6.4s", begin: "2.3s" })}
    ${outlineText(closingLine, W / 2, 34, { font: "medievalReg", size: 15, fill: p.textPrimary, align: "center", letterSpacing: 0.4 })}
    <line x1="220" y1="44" x2="620" y2="44" stroke="${p.accent}" stroke-width="0.9" opacity="0.42"/>
  </g>
  ${frameBorder(W, H, p.panelBorder, 14, 1.3, 0.62)}`;

  return svgDoc({ w: W, h: H, title: closingLine, defs, body });
}
