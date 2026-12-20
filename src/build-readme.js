#!/usr/bin/env node
// Emit README.md from profile.config.yml + data/stats.json using animated SVG assets.
// Strictly preserves all content as real searchable Markdown/HTML text alongside visuals.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONFIG_PATH = path.join(ROOT, "profile.config.yml");
const STATS_PATH = path.join(ROOT, "data", "stats.json");
const OUT_README = path.join(ROOT, "README.md");

const escCell = (s) => String(s ?? "").replace(/\|/g, "\\|").trim();

function buildReadme(cfg, stats) {
  const { meta, identity: ident, about, quests = [], featured_projects: projects = [], more_projects: more = [], armory, education: edu = [], medals = [], pinned_repos: pins = [], tavern } = cfg;
  const lines = [];

  lines.push("<!-- Generated from profile.config.yml + data/stats.json via node src/build-readme.js -->");
  lines.push("<!-- ===== 1. BANNER & HERALDRY ===== -->");
  lines.push('<div align="center">');
  lines.push("");
  lines.push(
    `<img src="assets/current/hero.svg" width="830" alt="Animated medieval vector scene — lonely knight in a faded-blue tabard with his warm orange tabby cat; updates hourly for WIB (UTC+7)" />`
  );
  lines.push("");
  lines.push(`<img src="assets/current/crest.svg" width="580" alt="${ident.name} (${ident.handle}) animated heraldic crest" />`);
  lines.push("");
  lines.push(`# ${ident.name} (\`${ident.handle}\`)`);
  lines.push("");
  lines.push(`**${ident.tagline}**`);
  lines.push("");
  lines.push(
    `Pronouns: \`${ident.pronouns}\` · Location: **${ident.location}** · Followers: **${stats.followers ?? ident.followers}** · Following: **${stats.following ?? ident.following}**`
  );
  lines.push("");
  lines.push(`Website: [${ident.website_label}](${ident.website})`);
  lines.push("");

  // Animated Raven Post social buttons
  const socImgs = (ident.socials || []).map((s) => {
    const img = `<img src="assets/current/social-${s.icon}.svg" height="36" alt="${s.status === "placeholder" ? s.text : `${s.label}: ${s.text}`}" />`;
    return s.url ? `<a href="${s.url}">${img}</a>` : img;
  });
  lines.push(socImgs.join(" "));
  lines.push("");

  const socText = (ident.socials || []).map((s) => (s.url ? `[${s.label}](${s.url})` : `${s.label}: \`${s.text}\``));
  lines.push("<sub>" + socText.join(" · ") + "</sub>");
  lines.push("");

  if (meta.profile_views?.enabled && meta.profile_views?.url) {
    lines.push(`<img src="${meta.profile_views.url}" alt="Profile views counter" />`);
  } else {
    lines.push("<sub>Profile views: `TODO(me): enable counter in profile.config.yml (see TODO.md)`</sub>");
  }
  lines.push("");

  // Collapsed 72-second Day Cycle SVG gallery
  lines.push("<details>");
  lines.push("<summary><b>See the realm at every hour (72s continuous Day Cycle · WIB / UTC+7)</b></summary>");
  lines.push("");
  lines.push(
    '<img src="assets/day-cycle.svg" width="820" alt="72-second continuous color-graded cycle through pagi, siang, sore, and malam WIB" />'
  );
  lines.push("");
  lines.push("<table>");
  lines.push("<tr>");
  lines.push('<td width="50%" align="center"><img src="assets/variants/pagi/hero.svg" width="390" alt="Pagi (05:00-10:00 WIB): misty sunrise meadow" /><br /><sub><b>Pagi</b> · 05:00–10:00 WIB</sub></td>');
  lines.push('<td width="50%" align="center"><img src="assets/variants/siang/hero.svg" width="390" alt="Siang (10:00-15:00 WIB): quiet river bank" /><br /><sub><b>Siang</b> · 10:00–15:00 WIB</sub></td>');
  lines.push("</tr><tr>");
  lines.push('<td width="50%" align="center"><img src="assets/variants/sore/hero.svg" width="390" alt="Sore (15:00-18:00 WIB): golden-hour hilltop" /><br /><sub><b>Sore</b> · 15:00–18:00 WIB</sub></td>');
  lines.push('<td width="50%" align="center"><img src="assets/variants/malam/hero.svg" width="390" alt="Malam (18:00-05:00 WIB): starry forest campfire" /><br /><sub><b>Malam</b> · 18:00–05:00 WIB</sub></td>');
  lines.push("</tr>");
  lines.push("</table>");
  lines.push("");
  lines.push("</details>");
  lines.push("");
  lines.push("</div>");
  lines.push("");
  lines.push('<img src="assets/current/divider-bridge.svg" width="830" alt="Journey Path: crossing a stone arch bridge" />');
  lines.push("");

  // 2. Character Sheet
  lines.push("<!-- ===== 2. CHARACTER SHEET ===== -->");
  lines.push("## Character Sheet");
  lines.push("");
  for (const para of about.bio || []) {
    lines.push(para);
    lines.push("");
  }
  lines.push(`**Status:** ${about.status}`);
  lines.push("");
  lines.push("```yaml");
  for (const [k, v] of Object.entries(about.character_sheet || {})) {
    lines.push(`${k}: "${v}"`);
  }
  lines.push("```");
  lines.push("");
  lines.push(`<sub>${ident.display_name_note || ""}</sub>`);
  lines.push("");
  lines.push('<img src="assets/current/divider-signpost.svg" width="830" alt="Journey Path: pausing at a crossroads signpost" />');
  lines.push("");

  // 3. Current Quests
  lines.push("<!-- ===== 3. CURRENT QUESTS ===== -->");
  lines.push("## Current Quests");
  lines.push("");
  quests.forEach((q, i) => {
    const idx = i + 1;
    const titleMd = q.url ? `[${q.title}](${q.url})` : q.title;
    lines.push(`<img src="assets/current/quest-${idx}.svg" width="540" alt="${q.title}: ${q.done} of ${q.total} milestones" />`);
    lines.push("");
    lines.push(`- **${titleMd}** — *${q.status}* · **${q.done} of ${q.total} milestones**: ${q.summary}${q.note && q.note !== "placeholder" ? ` <sub>(${q.note})</sub>` : ""}`);
    lines.push("");
  });
  lines.push('<img src="assets/current/divider-lantern.svg" width="830" alt="Journey Path: lighting a roadside lantern" />');
  lines.push("");

  // 4. Hall of Deeds
  lines.push("<!-- ===== 4. HALL OF DEEDS ===== -->");
  lines.push("## Hall of Deeds");
  lines.push("");
  lines.push("<table>");
  for (let i = 0; i < projects.length; i += 2) {
    lines.push("<tr>");
    for (const [offset, p] of projects.slice(i, i + 2).entries()) {
      const idx = i + offset + 1;
      const links = [];
      if (p.links?.repo) links.push(`<a href="${p.links.repo}">Repo</a>`);
      if (p.links?.case_study) links.push(`<a href="${p.links.case_study}">Case study</a>`);
      if (p.links?.live) links.push(`<a href="${p.links.live}">Live</a>`);
      const linkLine = links.length ? links.join(" · ") : "<code>TODO(me): add Repo / Case study / Live links</code>";
      lines.push('<td width="50%" valign="top">');
      lines.push(`<img src="assets/current/deed-${idx}.svg" width="400" alt="${p.title}: ${p.description}" />`);
      lines.push(`<p><b>${p.title}</b> — <code>${p.category}</code> · ${(p.stack || []).join(" · ")}<br />${p.description}<br />${linkLine}</p>`);
      lines.push("</td>");
    }
    if (projects.slice(i, i + 2).length === 1) lines.push('<td width="50%"></td>');
    lines.push("</tr>");
  }
  lines.push("</table>");
  lines.push("");
  lines.push("<details>");
  lines.push("<summary><b>More projects</b></summary>");
  lines.push("");
  lines.push("| Project | Area | Summary |");
  lines.push("| --- | --- | --- |");
  for (const mp of more) {
    const nm = mp.url ? `[${escCell(mp.project)}](${mp.url})` : escCell(mp.project);
    lines.push(`| ${nm} | ${escCell(mp.area)} | ${escCell(mp.summary)} |`);
  }
  lines.push("");
  lines.push("</details>");
  lines.push("");
  lines.push('<img src="assets/current/divider-steps.svg" width="830" alt="Journey Path: climbing mossy stone steps" />');
  lines.push("");

  // 5. The Armory
  lines.push("<!-- ===== 5. THE ARMORY ===== -->");
  lines.push("## The Armory");
  lines.push("");
  lines.push("<table>");
  const slots = armory.slots || [];
  for (let i = 0; i < slots.length; i += 2) {
    lines.push("<tr>");
    for (const [offset, sl] of slots.slice(i, i + 2).entries()) {
      const idx = i + offset + 1;
      lines.push('<td width="50%" valign="top">');
      lines.push(`<img src="assets/current/armory-${idx}.svg" width="400" alt="${sl.slot}: ${(sl.items || []).join(", ")}" />`);
      lines.push(`<p><b>${sl.slot}</b><br />${(sl.items || []).map((it) => `<code>${it}</code>`).join(" ")}</p>`);
      lines.push("</td>");
    }
    if (slots.slice(i, i + 2).length === 1) lines.push('<td width="50%"></td>');
    lines.push("</tr>");
  }
  lines.push("</table>");
  lines.push("");
  lines.push(`**Also:** ${armory.also}`);
  lines.push("");
  lines.push('<img src="assets/current/divider-map.svg" width="830" alt="Journey Path: reading a parchment map" />');
  lines.push("");

  // 6. Scrolls of Learning
  lines.push("<!-- ===== 6. SCROLLS OF LEARNING ===== -->");
  lines.push("## Scrolls of Learning");
  lines.push("");
  lines.push('<img src="assets/current/education.svg" width="830" alt="Scrolls of Learning — animated education timeline with candle flicker and quill" />');
  lines.push("");
  lines.push("| Years | Institution | Program | Focus |");
  lines.push("| --- | --- | --- | --- |");
  for (const ed of edu) {
    lines.push(`| ${escCell(ed.years)} | **${escCell(ed.institution)}** | ${escCell(ed.program)} | ${escCell(ed.focus)} |`);
  }
  lines.push("");
  lines.push('<img src="assets/current/divider-canteen.svg" width="830" alt="Journey Path: resting and drinking from a canteen" />');
  lines.push("");

  // 7. Medals
  lines.push("<!-- ===== 7. MEDALS ===== -->");
  lines.push("## Medals");
  lines.push("");
  lines.push('<div align="center">');
  lines.push(medals.map((m) => `<img src="assets/current/medal-${m.id}.svg" width="128" height="124" alt="${m.name} (${m.earned ? "earned" : "locked"}): ${m.criteria}" />`).join(" "));
  lines.push("</div>");
  lines.push("");
  lines.push("| Medal | Criteria | Status |");
  lines.push("| --- | --- | --- |");
  for (const m of medals) {
    lines.push(`| **${m.name}** | ${m.criteria} | ${m.earned ? "Earned" : "`TODO(me): not publicly visible yet`"} |`);
  }
  lines.push("");
  lines.push('<img src="assets/current/divider-butterfly.svg" width="830" alt="Journey Path: orange tabby cat chasing a fluttering butterfly" />');
  lines.push("");

  // 8 & 10. The Chronicle
  lines.push("<!-- ===== 8 & 10. THE CHRONICLE ===== -->");
  lines.push("## The Chronicle");
  lines.push("");
  lines.push('<div align="center">');
  lines.push(
    '<img src="assets/current/stats-overview.svg" width="475" alt="Animated stats ledger with growing bars and self-drawing 16-week sparkline" /> ' +
    '<img src="assets/current/stats-languages.svg" width="335" alt="Animated stacked language share bar" />'
  );
  lines.push("");
  lines.push('<img src="assets/current/contribution-journey.svg" width="830" alt="Animated 52-week contribution journey calendar where the knight and cat walk along weeks lighting active tiles with embers" />');
  lines.push("");
  lines.push('<img src="assets/current/stats-activity.svg" width="830" alt="Recent campaigns with waving marching flags" />');
  lines.push("</div>");
  lines.push("");
  const langTxt = (stats.languages || []).map((l) => `${l.name} (${Number(l.percent).toFixed(1)}%)`).join(", ") || "None yet";
  lines.push(`- **Last year:** **${stats.contributions_last_year ?? 0}** contributions · **${stats.commits ?? 0}** commits · **${stats.pull_requests ?? 0}** PRs (**${stats.merge_rate ?? 0}%** merge rate) · **${stats.issues ?? 0}** issues · **${stats.active_days ?? 0}** active days`);
  lines.push(`- **Inventory:** **${stats.public_repos ?? 0}** public repos · **${stats.stars ?? 0}** stars · **${stats.forks ?? 0}** forks`);
  lines.push(`- **Top languages:** ${langTxt}`);
  lines.push(`- **Data source:** \`${stats.source}\` (updated \`${stats.generated_at}\` via \`.github/workflows/update-stats.yml\`)`);
  lines.push("");
  lines.push("### Recent Campaigns");
  lines.push("");
  lines.push("| Repository | Commits | PRs | Issues | Last Active |");
  lines.push("| --- | ---: | ---: | ---: | --- |");
  for (const act of stats.recent_activity || []) {
    lines.push(`| [${act.repo}](https://github.com/${act.repo}) | ${act.commits ?? 0} | ${act.prs ?? 0} | ${act.issues ?? 0} | ${act.last_date || "-"} |`);
  }
  lines.push("");

  // 9. Pinned Banners
  lines.push("<!-- ===== 9. PINNED BANNERS ===== -->");
  lines.push("## Pinned Banners");
  lines.push("");
  lines.push("<table>");
  for (let i = 0; i < pins.length; i += 2) {
    lines.push("<tr>");
    for (const pr of pins.slice(i, i + 2)) {
      lines.push('<td width="50%" valign="top">');
      lines.push(`<h4><a href="${pr.url}">${pr.name}</a></h4>`);
      lines.push(`<p>${pr.description}</p>`);
      lines.push(`<sub><code>${pr.language}</code> · ★ ${pr.stars} · ⑂ ${pr.forks}</sub>`);
      lines.push("</td>");
    }
    if (pins.slice(i, i + 2).length === 1) lines.push('<td width="50%"></td>');
    lines.push("</tr>");
  }
  lines.push("</table>");
  lines.push("");
  lines.push(`<sub>Pinned repositories cannot be modified via API — set real pins manually on [github.com/${meta.username}](https://github.com/${meta.username}) (see \`TODO.md\`).</sub>`);
  lines.push("");

  // 11. The Tavern
  lines.push("<!-- ===== 11. THE TAVERN ===== -->");
  lines.push("## The Tavern");
  lines.push("");
  lines.push('<img src="assets/current/tavern.svg" width="830" alt="Animated tavern interior with hearth fire, steaming mug, swinging sign, sleeping orange tabby cat, and resting knight" />');
  lines.push("");
  lines.push(tavern.hobbies);
  lines.push("");
  lines.push(`> "${tavern.quote}"${tavern.quote_author ? ` — *${tavern.quote_author}*` : ""}`);
  lines.push("");
  lines.push('<div align="center">');
  lines.push(`<img src="assets/current/footer.svg" width="830" alt="${tavern.closing_line}" />`);
  lines.push("");
  lines.push(`<sub>${tavern.closing_line}</sub>`);
  lines.push("</div>");
  lines.push("");

  return lines.join("\n");
}

function main() {
  const cfg = yaml.load(fs.readFileSync(CONFIG_PATH, "utf8"));
  const stats = JSON.parse(fs.readFileSync(STATS_PATH, "utf8"));
  const md = buildReadme(cfg, stats);
  fs.writeFileSync(OUT_README, md, "utf8");
  console.log(`Wrote ${OUT_README} (${Buffer.byteLength(md)} bytes)`);
}

main();
