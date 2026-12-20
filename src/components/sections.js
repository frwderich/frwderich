// Animated Section Components (all generated in all 4 phase palettes):
//  - quest-*.svg       : Eased quest scroll bars, tiny traveling knight marker, raising flags
//  - deed-*.svg        : Project banner cards with cloth wave ribbon, shimmering borders, shield tags
//  - armory-slot-*.svg : Equipment slots with anvil sparks, gear float, metallic gleam
//  - education.svg     : Candle flicker + animated quill writing timeline spine
//  - medal-*.svg       : Unlocked medals shine-sweep; locked medals hang gently swaying on chains
//  - tavern.svg        : Hearth fire, steaming mug, swinging sign, sleeping breathing cat, resting knight

import { svgDoc, roundedClipDef, frameBorder, linearGrad, radialGrad, smilTransform, easeSplines } from "../core/svg.js";
import { outlineText, wrapText } from "../core/text.js";
import { renderKnightStand, renderKnightSit, drawKiteShield, drawSword } from "../rig/knight.js";
import { renderCatCurl } from "../rig/cat.js";
import { drawMote } from "../scenes/env.js";

/** Animated Quest Scroll Progress Bar */
export function buildQuestBar(p, q, idx) {
  const W = 540;
  const H = 64;
  const done = Math.max(0, Number(q.done || 0));
  const total = Math.max(1, Number(q.total || 1));
  const ratio = Math.min(1, done / total);
  const bx = 26;
  const by = 34;
  const bw = 420;
  const bh = 12;
  const fillW = Math.max(done > 0 ? 18 : 0, Math.round(bw * ratio));

  const defs = [
    roundedClipDef(`clip-q-${idx}`, W, H, 12),
    linearGrad(`q-bg-${idx}`, [{ o: "0%", c: p.panelBgAlt }, { o: "100%", c: p.panelBg }]),
    linearGrad(`q-fill-${idx}`, [{ o: "0%", c: p.accent }, { o: "100%", c: p.barFill }], "0%", "0%", "100%", "0%"),
  ].join("");

  // Milestone flags raising sequentially along the track
  let flags = "";
  for (let i = 1; i <= total; i++) {
    const fx = bx + Math.round((bw * i) / total);
    const active = i <= done;
    const delay = (0.4 + i * 0.45).toFixed(2);
    flags += `<g transform="translate(${fx} ${by})">
      <line x1="0" y1="0" x2="0" y2="-13" stroke="${active ? p.accent : p.textMuted}" stroke-width="1.3"/>
      <path d="M0,-13 L8,-9.5 L0,-6 Z" fill="${active ? p.ember : p.barEmpty}" opacity="${active ? 1 : 0.6}">
        ${active ? `<animateTransform attributeName="transform" type="translate" values="0 5;0 0;0 0;0 5" keyTimes="0;0.14;0.88;1" dur="9s" begin="${delay}s" repeatCount="indefinite"/>` : ""}
      </path>
    </g>`;
  }

  // Tiny animated traveling knight silhouette marker sliding to current milestone
  const marker = `<g transform="translate(${bx} ${by + 2})">
    <g>
      <animateTransform attributeName="transform" type="translate"
        values="0 0;${fillW} 0;${fillW} 0;0 0"
        keyTimes="0;0.34;0.88;1" keySplines="${easeSplines(3)}" calcMode="spline" dur="9s" repeatCount="indefinite"/>
      ${renderKnightStand(p, { x: 0, y: 0, scale: 0.28, rimSide: "right", plantedSword: false, showShield: false })}
    </g>
  </g>`;

  const body = `
  <g clip-path="url(#clip-q-${idx})">
    <rect width="${W}" height="${H}" fill="url(#q-bg-${idx})"/>
    ${outlineText(q.title, 26, 22, { font: "display", size: 12.5, fill: p.textPrimary, letterSpacing: 0.5 })}
    ${outlineText(`${done} / ${total}`, W - 22, 44, { font: "display", size: 13, fill: done > 0 ? p.accent : p.textMuted, align: "right" })}
    <!-- Track & eased progress fill -->
    <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="6" fill="${p.barEmpty}"/>
    <rect x="${bx}" y="${by}" width="0" height="${bh}" rx="6" fill="url(#q-fill-${idx})">
      <animate attributeName="width" values="0;${fillW};${fillW};0" keyTimes="0;0.34;0.88;1" calcMode="spline" keySplines="${easeSplines(3)}" dur="9s" repeatCount="indefinite"/>
    </rect>
    ${done > 0 ? `<rect x="${bx}" y="${by}" width="${fillW}" height="${bh}" rx="6" fill="${p.rim}" opacity="0">
      <animate attributeName="opacity" values="0;0.24;0;0.18;0" dur="3.6s" repeatCount="indefinite"/>
    </rect>` : ""}
    ${flags}
    ${marker}
  </g>
  ${frameBorder(W, H, done > 0 ? p.accent : p.panelBorder, 12, 1.2, done > 0 ? 0.62 : 0.45)}`;

  return svgDoc({ w: W, h: H, title: `${q.title}: ${done} of ${total} milestones`, defs, body });
}

