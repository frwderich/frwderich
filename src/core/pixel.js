// Authentic pixel-art SVG primitives:
//  - Run-length-encoded sprite matrices (pxSprite)
//  - Bayer-dithered multi-band pixel skies (pxSkyDither)
//  - Stepped pixel hills, clouds, pines, grass, birds, stars, motes, flames
//  - Beveled RPG pixel window frame with corner rivets (pxFrame)

import { mixHex } from "./palettes.js";
import { smilTransform, smilAnim } from "./svg.js";

/** Emit a crisp integer-aligned pixel rectangle. */
export function pxRect(x, y, w, h, fill, attrs = "") {
  if (w <= 0 || h <= 0) return "";
  return `<rect x="${Math.round(x)}" y="${Math.round(y)}" width="${Math.round(w)}" height="${Math.round(h)}" fill="${fill}"${attrs ? " " + attrs : ""}/>`;
}

/**
 * Compile an ASCII sprite grid into minimal horizontally merged <rect> runs.
 * Use '.' or ' ' for transparent pixels.
 */
export function pxSprite(rows, palette, { x = 0, y = 0, scale = 1, flipX = false, opacity = null } = {}) {
  const height = rows.length;
  const width = Math.max(0, ...rows.map((r) => r.length));
  const rects = [];

  for (let ry = 0; ry < height; ry++) {
    const raw = rows[ry].padEnd(width, ".");
    const row = flipX ? raw.split("").reverse().join("") : raw;
    let rx = 0;
    while (rx < width) {
      const ch = row[rx];
      if (ch === "." || ch === " " || !palette[ch]) {
        rx++;
        continue;
      }
      const col = palette[ch];
      let end = rx + 1;
      while (end < width && row[end] === ch) end++;
      const rw = (end - rx) * scale;
      const rh = scale;
      const px = x + rx * scale;
      const py = y + ry * scale;
      rects.push(`<rect x="${px}" y="${py}" width="${rw}" height="${rh}" fill="${col}"/>`);
      rx = end;
    }
  }

  if (opacity !== null) {
    return `<g opacity="${opacity}">${rects.join("")}</g>`;
  }
  return rects.join("");
}

/**
 * Retro 16-bit beveled RPG pixel window frame with notched corners and corner rivets.
 */
export function pxFrame(w, h, borderCol, { highlightCol = null, darkCol = "#0d111a", rivetCol = null, notch = 2 } = {}) {
  const hi = highlightCol || mixHex(borderCol, "#ffffff", 0.28);
  const rv = rivetCol || hi;
  const parts = [];
  if (notch <= 0) {
    parts.push(pxRect(0, 0, w, 1, borderCol));
    parts.push(pxRect(0, h - 1, w, 1, borderCol));
    parts.push(pxRect(0, 0, 1, h, borderCol));
    parts.push(pxRect(w - 1, 0, 1, h, borderCol));
  } else {
    // Outer dark contour
    parts.push(pxRect(notch, 0, w - notch * 2, 1, darkCol));
    parts.push(pxRect(notch, h - 1, w - notch * 2, 1, darkCol));
    parts.push(pxRect(0, notch, 1, h - notch * 2, darkCol));
    parts.push(pxRect(w - 1, notch, 1, h - notch * 2, darkCol));
    // Notch corners
    parts.push(pxRect(1, 1, 1, 1, borderCol));
    parts.push(pxRect(w - 2, 1, 1, 1, borderCol));
    parts.push(pxRect(1, h - 2, 1, 1, borderCol));
    parts.push(pxRect(w - 2, h - 2, 1, 1, borderCol));
    // Inner colored bevel (top & left slightly brighter)
    parts.push(pxRect(notch, 1, w - notch * 2, 1, hi));
    parts.push(pxRect(1, notch, 1, h - notch * 2, hi));
    parts.push(pxRect(notch, h - 2, w - notch * 2, 1, borderCol));
    parts.push(pxRect(w - 2, notch, 1, h - notch * 2, borderCol));
    // Subtle corner rivets
    if (w >= 40 && h >= 24) {
      parts.push(pxRect(3, 3, 1, 1, rv));
      parts.push(pxRect(w - 4, 3, 1, 1, rv));
      parts.push(pxRect(3, h - 4, 1, 1, rv));
      parts.push(pxRect(w - 4, h - 4, 1, 1, rv));
    }
  }
  return parts.join("");
}

/**
 * 4-color classic retro Bayer/checkerboard dithered pixel sky.
 * Produces authentic 16-bit SNES/GBA sky banding using clean <rect> & <pattern>.
 */
