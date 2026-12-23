#!/usr/bin/env node
// Guardrails for small, self-contained SVG images embedded in GitHub README files.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ASSETS = path.join(ROOT, "assets");
const MAX_ASSET_BYTES = 100 * 1024;
const errors = [];
const files = fs.readdirSync(ASSETS).filter((name) => name.endsWith(".svg"));

for (const name of files) {
  const rel = `assets/${name}`;
  const source = fs.readFileSync(path.join(ASSETS, name), "utf8");
  const bytes = Buffer.byteLength(source, "utf8");
  if (!/<svg\b[^>]*viewBox="0 0 \d+ \d+"/i.test(source)) errors.push(`${rel}: missing a numeric viewBox`);
  if (!/<title>/i.test(source) || !/<desc>/i.test(source)) errors.push(`${rel}: missing accessible title or description`);
  if (bytes > MAX_ASSET_BYTES) errors.push(`${rel}: ${(bytes / 1024).toFixed(1)} KB exceeds 100 KB`);
  for (const [label, pattern] of [
    ["script", /<script\b/i],
    ["foreignObject", /<foreignObject\b/i],
    ["animation", /<(?:animate|animateTransform|animateMotion|set)\b/i],
    ["external image", /<image\b/i],
    ["external reference", /(?:href\s*=\s*["']\s*https?:|url\(\s*["']?\s*https?:)/i],
  ]) {
    if (pattern.test(source)) errors.push(`${rel}: contains unsupported ${label} content`);
  }
}

if (files.length !== 3) errors.push(`Expected exactly 3 self-contained SVG panels; found ${files.length}`);
const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
if (/<script\b|<style\b|<iframe\b|\sstyle=/i.test(readme)) errors.push("README.md: contains HTML or styling unsupported by GitHub profile rendering");
if (/TODO\(me\)|pixel-art|8-bit|retro gaming|scanline|glitch/i.test(readme)) errors.push("README.md: contains an old visual motif or an unfilled public placeholder");
if (/Animated|animation|motion/i.test(readme)) errors.push("README.md: describes image animation that GitHub does not support");

if (errors.length) {
  console.error("SVG lint failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  const bytes = files.reduce((total, name) => total + fs.statSync(path.join(ASSETS, name)).size, 0);
  console.log(`SVG lint passed: ${files.length} static assets, ${(bytes / 1024).toFixed(1)} KB total, no animation or external references.`);
}