/** Animated Featured Project Banner Card with waving cloth ribbon & shield tech tags */
export function buildDeedCard(p, proj, idx) {
  const W = 408;
  const H = 166;
  const descLines = wrapText(proj.description, W - 44, "body", 13).slice(0, 3);
  const stack = (proj.stack || []).slice(0, 5);

  const defs = [
    roundedClipDef(`clip-deed-${idx}`, W, H, 14),
    linearGrad(`deed-bg-${idx}`, [{ o: "0%", c: p.panelBgAlt }, { o: "100%", c: p.panelBg }]),
    linearGrad(`deed-shimmer-${idx}`, [
      { o: "0%", c: p.rim, a: 0 },
      { o: "50%", c: p.rim, a: 0.2 },
      { o: "100%", c: p.rim, a: 0 },
    ], "0%", "0%", "100%", "0%"),
  ].join("");

  // Waving cloth category banner ribbon top-right
  const ribbon = `<path d="M${W - 122},12 L${W - 10},12 L${W - 10},34 L${W - 122},34 L${W - 112},23 Z" fill="${p.tabard}" stroke="${p.helmDark}" stroke-width="1">
    <animate attributeName="d"
      values="M${W - 122},12 L${W - 10},12 L${W - 10},34 L${W - 122},34 L${W - 112},23 Z;M${W - 124},14 L${W - 10},12 L${W - 10},34 L${W - 124},36 L${W - 114},25 Z;M${W - 120},11 L${W - 10},12 L${W - 10},34 L${W - 120},33 L${W - 110},22 Z;M${W - 122},12 L${W - 10},12 L${W - 10},34 L${W - 122},34 L${W - 112},23 Z"
      dur="4.4s" repeatCount="indefinite"/>
  </path>`;

  // Mini tech-stack shield badges
  let sx = 22;
  const shields = stack.map((tag, ti) => {
    const label = String(tag).slice(0, 14);
    const tw = Math.max(52, label.length * 6.5 + 16);
    if (sx + tw > W - 20) return "";
    const el = `<g transform="translate(${sx} 126)">
      <path d="M0,0 L${tw},0 L${tw},14 L${tw / 2},21 L0,14 Z" fill="${p.panelBg}" stroke="${p.shieldTrim}" stroke-width="1" opacity="0.92"/>
      ${outlineText(label, tw / 2, 11.5, { font: "bodyBold", size: 9.2, fill: p.textSecondary, align: "center" })}
    </g>`;
    sx += tw + 8;
    return el;
  }).join("");

  const body = `
  <g clip-path="url(#clip-deed-${idx})">
    <rect width="${W}" height="${H}" fill="url(#deed-bg-${idx})"/>
    ${ribbon}
    ${outlineText(String(proj.category || "DEED").toUpperCase(), W - 62, 27, { font: "display", size: 9.5, fill: p.textPrimary, align: "center", letterSpacing: 1 })}
    <!-- Small gleaming emblem -->
    <g transform="translate(30 28) scale(0.55)">
      ${drawKiteShield(p, { x: 0, y: 0, rimOpacity: 0.7 })}
    </g>
    ${outlineText(proj.title.length > 25 ? proj.title.slice(0, 24) + "…" : proj.title, 48, 33, { font: "display", size: proj.title.length > 20 ? 12.5 : 15, fill: p.textPrimary, letterSpacing: 0.3 })}
    <line x1="22" y1="48" x2="${W - 22}" y2="48" stroke="${p.accent}" stroke-width="0.9" opacity="0.4"/>
    ${descLines.map((ln, li) => outlineText(ln, 22, 70 + li * 17, { font: "body", size: 12.8, fill: p.textSecondary })).join("")}
    ${shields}
    <!-- Shimmer border sweep -->
    <rect x="-80" y="0" width="70" height="${H}" fill="url(#deed-shimmer-${idx})" transform="skewX(-18)">
      <animate attributeName="x" values="-100;-100;${W + 100};${W + 100}" keyTimes="0;0.35;0.65;1" dur="8.4s" begin="${idx * 2}s" repeatCount="indefinite"/>
    </rect>
  </g>
  ${frameBorder(W, H, p.panelBorder, 14, 1.3, 0.7)}`;

  return svgDoc({ w: W, h: H, title: `${proj.title}: ${proj.description}`, defs, body });
}

