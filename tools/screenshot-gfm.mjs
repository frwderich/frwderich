import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const ROOT = path.resolve(".");
const OUT = path.join(ROOT, "tools", "verify-out");
fs.mkdirSync(OUT, { recursive: true });

const md = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
const res = await fetch("https://api.github.com/markdown", {
  method: "POST",
  headers: { "Content-Type": "application/json", "User-Agent": "frwderich-gfm-verifier" },
  body: JSON.stringify({ text: md, mode: "gfm", context: "frwderich/frwderich" }),
});
let html = await res.text();

// Inline every local relative SVG as data URI so browser renders cleanly from file://
html = html.replace(/src="([^"]+\.svg)"/g, (full, rel) => {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) return full;
  const uri = "data:image/svg+xml;base64," + fs.readFileSync(abs).toString("base64");
  return `src="${uri}"`;
});

const wrap = `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<style>
  body { background:#0d1117; color:#e6edf3; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif; font-size:14px; line-height:1.5; margin:0; padding:12px; }
  .md { max-width:830px; margin:0 auto; border:1px solid #30363d; border-radius:8px; padding:18px; background:#0d1117; overflow-wrap:break-word; }
  img { max-width:100%; height:auto; }
  h1,h2,h3 { border-bottom:1px solid #21262d; padding-bottom:4px; }
  a { color:#58a6ff; text-decoration:none; }
  code { background:#161b22; padding:2px 5px; border-radius:4px; font-size:85%; }
  pre { background:#161b22; padding:12px; border-radius:6px; overflow-x:auto; }
  table { border-collapse:collapse; width:100%; margin:10px 0; }
  th,td { border:1px solid #30363d; padding:8px 10px; }
  th { background:#161b22; }
  details { border:1px solid #30363d; border-radius:6px; padding:8px 12px; background:#11161f; }
  blockquote { border-left:3px solid #3b434b; color:#8b949e; margin:10px 0; padding:0 12px; }
</style></head><body><article class="md">${html}</article></body></html>`;

const htmlPath = path.join(OUT, "readme_gfm.html");
fs.writeFileSync(htmlPath, wrap, "utf8");

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 880, height: 900 } });
await page.goto("file:///" + htmlPath.replace(/\\/g, "/"), { waitUntil: "load" });
await page.waitForTimeout(1800);
await page.screenshot({ path: path.join(OUT, "gfm_830.png"), fullPage: true });

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(OUT, "gfm_390.png"), fullPage: true });

// Quick crop of top & bottom for crisp zoom review
const p830 = page.viewportSize();
await page.setViewportSize({ width: 880, height: 1100 });
await page.waitForTimeout(400);
await page.screenshot({ path: path.join(OUT, "gfm_830_top.png"), fullPage: false });
await browser.close();
console.log("Captured gfm_830.png, gfm_390.png, gfm_830_top.png");