export function pxSkyDither(id, w, h, colors, { bandRatios = null } = {}) {
  const n = colors.length;
  const stops = bandRatios || colors.map((_, i) => i / n);
  const defs = [];
  const layers = [];

  for (let i = 0; i < n - 1; i++) {
    const pid = `dth-${id}-${i}`;
    // 2x2 checkerboard pattern transitioning band i -> band i+1
    defs.push(
      `<pattern id="${pid}" width="2" height="2" patternUnits="userSpaceOnUse">` +
        `<rect x="0" y="0" width="2" height="2" fill="${colors[i]}"/>` +
        `<rect x="0" y="0" width="1" height="1" fill="${colors[i + 1]}"/>` +
        `<rect x="1" y="1" width="1" height="1" fill="${colors[i + 1]}"/>` +
      `</pattern>`
    );
    // 4x4 sparse pattern (25% next color)
    const pid25 = `dth25-${id}-${i}`;
    defs.push(
      `<pattern id="${pid25}" width="4" height="4" patternUnits="userSpaceOnUse">` +
        `<rect x="0" y="0" width="4" height="4" fill="${colors[i]}"/>` +
        `<rect x="0" y="0" width="1" height="1" fill="${colors[i + 1]}"/>` +
        `<rect x="2" y="2" width="1" height="1" fill="${colors[i + 1]}"/>` +
      `</pattern>`
    );
    // 4x4 dense pattern (75% next color)
    const pid75 = `dth75-${id}-${i}`;
    defs.push(
      `<pattern id="${pid75}" width="4" height="4" patternUnits="userSpaceOnUse">` +
        `<rect x="0" y="0" width="4" height="4" fill="${colors[i + 1]}"/>` +
        `<rect x="1" y="0" width="1" height="1" fill="${colors[i]}"/>` +
        `<rect x="3" y="2" width="1" height="1" fill="${colors[i]}"/>` +
      `</pattern>`
    );
  }

  for (let i = 0; i < n; i++) {
    const y0 = Math.round(stops[i] * h);
    const y1 = i < n - 1 ? Math.round(stops[i + 1] * h) : h;
    const bh = Math.max(1, y1 - y0);
    layers.push(pxRect(0, y0, w, bh, colors[i]));
    if (i < n - 1 && bh >= 6) {
      const strip = Math.max(1, Math.min(3, Math.floor(bh / 6)));
      layers.push(pxRect(0, y1 - strip * 3, w, strip, `url(#dth25-${id}-${i})`));
      layers.push(pxRect(0, y1 - strip * 2, w, strip, `url(#dth-${id}-${i})`));
      layers.push(pxRect(0, y1 - strip, w, strip, `url(#dth75-${id}-${i})`));
    } else if (i < n - 1 && bh >= 3) {
      layers.push(pxRect(0, y1 - 2, w, 2, `url(#dth-${id}-${i})`));
    }
  }

  return { defs: defs.join(""), body: layers.join("") };
}

/**
 * Stepped pixel circle (filled) using clean horizontal <rect> spans.
 */
export function pxCircle(cx, cy, r, fill, { opacity = null } = {}) {
  const rr = Math.round(r);
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const parts = [];
  for (let dy = -rr; dy <= rr; dy++) {
    const dx = Math.floor(Math.sqrt(rr * rr - dy * dy) + 0.35);
    parts.push(`<rect x="${icx - dx}" y="${icy + dy}" width="${dx * 2 + 1}" height="1" fill="${fill}"/>`);
  }
  const joined = parts.join("");
  return opacity !== null ? `<g opacity="${opacity}">${joined}</g>` : joined;
}

/**
 * Stepped pixel ellipse (filled) using horizontal <rect> spans.
 */
export function pxEllipse(cx, cy, rx, ry, fill, { opacity = null } = {}) {
  const irx = Math.max(1, Math.round(rx));
  const iry = Math.max(1, Math.round(ry));
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const parts = [];
  for (let dy = -iry; dy <= iry; dy++) {
    const frac = 1 - (dy * dy) / (iry * iry + 0.25);
    const dx = Math.max(0, Math.round(irx * Math.sqrt(Math.max(0, frac))));
    parts.push(`<rect x="${icx - dx}" y="${icy + dy}" width="${dx * 2 + 1}" height="1" fill="${fill}"/>`);
  }
  const joined = parts.join("");
  return opacity !== null ? `<g opacity="${opacity}">${joined}</g>` : joined;
}

