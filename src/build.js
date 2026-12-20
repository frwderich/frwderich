#!/usr/bin/env node
// Build every animated SVG across all 4 WIB phase palettes into assets/variants/<phase>/,
// plus assets/day-cycle.svg, then sync assets/current/ to the current WIB phase.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

import { PHASES, PALETTES } from "./core/palettes.js";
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

function writeSvg(dir, filename, content) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, filename), content, "utf8");
}

function main() {
  const cfg = yaml.load(fs.readFileSync(CONFIG_PATH, "utf8"));
  const stats = JSON.parse(fs.readFileSync(STATS_PATH, "utf8"));

  // Build continuous 72s Day Cycle SVG
  writeSvg(path.join(ROOT, "assets"), "day-cycle.svg", buildDayCycle());
  console.log("Built assets/day-cycle.svg");

  for (const phase of PHASES) {
    const p = PALETTES[phase];
    const dir = path.join(VARIANTS_DIR, phase);

    // Hero scene
    writeSvg(dir, "hero.svg", HERO_BUILDERS[phase]());

    // Chrome: crest, raven social buttons, horizon footer
    writeSvg(dir, "crest.svg", buildCrest(p, { name: cfg.identity.name, handle: cfg.identity.handle }));
    for (const s of cfg.identity.socials || []) {
      writeSvg(dir, `social-${s.icon}.svg`, buildSocialButton(p, s));
    }
    writeSvg(dir, "footer.svg", buildFooter(p, { closingLine: cfg.tavern.closing_line }));

    // 7 unique Journey Path dividers
    const dividers = buildDividers(p);
    for (const [k, svg] of Object.entries(dividers)) {
      writeSvg(dir, `divider-${k}.svg`, svg);
    }

    // Current Quests scroll progress bars
    (cfg.quests || []).forEach((q, i) => {
      writeSvg(dir, `quest-${i + 1}.svg`, buildQuestBar(p, q, i + 1));
    });

    // Hall of Deeds project banner cards
    (cfg.featured_projects || []).forEach((proj, i) => {
      writeSvg(dir, `deed-${i + 1}.svg`, buildDeedCard(p, proj, i + 1));
    });

    // Armory equipment slots
    (cfg.armory?.slots || []).forEach((sl, i) => {
      writeSvg(dir, `armory-${i + 1}.svg`, buildArmorySlot(p, sl, i));
    });

    // Scrolls of Learning timeline
    writeSvg(dir, "education.svg", buildEducation(p, cfg.education || []));

    // Medals
    (cfg.medals || []).forEach((m, i) => {
      writeSvg(dir, `medal-${m.id}.svg`, buildMedal(p, m, i));
    });

    // Stats & Contribution Journey Calendar
    writeSvg(dir, "stats-overview.svg", buildStatsOverview(p, stats));
    writeSvg(dir, "stats-languages.svg", buildStatsLanguages(p, stats));
    writeSvg(dir, "stats-activity.svg", buildStatsActivity(p, stats));
    writeSvg(dir, "contribution-journey.svg", buildContributionJourney(p, stats));

    // Tavern interior
    writeSvg(dir, "tavern.svg", buildTavern(p, { quote: cfg.tavern.quote, closing: cfg.tavern.quote_author ? `— ${cfg.tavern.quote_author}` : "" }));

    console.log(`Built variant: assets/variants/${phase}/ (${fs.readdirSync(dir).length} SVGs)`);
  }

  // Sync assets/current/ to current WIB phase
  const res = syncPhase();
  console.log(`Synced assets/current/ -> ${res.phase} (WIB hour=${String(res.hour).padStart(2, "0")}, changed=${res.changed})`);
}

main();