/** Animated Armory Equipment Slot Card (anvil sparks / floating gear / metal gleam) */
export function buildArmorySlot(p, slot, idx) {
  const W = 408;
  const H = 88;
  const defs = [
    roundedClipDef(`clip-arm-${idx}`, W, H, 12),
    linearGrad(`arm-bg-${idx}`, [{ o: "0%", c: p.panelBgAlt }, { o: "100%", c: p.panelBg }]),
  ].join("");

  // Animated emblem per slot icon
  let emblem = "";
  if (idx === 0) {
    // Shield with metallic glint
    emblem = `<g transform="translate(36 44) scale(0.95)">
      ${drawKiteShield(p, { x: 0, y: 0, anim: smilTransform({ type: "translate", values: "0 0;0 -2.4;0 0", dur: "4.6s" }) })}
    </g>`;
  } else if (idx === 1) {
    // Gleaming sword + anvil spark puff
    emblem = `<g transform="translate(36 30) scale(0.88)">
      ${drawSword(p, { x: 0, y: 0, rot: 22, gleam: true })}
      ${drawMote({ cx: 4, cy: 22, r: 1.8, color: p.ember, dx: 12, dy: -16, dur: "2.8s" })}
      ${drawMote({ cx: -2, cy: 24, r: 1.4, color: p.sunCore, dx: -10, dy: -14, dur: "3.2s", begin: "0.7s" })}
    </g>`;
  } else {
    // Rotating floating medieval compass / astrolabe gear
    emblem = `<g transform="translate(36 44)">
      <g>
        <animateTransform attributeName="transform" type="rotate" values="0 0 0;360 0 0" dur="18s" repeatCount="indefinite"/>
        <circle cx="0" cy="0" r="15" fill="none" stroke="${p.accent}" stroke-width="2" stroke-dasharray="6 4"/>
        <circle cx="0" cy="0" r="8" fill="${p.tabard}" stroke="${p.helmMid}" stroke-width="1.4"/>
      </g>
      <circle cx="0" cy="0" r="3" fill="${p.rim}"/>
    </g>`;
  }

  const itemsText = (slot.items || []).map((it) => String(it).replace(/TODO\(me\):.*/, "TODO(me)")).join("  ·  ");
  const lines = wrapText(itemsText, W - 92, "body", 12).slice(0, 2);

  const body = `
  <g clip-path="url(#clip-arm-${idx})">
    <rect width="${W}" height="${H}" fill="url(#arm-bg-${idx})"/>
    <circle cx="36" cy="44" r="24" fill="${p.panelBg}" stroke="${p.accent}" stroke-width="1.1" opacity="0.72"/>
    ${emblem}
    ${outlineText(slot.slot, 74, 30, { font: "display", size: 12.2, fill: p.accent, letterSpacing: 0.4 })}
    ${lines.map((ln, li) => outlineText(ln, 74, 52 + li * 16, { font: "body", size: 12, fill: p.textSecondary })).join("")}
  </g>
  ${frameBorder(W, H, p.panelBorder, 12, 1.2, 0.6)}`;

  return svgDoc({ w: W, h: H, title: `${slot.slot}: ${itemsText}`, defs, body });
}

