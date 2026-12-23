#!/usr/bin/env node
// Build eight animated panel assets plus configured medieval icons for each WIB phase.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

import { PHASES, PALETTES } from "./core/palettes.js";
import { svgDoc } from "./core/svg.js";
import { buildPagi } from "./scenes/pagi.js";
import { buildSiang } from "./scenes/siang.js";
import { buildSore } from "./scenes/sore.js";
import { buildMalam } from "./scenes/malam.js";
import { buildDayCycle } from "./scenes/day-cycle.js";
import { buildCrest, buildSocialButton, buildFooter } from "./components/chrome.js";
import { buildDividers } from "./components/dividers.js";
import { buildQuestBar, buildDeedCard, buildArmorySlot, buildEducation, buildMedal, buildTavern } from "./components/sections.js";
import { buildStatsOverview, buildStatsLanguages, buildStatsActivity, buildContributionJourney } from "./components/stats.js";
import { syncPhase } from "./select-phase.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VARIANTS_DIR = path.join(ROOT, "assets", "variants");
const CONFIG_PATH = path.join(ROOT, "profile.config.yml");
const STATS_PATH = path.join(ROOT, "data", "stats.json");

const HERO_BUILDERS = {
  pagi: buildPagi,
  siang: buildSiang,
  sore: buildSore,
  malam: buildMalam,
};

function compactSvg(content) {
  return content
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<style>([\s\S]*?)<\/style>/g, (_, css) => `<style>${css.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).join(" ")}</style>`)
    .replace(/>\s+</g, "><")
    .trim();
}

function writeSvg(dir, filename, content) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, filename), compactSvg(content), "utf8");
}

function composeSvgs({ width, height, title, items }) {
  const body = items.map(({ svg, x, y, width: itemWidth, height: itemHeight }, index) => {
    const root = svg.match(/^<svg\b([^>]*)>/);
    const viewBox = root?.[1].match(/\bviewBox="([^"]+)"/)?.[1];
    if (!root || !viewBox) throw new Error(`Cannot compose SVG without root viewBox: ${title}`);

    const definitions = svg.match(/<defs>([\s\S]*?)<\/defs>/)?.[1] || "";
    let content = svg.slice(root[0].length, svg.lastIndexOf("</svg>"));
    content = content
      .replace(/<title>[\s\S]*?<\/title>/, "")
      .replace(/<defs>[\s\S]*?<\/defs>/, "")
      .replace(/<style>[\s\S]*?<\/style>/, "")
      .trim();

    const prefix = `part-${index}`;
    const namespace = (value) => value
      .replace(/\bid="([^"]+)"/g, (_, id) => `id="${prefix}-${id}"`)
      .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}-${id})`)
      .replace(/(href|xlink:href)="#([^"]+)"/g, (_, attr, id) => `${attr}="#${prefix}-${id}"`);

    return `<svg x="${x}" y="${y}" width="${itemWidth}" height="${itemHeight}" viewBox="${viewBox}"><defs>${namespace(definitions)}</defs>${namespace(content)}</svg>`;
  }).join("");

  return svgDoc({ w: width, h: height, vw: width, vh: height, title, body });
}

function buildVariant(phase, cfg, stats) {
  const p = PALETTES[phase];
  const dir = path.join(VARIANTS_DIR, phase);
  const keep = new Set();
  const write = (filename, content) => {
    writeSvg(dir, filename, content);
    keep.add(filename);
  };

  write("hero.svg", HERO_BUILDERS[phase]());
  write("crest.svg", buildCrest(p, { name: cfg.identity.name, handle: cfg.identity.handle }));

  const dividers = Object.values(buildDividers(p));
  write("journey.svg", composeSvgs({
    width: 840,
    height: dividers.length * 64,
    title: "Seven animated journey moments with the Little Prince and his cat",
    items: dividers.map((svg, i) => ({ svg, x: 0, y: i * 64, width: 840, height: 64 })),
  }));

  const quests = (cfg.quests || []).map((q, i) => buildQuestBar(p, q, i + 1));
  write("quests.svg", composeSvgs({
    width: 540,
    height: Math.max(1, quests.length) * 64,
    title: "Animated current quest milestone board",
    items: quests.map((svg, i) => ({ svg, x: 0, y: i * 64, width: 540, height: 64 })),
  }));

  const deeds = (cfg.featured_projects || []).map((project, i) => buildDeedCard(p, project, i + 1));
  write("deeds.svg", composeSvgs({
    width: 816,
    height: Math.max(1, Math.ceil(deeds.length / 2)) * 166,
    title: "Animated hall of deeds project banners",
    items: deeds.map((svg, i) => ({ svg, x: (i % 2) * 408, y: Math.floor(i / 2) * 166, width: 408, height: 166 })),
  }));

  const armory = (cfg.armory?.slots || []).map((slot, i) => buildArmorySlot(p, slot, i));
  write("armory.svg", composeSvgs({
    width: 816,
    height: Math.max(1, Math.ceil(armory.length / 2)) * 88,
    title: "Animated five-slot medieval armory",
    items: armory.map((svg, i) => ({ svg, x: (i % 2) * 408, y: Math.floor(i / 2) * 88, width: 408, height: 88 })),
  }));

  write("education.svg", buildEducation(p, cfg.education || []));

  const overview = buildStatsOverview(p, stats);
  const languages = buildStatsLanguages(p, stats);
  const activity = buildStatsActivity(p, stats);
  const contribution = buildContributionJourney(p, stats);
  const tavern = buildTavern(p, {
    quote: cfg.tavern.quote,
    closing: cfg.tavern.quote_author ? `— ${cfg.tavern.quote_author}` : "",
  });
  const footer = buildFooter(p, { closingLine: cfg.tavern.closing_line });
  write("chronicle.svg", composeSvgs({
    width: 840,
    height: 886,
    title: "Animated contribution chronicle, stats, tavern, and closing campfire",
    items: [
      { svg: overview, x: 0, y: 0, width: 480, height: 224 },
      { svg: languages, x: 480, y: 0, width: 336, height: 224 },
      { svg: contribution, x: 0, y: 224, width: 840, height: 186 },
      { svg: activity, x: 0, y: 410, width: 840, height: 128 },
      { svg: tavern, x: 0, y: 538, width: 840, height: 220 },
      { svg: footer, x: 0, y: 758, width: 840, height: 128 },
    ],
  }));

  for (const social of cfg.identity.socials || []) {
    write(`social-${social.icon}.svg`, buildSocialButton(p, social));
  }
  for (const [index, medal] of (cfg.medals || []).entries()) {
    write(`medal-${medal.id}.svg`, buildMedal(p, medal, index));
  }

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(".svg") || keep.has(entry.name)) continue;
    const stale = path.resolve(dir, entry.name);
    if (path.dirname(stale) === path.resolve(dir)) fs.rmSync(stale);
  }
  console.log(`Built variant: assets/variants/${phase}/ (${keep.size} SVGs)`);
}

function main() {
  const cfg = yaml.load(fs.readFileSync(CONFIG_PATH, "utf8"));
  const stats = JSON.parse(fs.readFileSync(STATS_PATH, "utf8"));

  writeSvg(path.join(ROOT, "assets"), "day-cycle.svg", buildDayCycle());
  console.log("Built assets/day-cycle.svg");

  for (const phase of PHASES) buildVariant(phase, cfg, stats);

  const res = syncPhase();
  console.log(`Synced assets/current/ -> ${res.phase} (WIB hour=${String(res.hour).padStart(2, "0")}, changed=${res.changed})`);
}

main();