/**
 * Stepped pixel ellipse ring (for water ripples!).
 */
export function pxEllipseRing(cx, cy, rx, ry, fill) {
  const irx = Math.max(1, Math.round(rx));
  const iry = Math.max(1, Math.round(ry));
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const parts = [];
  for (let dy = -iry; dy <= iry; dy++) {
    const frac = 1 - (dy * dy) / (iry * iry + 0.25);
    const dx = Math.max(0, Math.round(irx * Math.sqrt(Math.max(0, frac))));
    if (Math.abs(dy) === iry) {
      parts.push(`<rect x="${icx - Math.max(1, Math.floor(dx * 0.7))}" y="${icy + dy}" width="${Math.max(3, Math.floor(dx * 1.4) + 1)}" height="1" fill="${fill}"/>`);
    } else {
      parts.push(`<rect x="${icx - dx}" y="${icy + dy}" width="1" height="1" fill="${fill}"/>`);
      parts.push(`<rect x="${icx + dx}" y="${icy + dy}" width="1" height="1" fill="${fill}"/>`);
    }
  }
  return parts.join("");
}

/**
 * Stepped pixel hill layer rendered as integer vertical columns grouped into crisp runs.
 * Guarantee seamless tiling when heightFn(0) === heightFn(w).
 */
export function pxHill(w, h, heightFn, fill, { rimColor = null, rimHeight = 1, xOffset = 0, step = 2 } = {}) {
  const cols = [];
  for (let x = 0; x < w; x += step) {
    const y = Math.round(heightFn(x));
    cols.push({ x: xOffset + x, y, w: Math.min(step, w - x) });
  }
  // Merge adjacent equal-height columns
  const merged = [];
  for (const c of cols) {
    const last = merged[merged.length - 1];
    if (last && last.y === c.y) {
      last.w += c.w;
    } else {
      merged.push({ ...c });
    }
  }
  const body = merged.map((m) => `<rect x="${m.x}" y="${m.y}" width="${m.w}" height="${Math.max(1, h - m.y)}" fill="${fill}"/>`).join("");
  const rim = rimColor
    ? merged.map((m) => `<rect x="${m.x}" y="${m.y}" width="${m.w}" height="${rimHeight}" fill="${rimColor}"/>`).join("")
    : "";
  return body + rim;
}

/** Stepped pixel cloud sprite with flat shaded base. */
export function pxCloud(p, { x = 0, y = 14, scale = 1, opacity = 0.85, drift = null } = {}) {
  const grid = [
    "..........MMMMMM................",
    "........MMMMMMMMMM..............",
    "...MMMM.MMMMMMMMMMM..MMMM.......",
    "..MMMMMMMMMMMMMMMMMMMMMMMMM.....",
    ".MMMMMMMMMMMMMMMMMMMMMMMMMMMM...",
    "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMM..",
    "SSSSSSSSSSSSSSSSSSSSSSSSSSSSSS..",
  ];
  const sprite = pxSprite(grid, { M: p.cloudMain, S: p.cloudShade }, { x: 0, y: 0, scale });
  const anim = drift
    ? smilTransform({
        type: "translate",
        values: drift.values,
        dur: drift.dur,
        begin: drift.begin || "0s",
      })
    : "";
  return `<g transform="translate(${Math.round(x)} ${Math.round(y)})" opacity="${opacity}"><g>${anim}${sprite}</g></g>`;
}

