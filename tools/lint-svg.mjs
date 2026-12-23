#!/usr/bin/env node
// Hard SVG linter enforcing every self-contained animated SVG constraint:
//  - Zero <script>
//  - Zero <foreignObject>
//  - Zero external http(s) / @import / external href or url() refs
//  - Every SVG uses crispEdges for pixel-art rendering
//  - Size budgets: hero/day-cycle < 700 KB, every other SVG < 350 KB, active page total < 3 MB

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ASSETS_DIR = path.join(ROOT, "assets");
const CURRENT_DIR = path.join(ASSETS_DIR, "current");

const HERO_LIMIT = 700 * 1024;
const OTHER_LIMIT = 350 * 1024;
const TOTAL_ACTIVE_LIMIT = 3 * 1024 * 1024;

function walkSvgs(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results = results.concat(walkSvgs(full));
    else if (entry.name.endsWith(".svg")) results.push(full);
  }
  return results;
}

const svgs = walkSvgs(ASSETS_DIR);
const errors = [];
let maxHero = 0;
let maxOther = 0;

for (const file of svgs) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  const raw = fs.readFileSync(file, "utf8");
  const size = Buffer.byteLength(raw, "utf8");
  const isHero = rel.endsWith("/hero.svg") || rel.endsWith("day-cycle.svg");

  if (isHero) maxHero = Math.max(maxHero, size);
  else maxOther = Math.max(maxOther, size);

  if (isHero && size > HERO_LIMIT) errors.push(`${rel}: hero size ${(size / 1024).toFixed(1)} KB > 700 KB`);
  if (!isHero && size > OTHER_LIMIT) errors.push(`${rel}: size ${(size / 1024).toFixed(1)} KB > 350 KB`);

  if (/<script\b/i.test(raw)) errors.push(`${rel}: contains <script>`);
  if (/<foreignObject\b/i.test(raw)) errors.push(`${rel}: contains <foreignObject>`);
  if (!/<svg\b[^>]*shape-rendering="crispEdges"/i.test(raw)) errors.push(`${rel}: missing crispEdges rendering`);
  if (/@import\b/i.test(raw)) errors.push(`${rel}: contains @import`);
  if (/<text\b/i.test(raw)) errors.push(`${rel}: contains <text> (text must be outlined vector paths)`);
  if (/href\s*=\s*["']\s*https?:/i.test(raw)) errors.push(`${rel}: contains external http(s) href`);
  if (/url\(\s*["']?\s*https?:/i.test(raw)) errors.push(`${rel}: contains external url()`);
  if (!/prefers-reduced-motion/i.test(raw)) errors.push(`${rel}: missing prefers-reduced-motion rule`);
}

// Check active README asset budget
const activeSvgs = walkSvgs(CURRENT_DIR);
const totalActive = activeSvgs.reduce((acc, f) => acc + fs.statSync(f).size, 0);
if (totalActive > TOTAL_ACTIVE_LIMIT) {
  errors.push(`assets/current/: total ${(totalActive / 1024 / 1024).toFixed(2)} MB > 3 MB`);
}

// Also verify README.md has no forbidden HTML/CSS
const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
for (const bad of ["<script", "<style", "<iframe", " style=", ".gif", "crispEdges"]) {
  if (readme.toLowerCase().includes(bad.toLowerCase())) {
    errors.push(`README.md: contains forbidden token "${bad}"`);
  }
}

console.log(`Linted ${svgs.length} SVGs`);
console.log(`  Max hero/day-cycle : ${(maxHero / 1024).toFixed(1)} KB (limit 700 KB)`);
console.log(`  Max other SVG      : ${(maxOther / 1024).toFixed(1)} KB (limit 350 KB)`);
console.log(`  Active page total  : ${(totalActive / 1024).toFixed(1)} KB across ${activeSvgs.length} SVGs (limit 3072 KB)`);

if (errors.length > 0) {
  console.error("\nLINT FAILED:");
  for (const e of errors) console.error("  -", e);
  process.exit(1);
}
console.log("SVG LINT PASSED: 0 violations!");
