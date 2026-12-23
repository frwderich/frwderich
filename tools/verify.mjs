#!/usr/bin/env node
// Static integrity checks for the GitHub profile output.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const config = yaml.load(fs.readFileSync(path.join(ROOT, "profile.config.yml"), "utf8"));
const stats = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "stats.json"), "utf8"));
const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
const errors = [];
const assets = ["hero.svg", "project-remda.svg", "activity.svg"];
const imageRefs = [...readme.matchAll(/<img\b[^>]*src="([^"]+)"[^>]*>/gi)];

for (const name of assets) {
  const file = path.join(ROOT, "assets", name);
  if (!fs.existsSync(file)) errors.push(`Missing generated asset: assets/${name}`);
}
const actualAssets = fs.readdirSync(path.join(ROOT, "assets")).filter((name) => name.endsWith(".svg")).sort();
if (actualAssets.join("|") !== [...assets].sort().join("|")) errors.push(`Unexpected SVG assets: ${actualAssets.join(", ")}`);
for (const match of imageRefs) {
  const tag = match[0];
  const src = match[1];
  if (!/\balt="[^"]+"/i.test(tag)) errors.push(`README image has no useful alt text: ${src}`);
  if (src.startsWith("assets/") && !fs.existsSync(path.join(ROOT, src))) errors.push(`README references missing asset: ${src}`);
}

for (const social of config.identity.socials || []) {
  if (!readme.includes(`[${social.label} ↗](${social.url})`)) errors.push(`Missing social link: ${social.label}`);
}
for (const medal of config.medals || []) {
  if (!readme.includes(medal.name) || !readme.includes(medal.criteria)) errors.push(`Missing achievement details: ${medal.name}`);
}
for (const value of [
  stats.contributions_last_year, stats.commits, stats.pull_requests, stats.pull_requests_merged,
  stats.merge_rate, stats.issues, stats.active_days, stats.public_repos, stats.stars, stats.forks,
  stats.followers, stats.following,
]) {
  if (!readme.includes(String(value))) errors.push(`README omits a profile statistic: ${value}`);
}

if (/TODO\(me\)|pixel-art|8-bit|retro gaming|scanline|glitch/i.test(readme)) errors.push("README retains an unfilled placeholder or a retired visual motif");
if (/Animated|animation|motion/i.test(readme)) errors.push("README claims SVG animation that GitHub does not support");
if (/<script\b|<style\b|<iframe\b|\sstyle=/i.test(readme)) errors.push("README includes unsupported HTML or styling");
if (/<(?:animate|animateTransform|animateMotion|set)\b/i.test(fs.readFileSync(path.join(ROOT, "assets", "hero.svg"), "utf8"))) errors.push("Hero SVG should render as a complete static image");

if (errors.length) {
  console.error("Profile verification failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Profile verification passed: ${assets.length} SVGs, ${imageRefs.length} accessible README images, all social links, achievements, and public stats present.`);
}