/** Crisp pixel pine tree with tiered stepped boughs and optional rim side. */
export function pxPine(p, { x = 0, y = 0, h = 24, color = null, rim = null, rimSide = "right", sway = false, swayDur = "7s", begin = "0s" } = {}) {
  const col = color || p.tree;
  const ih = Math.max(10, Math.round(h));
  const trunkH = Math.max(2, Math.round(ih * 0.2));
  const trunkW = ih >= 30 ? 3 : 2;
  const parts = [];

  // Trunk
  parts.push(pxRect(-Math.floor(trunkW / 2), -trunkH, trunkW, trunkH, p.leatherDark || col));

  // Stepped bough silhouette row-by-row
  const topY = -ih;
  const foliageH = ih - trunkH;
  for (let i = 0; i < foliageH; i++) {
    const t = i / Math.max(1, foliageH - 1);
    // Three overlapping pine tiers
    const tier = (t * 3) % 1;
    const baseHalf = Math.round(t * ih * 0.24 + tier * (1.2 + t * 2.2));
    const hw = Math.max(i === 0 ? 0 : 1, baseHalf);
    const ry = topY + i;
    parts.push(pxRect(-hw, ry, hw * 2 + 1, 1, col));
    if (rim && hw >= 1 && i % 2 === 0) {
      if (rimSide === "right") parts.push(pxRect(hw, ry, 1, 1, rim, 'opacity="0.48"'));
      else parts.push(pxRect(-hw, ry, 1, 1, rim, 'opacity="0.48"'));
    }
  }

  const swayAnim = sway
    ? smilTransform({
        type: "translate",
        values: "0 0;1 0;0 0;-1 0;0 0",
        keyTimes: "0;0.25;0.5;0.75;1",
        calcMode: "discrete",
        dur: swayDur,
        begin,
      })
    : "";

  // Only shift top foliage slightly when swaying so trunk stays firmly planted!
  const inner = sway ? `<g>${swayAnim}${parts.slice(1).join("")}</g>` : parts.slice(1).join("");
  return `<g transform="translate(${Math.round(x)} ${Math.round(y)})">${parts[0]}${inner}</g>`;
}

/** Crisp pixel grass tuft with subtle 2-frame breeze sway. */
export function pxGrass(p, x, y, { scale = 1, color = null, hi = null, dur = "3.6s", begin = "0s" } = {}) {
  const c = color || p.grass;
  const h = hi || p.grassHi;
  const f1 = pxSprite(
    [
      "..h..",
      "c.h.c",
      "c.h.c",
      ".chc.",
    ],
    { c, h },
    { x: -2 * scale, y: -4 * scale, scale }
  );
  const f2 = pxSprite(
    [
      "...h.",
      ".c.hc",
      ".chc.",
      ".chc.",
    ],
    { c, h },
    { x: -2 * scale, y: -4 * scale, scale }
  );
  return `<g transform="translate(${Math.round(x)} ${Math.round(y)})">
    <g visibility="visible">
      ${smilAnim({ attr: "visibility", values: "visible;hidden;visible", keyTimes: "0;0.5;1", calcMode: "discrete", dur, begin })}
      ${f1}
    </g>
    <g visibility="hidden">
      ${smilAnim({ attr: "visibility", values: "hidden;visible;hidden", keyTimes: "0;0.5;1", calcMode: "discrete", dur, begin })}
      ${f2}
    </g>
  </g>`;
}

/** Pixel bird V-sprite flapping between 2 discrete frames while crossing sky. */
export function pxBird(color, { startX = -12, endX = 292, y = 26, dur = "24s", begin = "0s", flapDur = "0.7s" } = {}) {
  const up = pxSprite(
    [
      "c...c",
      ".c.c.",
      "..c..",
    ],
    { c: color },
    { x: -2, y: -1 }
  );
  const down = pxSprite(
    [
      "..c..",
      ".c.c.",
      "c...c",
    ],
    { c: color },
    { x: -2, y: -1 }
  );
  const midY = y - 6;
  return `<g>
    <animateMotion path="M${startX},${y} Q${Math.round((startX + endX) / 2)},${midY} ${endX},${y + 2}" dur="${dur}" begin="${begin}" repeatCount="indefinite"/>
    <g visibility="visible">
      ${smilAnim({ attr: "visibility", values: "visible;hidden;visible", keyTimes: "0;0.5;1", calcMode: "discrete", dur: flapDur })}
      ${up}
    </g>
    <g visibility="hidden">
      ${smilAnim({ attr: "visibility", values: "hidden;visible;hidden", keyTimes: "0;0.5;1", calcMode: "discrete", dur: flapDur })}
      ${down}
    </g>
  </g>`;
}

/** Ambient glowing pixel mote / firefly / pollen speck. */
export function pxMote({ x, y, color, size = 1, dx = 6, dy = -6, dur = "7s", begin = "0s", maxOpacity = 0.85 }) {
  return `<rect x="${Math.round(x)}" y="${Math.round(y)}" width="${size}" height="${size}" fill="${color}" opacity="0">
    ${smilTransform({
      type: "translate",
      values: `0 0;${Math.round(dx)} ${Math.round(dy)};${Math.round(-dx * 0.5)} ${Math.round(dy * 1.4)};0 0`,
      keyTimes: "0;0.38;0.74;1",
      dur,
      begin,
    })}
    ${smilAnim({
      attr: "opacity",
      values: `0;${maxOpacity};${(maxOpacity * 0.35).toFixed(2)};${maxOpacity};0`,
      keyTimes: "0;0.24;0.55;0.82;1",
      dur,
      begin,
    })}
  </rect>`;
}