/** Scrolls of Learning: Candle flicker + animated quill writing timeline spine */
export function buildEducation(p, eduList) {
  const W = 840;
  const H = 156;
  const defs = [
    roundedClipDef("clip-edu", W, H, 14),
    linearGrad("edu-bg", [{ o: "0%", c: p.panelBgAlt }, { o: "100%", c: p.panelBg }]),
    radialGrad("candle-glow", [
      { o: "0%", c: "#ffd578", a: 0.65 },
      { o: "48%", c: "#f08e35", a: 0.2 },
      { o: "100%", c: "#f08e35", a: 0 },
    ]),
  ].join("");

  const entries = (eduList || []).slice(0, 2);
  const itemsSvg = entries.map((e, i) => {
    const y = 52 + i * 54;
    return `<g>
      <circle cx="96" cy="${y + 4}" r="6" fill="${p.panelBg}" stroke="${p.accent}" stroke-width="2"/>
      <circle cx="96" cy="${y + 4}" r="2.5" fill="${p.ember}"/>
      ${outlineText(e.years, 118, y + 8, { font: "display", size: 11, fill: p.accent })}
      ${outlineText(e.institution, 290, y + 4, { font: "display", size: 13, fill: p.textPrimary })}
      ${outlineText(`${e.program}  ·  ${e.focus}`, 290, y + 22, { font: "body", size: 12, fill: p.textSecondary })}
    </g>`;
  }).join("");

  const body = `
  <g clip-path="url(#clip-edu)">
    <rect width="${W}" height="${H}" fill="url(#edu-bg)"/>
    <!-- Parchment header rule -->
    ${outlineText("SCROLLS OF LEARNING", 96, 28, { font: "display", size: 12, fill: p.textMuted, letterSpacing: 1.8 })}
    <!-- Flickering wax candle left -->
    <circle cx="48" cy="90" r="46" fill="url(#candle-glow)">
      <animate attributeName="opacity" values="0.72;0.96;0.68;0.9;0.72" dur="2.6s" repeatCount="indefinite"/>
    </circle>
    <rect x="41" y="96" width="14" height="44" rx="3" fill="#e6d6b5" stroke="${p.leatherDark}" stroke-width="1"/>
    <ellipse cx="48" cy="96" rx="7" ry="2.2" fill="#f5ead4"/>
    <path d="M48,74 C44,82 43,90 48,94 C53,90 52,82 48,74 Z" fill="#f5b44c">
      <animate attributeName="d" values="M48,74 C44,82 43,90 48,94 C53,90 52,82 48,74 Z;M49,71 C43,80 43,90 48,94 C54,88 53,80 49,71 Z;M47,75 C44,82 44,90 48,94 C53,89 52,81 47,75 Z;M48,74 C44,82 43,90 48,94 C53,90 52,82 48,74 Z" dur="1.4s" repeatCount="indefinite"/>
    </path>
    <path d="M48,82 C46,86 46,90 48,93 C50,90 50,86 48,82 Z" fill="#fff4cc"/>
    <!-- Animated self-drawing vertical timeline spine -->
    <line x1="96" y1="46" x2="96" y2="128" stroke="${p.accent}" stroke-width="2" stroke-dasharray="84" stroke-dashoffset="84">
      <animate attributeName="stroke-dashoffset" values="84;0;0;84" keyTimes="0;0.42;0.88;1" dur="9s" repeatCount="indefinite"/>
    </line>
    <!-- Feather quill gliding down timeline spine -->
    <g transform="translate(96 54)">
      <animateTransform attributeName="transform" type="translate" values="96 54;96 122;96 122;96 54" keyTimes="0;0.42;0.88;1" dur="9s" repeatCount="indefinite"/>
      <path d="M0,0 C10,-8 18,-14 24,-19 C19,-11 12,-5 0,0 Z" fill="#e8dcc4" stroke="${p.leatherDark}" stroke-width="0.9"/>
      <line x1="0" y1="0" x2="15" y2="-13" stroke="${p.leather}" stroke-width="0.9"/>
    </g>
    ${itemsSvg}
  </g>
  ${frameBorder(W, H, p.panelBorder, 14, 1.3, 0.65)}`;

  return svgDoc({ w: W, h: H, title: "Scrolls of Learning — Education timeline", defs, body });
}

