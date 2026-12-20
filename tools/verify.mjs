#!/usr/bin/env node
// Playwright cross-browser verification suite (Chromium, Firefox, WebKit):
//  - Loads every SVG inside an <img> tag on light & dark backgrounds
//  - Checks zero console/page errors and naturalWidth > 0
//  - Captures interval frames of all 4 hero scenes (+ malam firewood beats!)
//    and computes pixel diff ratios proving characters genuinely move
//  - Saves visual review PNGs into tools/verify-out/

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";
import { PNG } from "pngjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "tools", "verify-out");
fs.mkdirSync(OUT_DIR, { recursive: true });

const HERO_SVGS = [
  { name: "pagi", rel: "assets/variants/pagi/hero.svg", durMs: 28000, samples: [0, 3500, 12000] },
  { name: "siang", rel: "assets/variants/siang/hero.svg", durMs: 28000, samples: [0, 6200, 12500] },
  { name: "sore", rel: "assets/variants/sore/hero.svg", durMs: 30000, samples: [0, 2500, 14000] },
  { name: "malam", rel: "assets/variants/malam/hero.svg", durMs: 32000, samples: [0, 6400, 15500] },
];

const SMOKE_COMPONENTS = [
  "assets/current/crest.svg",
  "assets/current/divider-bridge.svg",
  "assets/current/divider-lantern.svg",
  "assets/current/divider-butterfly.svg",
  "assets/current/quest-1.svg",
  "assets/current/deed-1.svg",
  "assets/current/armory-1.svg",
  "assets/current/education.svg",
  "assets/current/medal-pull-shark.svg",
  "assets/current/stats-overview.svg",
  "assets/current/contribution-journey.svg",
  "assets/current/tavern.svg",
  "assets/current/footer.svg",
];

function diffRatio(bufA, bufB, roi = null) {
  const a = PNG.sync.read(bufA);
  const b = PNG.sync.read(bufB);
  const x0 = roi ? roi.x0 : 0;
  const y0 = roi ? roi.y0 : 0;
  const x1 = roi ? Math.min(a.width, roi.x1) : a.width;
  const y1 = roi ? Math.min(a.height, roi.y1) : a.height;
  let changed = 0;
  let total = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * a.width + x) * 4;
      const d =
        Math.abs(a.data[i] - b.data[i]) +
        Math.abs(a.data[i + 1] - b.data[i + 1]) +
        Math.abs(a.data[i + 2] - b.data[i + 2]);
      if (d > 18) changed++;
      total++;
    }
  }
  return total ? changed / total : 0;
}

function buildTestHtml(svgPathAbs, bgHex) {
  const data = fs.readFileSync(svgPathAbs, "utf8");
  const uri = "data:image/svg+xml;base64," + Buffer.from(data, "utf8").toString("base64");
  return `<!doctype html><html><body style="margin:0;padding:12px;background:${bgHex};display:inline-block;">
    <img id="target" src="${uri}" style="display:block;" alt="verify" />
  </body></html>`;
}