/** Stepped diagonal pixel sun shafts. */
export function pxLightShafts(color, { x0 = 180, count = 3, h = 96, opacity = 0.08, slant = -18 } = {}) {
  let out = "";
  for (let i = 0; i < count; i++) {
    const sx = x0 + i * 24;
    const w = i % 2 === 0 ? 9 : 6;
    const strips = [];
    const steps = 12;
    const sh = Math.ceil(h / steps);
    for (let s = 0; s < steps; s++) {
      const dx = Math.round((s / steps) * slant);
      strips.push(`<rect x="${sx + dx}" y="${s * sh}" width="${w}" height="${sh}" fill="${color}"/>`);
    }
    const baseOp = (opacity * (i % 2 === 0 ? 1 : 0.65)).toFixed(3);
    out += `<g opacity="${baseOp}">
      ${smilAnim({
        attr: "opacity",
        values: `${(opacity * 0.45).toFixed(3)};${baseOp};${(opacity * 0.45).toFixed(3)}`,
        dur: `${8 + i * 2}s`,
      })}
      ${strips.join("")}
    </g>`;
  }
  return out;
}

/** Crisp pixel twinkling star field (single pixels & plus-shaped stars). */
export function pxStars(count = 36, { w = 280, maxH = 54, color = "#e8edf7" } = {}) {
  let out = "";
  for (let i = 0; i < count; i++) {
    const sx = ((i * 73 + 17) % (w - 10)) + 5;
    const sy = ((i * 31 + 7) % maxH) + 3;
    const dur = (3.2 + (i % 5) * 1.1).toFixed(1);
    const begin = ((i * 0.37) % 4).toFixed(2);
    out += `<rect x="${sx}" y="${sy}" width="1" height="1" fill="${color}" opacity="0.4">
      ${smilAnim({ attr: "opacity", values: "0.2;1;0.35;0.9;0.2", dur, begin })}
    </rect>`;
    if (i % 9 === 0) {
      out += `<g opacity="0">
        ${smilAnim({ attr: "opacity", values: "0;0.75;0", dur, begin })}
        <rect x="${sx - 1}" y="${sy}" width="1" height="1" fill="${color}"/>
        <rect x="${sx + 1}" y="${sy}" width="1" height="1" fill="${color}"/>
        <rect x="${sx}" y="${sy - 1}" width="1" height="1" fill="${color}"/>
        <rect x="${sx}" y="${sy + 1}" width="1" height="1" fill="${color}"/>
      </g>`;
    }
  }
  return out;
}

/** A quiet, slightly brighter fixed star that marks the Prince's north. */
export function pxPrinceStar(x, y, { color = "#dce6f5", dur = "9s", begin = "0s" } = {}) {
  return `<g fill="${color}">
    ${smilAnim({ attr: "opacity", values: "0.36;0.62;0.36", keyTimes: "0;0.5;1", dur, begin })}
    <rect x="${Math.round(x)}" y="${Math.round(y)}" width="1" height="3"/>
    <rect x="${Math.round(x - 1)}" y="${Math.round(y + 1)}" width="3" height="1"/>
  </g>`;
}

/** Tiny cool-toned rose under a glass dome with a faint phase-colored glow. */
export function pxRoseDome(p, x, y) {
  return `<g transform="translate(${Math.round(x)} ${Math.round(y)})">
    ${pxEllipse(0, 0, 9, 3, p.accentSoft, { opacity: 0.12 })}
    ${pxRect(-5, -11, 10, 1, p.helmLight, 'opacity="0.72"')}
    ${pxRect(-4, -12, 8, 1, p.helmLight, 'opacity="0.5"')}
    ${pxRect(-6, -10, 1, 6, p.helmLight, 'opacity="0.6"')}
    ${pxRect(5, -10, 1, 6, p.helmLight, 'opacity="0.6"')}
    ${pxRect(-5, -4, 10, 1, p.helmLight, 'opacity="0.72"')}
    ${pxRect(-1, -7, 2, 3, p.tree)}
    ${pxRect(-3, -9, 2, 2, p.accentSoft)}
    ${pxRect(-1, -10, 2, 2, p.helmLight)}
    ${pxRect(1, -9, 2, 2, p.accentSoft)}
    ${pxRect(-1, -8, 2, 2, p.accentSoft)}
    ${pxRect(-4, -3, 8, 1, p.leatherDark)}
  </g>`;
}