/** Animated Medal Card (unlocked shines; locked gently sways on chain) */
export function buildMedal(p, m, idx) {
  const W = 132;
  const H = 128;
  const earned = Boolean(m.earned);
  const cx = W / 2;

  const defs = [
    roundedClipDef(`clip-med-${m.id}`, W, H, 12),
    linearGrad(`med-bg-${m.id}`, [{ o: "0%", c: p.panelBgAlt }, { o: "100%", c: p.panelBg }]),
    linearGrad(`med-shine-${m.id}`, [
      { o: "0%", c: "#fff", a: 0 },
      { o: "50%", c: "#fff4d4", a: 0.45 },
      { o: "100%", c: "#fff", a: 0 },
    ], "0%", "0%", "100%", "0%"),
  ].join("");

  const sway = !earned
    ? smilTransform({
        type: "rotate",
        values: `-3.5 ${cx} 8;3.5 ${cx} 8;-3.5 ${cx} 8`,
        keyTimes: "0;0.5;1",
        keySplines: easeSplines(2),
        dur: `${4.6 + idx * 0.4}s`,
      })
    : "";

  const rimCol = earned ? p.accent : p.panelBorder;
  const faceCol = earned ? p.tabard : p.panelBg;
  const label = m.name.length > 16 ? m.name.slice(0, 15) + "…" : m.name;

  const body = `
  <g clip-path="url(#clip-med-${m.id})">
    <rect width="${W}" height="${H}" fill="url(#med-bg-${m.id})"/>
    <!-- Swaying hanging medallion -->
    <g>
      ${sway}
      <line x1="${cx}" y1="0" x2="${cx}" y2="26" stroke="${earned ? p.accent : p.textMuted}" stroke-width="2" stroke-dasharray="${earned ? "0" : "4 3"}"/>
      <polygon points="${cx - 10},24 ${cx + 10},24 ${cx + 14},38 ${cx - 14},38" fill="${earned ? "#a64538" : p.barEmpty}"/>
      <circle cx="${cx}" cy="56" r="24" fill="${faceCol}" stroke="${rimCol}" stroke-width="3"/>
      <circle cx="${cx}" cy="56" r="18" fill="none" stroke="${earned ? p.rim : p.textMuted}" stroke-width="1" stroke-dasharray="3 2" opacity="0.7"/>
      <!-- Center heraldic star -->
      <path d="M${cx},44 L${cx + 4},52 L${cx + 12},53 L${cx + 6},59 L${cx + 7.5},67 L${cx},63 L${cx - 7.5},67 L${cx - 6},59 L${cx - 12},53 L${cx - 4},52 Z"
        fill="${earned ? p.accent : p.textMuted}" opacity="${earned ? 0.96 : 0.42}"/>
      ${earned ? `<rect x="${cx - 32}" y="30" width="22" height="52" fill="url(#med-shine-${m.id})" transform="skewX(-18)">
        <animate attributeName="x" values="${cx - 40};${cx + 40};${cx + 40}" keyTimes="0;0.35;1" dur="4.8s" repeatCount="indefinite"/>
      </rect>` : ""}
    </g>
    ${outlineText(label, cx, 99, { font: "display", size: m.name.length > 13 ? 8.8 : 9.8, fill: earned ? p.textPrimary : p.textSecondary, align: "center" })}
    ${outlineText(earned ? "EARNED" : "LOCKED", cx, 115, { font: "bodyBold", size: 9.5, fill: earned ? p.accent : p.textMuted, align: "center", letterSpacing: 1 })}
  </g>
  ${frameBorder(W, H, rimCol, 12, 1.2, earned ? 0.78 : 0.45)}`;

  return svgDoc({ w: W, h: H, title: `${m.name} (${earned ? "Earned" : "Locked"})`, defs, body });
}