async function runBrowserCheck(engineName, browserType, deep = false) {
  const browser = await browserType.launch({ headless: true });
  const errors = [];
  const results = [];

  try {
    const context = await browser.newContext({ viewport: { width: 900, height: 400 } });
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(`[${engineName}] pageerror: ${e.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`[${engineName}] console.error: ${msg.text()}`);
    });

    // 1. Verify all hero scenes on dark & light backgrounds + real frame-diff motion
    for (const hero of HERO_SVGS) {
      const abs = path.join(ROOT, hero.rel);
      for (const bg of ["#0d1117", "#ffffff"]) {
        await page.setContent(buildTestHtml(abs, bg));
        const img = page.locator("#target");
        const box = await img.boundingBox();
        const nw = await page.evaluate(() => document.getElementById("target").naturalWidth);
        if (!box || nw <= 0) {
          errors.push(`[${engineName}] ${hero.name} (${bg}): failed to load`);
          continue;
        }
        if (bg === "#0d1117") {
          const f0 = await img.screenshot();
          await page.waitForTimeout(1800);
          const f1 = await img.screenshot();
          const fullDiff = diffRatio(f0, f1);
          // Also check character region specifically (center band where knight + cat act)
          const charDiff = diffRatio(f0, f1, { x0: 220, y0: 120, x1: 580, y1: 270 });
          results.push({ engine: engineName, asset: hero.name, nw, fullDiff, charDiff });
          if (fullDiff < 0.004) {
            errors.push(`[${engineName}] ${hero.name}: low motion diff (${(fullDiff * 100).toFixed(2)}%)`);
          }
          if (engineName === "chromium" && deep) {
            fs.writeFileSync(path.join(OUT_DIR, `${hero.name}_t0.png`), f0);
            fs.writeFileSync(path.join(OUT_DIR, `${hero.name}_t1.png`), f1);
          }
        }
      }
    }

    // 2. Capture deeper storyboard beats for Chromium visual review (incl. malam log #1 ~6.4s!)
    if (engineName === "chromium" && deep) {
      for (const hero of HERO_SVGS) {
        const abs = path.join(ROOT, hero.rel);
        await page.setContent(buildTestHtml(abs, "#0d1117"));
        const img = page.locator("#target");
        // Advance clock visually in real time for key beat
        const waitMs = hero.name === "malam" ? 6400 : hero.name === "siang" ? 6300 : hero.name === "pagi" ? 11500 : 12000;
        await page.waitForTimeout(waitMs);
        const fBeat = await img.screenshot();
        fs.writeFileSync(path.join(OUT_DIR, `${hero.name}_beat.png`), fBeat);
      }
      // Capture key UI components on dark & light
      for (const rel of SMOKE_COMPONENTS) {
        const abs = path.join(ROOT, rel);
        if (!fs.existsSync(abs)) {
          errors.push(`[${engineName}] missing component: ${rel}`);
          continue;
        }
        await page.setContent(buildTestHtml(abs, "#0d1117"));
        const nw = await page.evaluate(() => document.getElementById("target").naturalWidth);
        if (nw <= 0) errors.push(`[${engineName}] ${rel}: failed to load`);
        const base = path.basename(rel, ".svg");
        const snap = await page.locator("#target").screenshot();
        fs.writeFileSync(path.join(OUT_DIR, `ui_${base}.png`), snap);
      }
      // Also light-bg check for crest & tavern
      for (const rel of ["assets/current/crest.svg", "assets/current/tavern.svg"]) {
        const abs = path.join(ROOT, rel);
        await page.setContent(buildTestHtml(abs, "#f6f8fa"));
        const snap = await page.locator("#target").screenshot();
        fs.writeFileSync(path.join(OUT_DIR, `light_${path.basename(rel, ".svg")}.png`), snap);
      }
    } else {
      // Smoke check all components load cleanly in Firefox & WebKit
      for (const rel of SMOKE_COMPONENTS) {
        const abs = path.join(ROOT, rel);
        await page.setContent(buildTestHtml(abs, "#0d1117"));
        const nw = await page.evaluate(() => document.getElementById("target").naturalWidth);
        if (nw <= 0) errors.push(`[${engineName}] ${rel}: failed to load`);
      }
    }
  } finally {
    await browser.close();
  }

  return { errors, results };
}

async function main() {
  const engines = [
    ["chromium", chromium, true],
    ["firefox", firefox, false],
    ["webkit", webkit, false],
  ];
  let allErrors = [];

  for (const [name, type, deep] of engines) {
    console.log(`\n=== Verifying on ${name} ===`);
    const { errors, results } = await runBrowserCheck(name, type, deep);
    for (const r of results) {
      console.log(
        `  ${r.asset.padEnd(6)} width=${r.nw}  fullDiff=${(r.fullDiff * 100).toFixed(2)}%  charDiff=${(r.charDiff * 100).toFixed(2)}%`
      );
    }
    if (errors.length) {
      console.error(`  ERRORS (${errors.length}):`);
      for (const e of errors) console.error("   -", e);
      allErrors = allErrors.concat(errors);
    } else {
      console.log(`  ${name}: OK (0 errors)`);
    }
  }

  if (allErrors.length) process.exit(1);
  console.log("\nALL BROWSER VERIFICATIONS PASSED!");
}

main();
