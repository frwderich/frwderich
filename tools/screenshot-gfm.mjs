#!/usr/bin/env node
// Render the README through GitHub's Markdown API, then inspect desktop and mobile layouts.

import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const ROOT = path.resolve(".");
const OUT = path.join(ROOT, "tools", "verify-out");
fs.mkdirSync(OUT, { recursive: true });
const markdown = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
const response = await fetch("https://api.github.com/markdown", {
  method: "POST",
  headers: { "Content-Type": "application/json", "User-Agent": "frwderich-profile-preview" },
  body: JSON.stringify({ text: markdown, mode: "gfm", context: "frwderich/frwderich" }),
});
if (!response.ok) throw new Error(`GitHub Markdown API returned ${response.status}`);
let rendered = await response.text();
rendered = rendered.replace(/src="(assets\/[^"]+\.svg)"/g, (tag, rel) => {
  const file = path.join(ROOT, rel);
  if (!fs.existsSync(file)) return tag;
  const svg = fs.readFileSync(file).toString("base64");
  return `src="data:image/svg+xml;base64,${svg}"`;
});

const wrapper = `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<style>
* { box-sizing:border-box; }
html { overflow-x:hidden; }
body { margin:0; padding:20px 12px; background:#0d1117; color:#e6edf3; font:14px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif; }
.markdown-body { width:min(100%, 860px); margin:0 auto; padding:26px; border:1px solid #30363d; border-radius:12px; background:#0d1117; overflow-wrap:anywhere; }
img { display:block; max-width:100%; height:auto; margin:0 auto; }
h1,h2,h3 { color:#f0f3f6; font-family:Georgia,"Times New Roman",serif; line-height:1.25; }
h1 { padding-bottom:.35em; border-bottom:1px solid #30363d; }
h2 { margin-top:1.8em; padding-bottom:.35em; border-bottom:1px solid #30363d; }
a { color:#8acfc9; text-decoration:none; }
a:hover { color:#c3eee9; text-decoration:underline; }
code { padding:.15em .4em; border-radius:5px; color:#c9d6e6; background:#161e2c; }
table { display:block; width:100%; overflow-x:auto; border-spacing:0; }
details { margin:1em 0; }
@media (max-width:520px) { body { padding:10px 6px; } .markdown-body { padding:16px 12px; border-radius:8px; } }
</style></head><body><article class="markdown-body">${rendered}</article></body></html>`;
const htmlFile = path.join(OUT, "readme_gfm.html");
fs.writeFileSync(htmlFile, wrapper, "utf8");

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 920, height: 1000 }, deviceScaleFactor: 1 });
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
try {
  await page.goto(`file:///${htmlFile.replace(/\\/g, "/")}`, { waitUntil: "load" });
  await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => undefined))));
  await page.screenshot({ path: path.join(OUT, "profile-desktop.png"), fullPage: true });
  const desktop = await page.evaluate(() => ({
    viewport: innerWidth,
    document: document.documentElement.scrollWidth,
    images: [...document.images].map((image) => ({ alt: image.alt, loaded: image.naturalWidth > 0, width: image.clientWidth })),
  }));
  await page.setViewportSize({ width: 375, height: 844 });
  await page.screenshot({ path: path.join(OUT, "profile-mobile.png"), fullPage: true });
  const mobile = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth }));
  if (desktop.document > desktop.viewport) errors.push(`Desktop horizontal overflow: ${desktop.document}px > ${desktop.viewport}px`);
  if (mobile.document > mobile.viewport) errors.push(`Mobile horizontal overflow: ${mobile.document}px > ${mobile.viewport}px`);
  await page.locator("details").evaluateAll((items) => items.forEach((item) => { item.open = true; }));
  await page.screenshot({ path: path.join(OUT, "profile-mobile-expanded.png"), fullPage: true });
  const expandedMobile = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth }));
  if (expandedMobile.document > expandedMobile.viewport) errors.push(`Expanded mobile horizontal overflow: ${expandedMobile.document}px > ${expandedMobile.viewport}px`);
  for (const image of desktop.images) if (!image.loaded) errors.push(`Image did not render: ${image.alt}`);
  await page.setViewportSize({ width: 920, height: 1000 });
  await page.addStyleTag({ content: `body{background:#ffffff;color:#1f2328}.markdown-body{background:#ffffff;border-color:#d1d9e0}h1,h2,h3{color:#1f2328}a{color:#0969da}code{color:#1f2328;background:#eff2f5}` });
  await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => undefined))));
  const lightImages = await page.evaluate(() => [...document.images].map((image) => ({ alt: image.alt, loaded: image.naturalWidth > 0 })));
  for (const image of lightImages) if (!image.loaded) errors.push(`Light-theme image did not render: ${image.alt}`);
  await page.screenshot({ path: path.join(OUT, "profile-light.png"), fullPage: true });
  if (errors.length) throw new Error(errors.join("\n"));
  console.log(`Visual render passed: ${desktop.images.length} images, desktop ${desktop.viewport}px, mobile ${mobile.viewport}px; no overflow with details open or closed.`);
  console.log("Screenshots: tools/verify-out/profile-desktop.png, profile-mobile.png, profile-mobile-expanded.png, and profile-light.png");
} finally {
  await browser.close();
}