/** Animated Tavern Interior Scene: hearth fire, steaming mug, swinging sign, sleeping cat, resting knight */
export function buildTavern(p, { quote = "", closing = "" } = {}) {
  const W = 840;
  const H = 220;
  const defs = [
    roundedClipDef("clip-tav", W, H, 16),
    linearGrad("tav-wall", [{ o: "0%", c: "#1f1817" }, { o: "100%", c: "#2f221e" }]),
    radialGrad("tav-hearth-glow", [
      { o: "0%", c: "#ffae54", a: 0.56 },
      { o: "42%", c: "#d96a29", a: 0.24 },
      { o: "100%", c: "#000000", a: 0 },
    ]),
  ].join("");

  const signSway = smilTransform({
    type: "rotate",
    values: "-3 696 34;3 696 34;-3 696 34",
    keyTimes: "0;0.5;1",
    keySplines: easeSplines(2),
    dur: "5.2s",
  });

  const qLines = wrapText(quote, 390, "medievalReg", 15).slice(0, 2);

  const body = `
  <g clip-path="url(#clip-tav)">
    <rect width="${W}" height="${H}" fill="url(#tav-wall)"/>
    <!-- Timber wall beams -->
    <rect x="0" y="0" width="${W}" height="18" fill="#171110"/>
    <rect x="0" y="180" width="${W}" height="40" fill="#211815"/>
    <line x1="0" y1="180" x2="${W}" y2="180" stroke="#594032" stroke-width="2"/>
    <rect x="260" y="18" width="14" height="162" fill="#191312" opacity="0.65"/>
    <rect x="590" y="18" width="14" height="162" fill="#191312" opacity="0.65"/>

    <!-- Warm hearth glow across room -->
    <circle cx="136" cy="146" r="175" fill="url(#tav-hearth-glow)">
      <animate attributeName="opacity" values="0.72;0.96;0.78;0.92;0.72" dur="2.9s" repeatCount="indefinite"/>
    </circle>

    <!-- Stone fireplace & crackling hearth fire -->
    <path d="M68,180 L68,94 C68,78 204,78 204,94 L204,180 Z" fill="#3a3333" stroke="#1a1514" stroke-width="2"/>
    <path d="M92,180 L92,118 C92,102 180,102 180,118 L180,180 Z" fill="#140f0f"/>
    <path d="M114,178 C110,158 126,144 132,126 C138,142 146,134 150,148 C156,158 162,166 158,178 Z" fill="#e66e27">
      <animate attributeName="d"
        values="M114,178 C110,158 126,144 132,126 C138,142 146,134 150,148 C156,158 162,166 158,178 Z;M114,178 C108,154 128,138 136,122 C142,138 148,140 152,150 C158,162 162,168 158,178 Z;M114,178 C110,158 126,144 132,126 C138,142 146,134 150,148 C156,158 162,166 158,178 Z"
        dur="1.05s" repeatCount="indefinite"/>
    </path>
    <path d="M124,178 C122,164 132,152 136,142 C142,152 150,164 148,178 Z" fill="#ffd273">
      <animate attributeName="d" values="M124,178 C122,164 132,152 136,142 C142,152 150,164 148,178 Z;M124,178 C121,160 134,148 138,138 C144,148 151,160 148,178 Z;M124,178 C122,164 132,152 136,142 C142,152 150,164 148,178 Z" dur="0.82s" repeatCount="indefinite"/>
    </path>
    ${drawMote({ cx: 136, cy: 142, r: 1.8, color: "#ffd278", dx: 10, dy: -36, dur: "3.4s" })}
    ${drawMote({ cx: 142, cy: 146, r: 1.4, color: "#ff9b42", dx: -8, dy: -42, dur: "3.8s", begin: "1.1s" })}

    <!-- Oak tavern table + steaming mug -->
    <rect x="290" y="142" width="124" height="10" rx="3" fill="#593c2b" stroke="#241711" stroke-width="1"/>
    <rect x="304" y="152" width="10" height="32" fill="#422c20"/>
    <rect x="390" y="152" width="10" height="32" fill="#422c20"/>
    <!-- Wooden mug & rising curl steam -->
    <g transform="translate(342 122)">
      <rect x="0" y="0" width="16" height="20" rx="2" fill="#734d36" stroke="#241711" stroke-width="1"/>
      <path d="M16,4 C22,4 22,16 16,16" fill="none" stroke="#4f3424" stroke-width="2.6"/>
      <ellipse cx="8" cy="1" rx="7.5" ry="2.2" fill="#f0e4ce"/>
      <path d="M4,-2 Q0,-12 6,-22 T4,-38" fill="none" stroke="#e6dfd1" stroke-width="1.6" stroke-linecap="round" opacity="0">
        <animate attributeName="opacity" values="0;0.55;0.25;0" dur="3.6s" repeatCount="indefinite"/>
        <animateTransform attributeName="transform" type="translate" values="0 0;3 -8;6 -16" dur="3.6s" repeatCount="indefinite"/>
      </path>
      <path d="M11,-2 Q16,-14 10,-24 T13,-40" fill="none" stroke="#e6dfd1" stroke-width="1.4" stroke-linecap="round" opacity="0">
        <animate attributeName="opacity" values="0;0.48;0.2;0" dur="4.2s" begin="1.4s" repeatCount="indefinite"/>
        <animateTransform attributeName="transform" type="translate" values="0 0;-2 -8;2 -16" dur="4.2s" begin="1.4s" repeatCount="indefinite"/>
      </path>
    </g>

    <!-- Resting knight silhouette beside table & curled sleeping orange tabby near hearth -->
    ${renderKnightSit(p, { x: 256, y: 180, scale: 0.9, rimSide: "left", headTilt: 14 })}
    ${renderCatCurl(p, { x: 196, y: 184, scale: 1.05, facing: 1, breathDur: "4s" })}

    <!-- Gently swinging hanging tavern sign -->
    <g transform="translate(696 34)">
      <line x1="-22" y1="0" x2="22" y2="0" stroke="#6e533e" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="-14" cy="0" r="2.2" fill="${p.accent}"/>
      <circle cx="14" cy="0" r="2.2" fill="${p.accent}"/>
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-3 0 0;3 0 0;-3 0 0" keyTimes="0;0.5;1" keySplines="${easeSplines(2)}" calcMode="spline" dur="5.2s" repeatCount="indefinite"/>
        <line x1="-14" y1="0" x2="-14" y2="18" stroke="#a68a64" stroke-width="1.4"/>
        <line x1="14" y1="0" x2="14" y2="18" stroke="#a68a64" stroke-width="1.4"/>
        <rect x="-42" y="18" width="84" height="36" rx="6" fill="#3a2a22" stroke="${p.accent}" stroke-width="1.4"/>
        ${outlineText("THE TAVERN", 0, 40, { font: "display", size: 9.2, fill: p.accent, align: "center", letterSpacing: 0.8 })}
      </g>
    </g>

    <!-- Quote & warm resting caption -->
    ${qLines.map((ln, i) => outlineText(ln, 444, 102 + i * 22, { font: "medievalReg", size: 15.5, fill: p.textPrimary })).join("")}
    ${closing ? outlineText(closing, 444, 160, { font: "body", size: 12, fill: p.accent }) : ""}
  </g>
  ${frameBorder(W, H, p.panelBorder, 16, 1.5, 0.7)}`;

  return svgDoc({ w: W, h: H, title: "The Tavern — resting by the hearth fire", defs, body });
}
