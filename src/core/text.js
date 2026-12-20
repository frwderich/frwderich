// Build-time OFL font-to-SVG-path outliner using opentype.js.
// Guarantees 100% consistent typography across GitHub Camo, Safari, Firefox,
// Chrome, and offline renders with zero external font requests or <foreignObject>.

import path from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FONTS_DIR = path.resolve(__dirname, "..", "fonts");

const FONT_FILES = {
  display: "Cinzel.ttf",
  medieval: "Almendra-Bold.ttf",
  medievalReg: "Almendra-Regular.ttf",
  body: "CrimsonText-Regular.ttf",
  bodyBold: "CrimsonText-SemiBold.ttf",
};

const cache = new Map();

function loadFont(key) {
  if (!cache.has(key)) {
    const file = FONT_FILES[key];
    if (!file) throw new Error(`Unknown font key: ${key}`);
    cache.set(key, opentype.loadSync(path.join(FONTS_DIR, file)));
  }
  return cache.get(key);
}

/** Measure advance width of a string in user units. */
export function measureText(text, fontKey = "body", size = 14, letterSpacing = 0) {
  const font = loadFont(fontKey);
  const str = String(text ?? "");
  let w = font.getAdvanceWidth(str, size);
  if (letterSpacing && str.length > 1) w += letterSpacing * (str.length - 1);
  return w;
}

/**
 * Convert text to a crisp SVG <path d="..."> element (no <text> tag, zero font deps).
 */
export function outlineText(
  text,
  x,
  y,
  {
    font = "body",
    size = 14,
    fill = "#f2eadc",
    align = "left",
    letterSpacing = 0,
    opacity = null,
    cls = "",
    id = "",
    extraAttrs = "",
  } = {}
) {
  const str = String(text ?? "");
  if (!str) return "";
  const f = loadFont(font);
  const w = measureText(str, font, size, letterSpacing);
  let startX = x;
  if (align === "center") startX = x - w / 2;
  else if (align === "right") startX = x - w;

  let d = "";
  if (!letterSpacing) {
    d = f.getPath(str, startX, y, size).toPathData(1);
  } else {
    let cx = startX;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      const p = f.getPath(ch, cx, y, size);
      d += p.toPathData(1);
      cx += f.getAdvanceWidth(ch, size) + letterSpacing;
    }
  }
  if (!d) return "";
  const attrs = [
    id ? `id="${id}"` : "",
    cls ? `class="${cls}"` : "",
    `d="${d}"`,
    `fill="${fill}"`,
    opacity !== null ? `opacity="${opacity}"` : "",
    extraAttrs,
  ]
    .filter(Boolean)
    .join(" ");
  return `<path ${attrs}/>`;
}

/** Word-wrap text into lines constrained by maxWidth. */
export function wrapText(text, maxWidth, fontKey = "body", size = 13) {
  const words = String(text ?? "").split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = "";
  for (const word of words) {
    const candidate = cur ? `${cur} ${word}` : word;
    if (cur && measureText(candidate, fontKey, size) > maxWidth) {
      lines.push(cur);
      cur = word;
    } else {
      cur = candidate;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}
