#!/usr/bin/env node
// Build a small set of self-contained, static SVG panels for GitHub's README renderer.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ASSETS = path.join(ROOT, "assets");
const esc = (value) => String(value ?? "").replace(/[&<>\"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&apos;",
}[char]));
const text = (x, y, value, options = {}) => {
  const { size = 14, fill = "#d8e2f0", weight = 400, family = "Inter, Segoe UI, Arial, sans-serif", spacing = 0, opacity = 1, anchor = "start" } = options;
  return `<text x="${x}" y="${y}" fill="${fill}" font-family="${family}" font-size="${size}" font-weight="${weight}" letter-spacing="${spacing}" opacity="${opacity}" text-anchor="${anchor}">${esc(value)}</text>`;
};
const svgStart = (width, height, title, description) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img"><title>${esc(title)}</title><desc>${esc(description)}</desc>`;

function buildHero(identity) {
  const name = identity.name.toUpperCase();
  return `${svgStart(1120, 420, `${identity.name} — systems, software, networks`, `${identity.tagline} ${identity.role}. ${identity.interests}. Based in ${identity.location}.`)}
<defs>
  <linearGradient id="heroBase" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#101a2a"/><stop offset=".58" stop-color="#101725"/><stop offset="1" stop-color="#15152b"/></linearGradient>
  <radialGradient id="heroLight" cx="78%" cy="42%" r="55%"><stop stop-color="#355a78" stop-opacity=".42"/><stop offset=".55" stop-color="#31506f" stop-opacity=".12"/><stop offset="1" stop-color="#101725" stop-opacity="0"/></radialGradient>
  <radialGradient id="orb" cx="28%" cy="20%" r="88%"><stop stop-color="#90dfd6"/><stop offset=".22" stop-color="#498d9f"/><stop offset=".61" stop-color="#284969"/><stop offset="1" stop-color="#121b36"/></radialGradient>
  <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#80ded4" stop-opacity=".1"/><stop offset=".28" stop-color="#8dd9d2"/><stop offset=".64" stop-color="#8297d8" stop-opacity=".76"/><stop offset="1" stop-color="#e1bd7c" stop-opacity=".14"/></linearGradient>
  <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#80ded4" stop-opacity="0"/><stop offset=".5" stop-color="#80ded4" stop-opacity=".62"/><stop offset="1" stop-color="#e7c989" stop-opacity="0"/></linearGradient>
  <clipPath id="orbClip"><circle cx="855" cy="203" r="108"/></clipPath>
  <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#b7c4da" stroke-opacity=".055" stroke-width="1"/></pattern>
</defs>
<rect width="1120" height="420" rx="22" fill="url(#heroBase)"/>
<rect width="1120" height="420" rx="22" fill="url(#heroLight)"/>
<path d="M562 0V420M592 0V420M622 0V420M652 0V420M682 0V420M712 0V420M742 0V420M772 0V420M802 0V420M832 0V420M862 0V420M892 0V420M922 0V420M952 0V420M982 0V420M1012 0V420M1042 0V420M1072 0V420" stroke="#d5e1f2" stroke-opacity=".035"/>
<rect x="560" y="0" width="560" height="420" fill="url(#grid)" opacity=".55"/>
<path d="M0 345C235 312 356 390 571 353S921 302 1120 339" fill="none" stroke="#c2d5ea" stroke-opacity=".08"/>
<path d="M0 358C235 325 356 403 571 366S921 315 1120 352" fill="none" stroke="#c2d5ea" stroke-opacity=".05"/>
<path d="M60 64H92" stroke="#84ddd4" stroke-width="2" stroke-linecap="round"/>
${text(104, 68, "PROFILE / 01", { size: 11, fill: "#94a7be", weight: 600, spacing: 2.1 })}
${text(64, 157, name, { size: 53, fill: "#f1f4f8", weight: 650, family: "Georgia, Times New Roman, serif", spacing: -.8 })}
${text(66, 202, identity.tagline, { size: 20, fill: "#cbd6e4", weight: 400, family: "Georgia, Times New Roman, serif" })}
${text(66, 254, identity.role, { size: 15, fill: "#e4ebf4", weight: 550 })}
${text(66, 282, identity.interests, { size: 14, fill: "#91a5bd", spacing: .4 })}
<path d="M66 320H458" stroke="url(#beam)" stroke-width="1.5"/>
<circle cx="66" cy="320" r="3" fill="#85ddd4"/>
${text(66, 350, identity.location.toUpperCase(), { size: 11, fill: "#a7b7ca", weight: 600, spacing: 1.7 })}
${text(66, 380, `ON GITHUB SINCE ${identity.member_since}`, { size: 10, fill: "#73859d", weight: 500, spacing: 1.25 })}
<ellipse cx="855" cy="203" rx="188" ry="64" transform="rotate(-23 855 203)" fill="none" stroke="url(#ring)" stroke-width="1.5" opacity=".82"/>
<ellipse cx="855" cy="203" rx="220" ry="88" transform="rotate(17 855 203)" fill="none" stroke="#b0c3dd" stroke-opacity=".15" stroke-width="1"/>
<ellipse cx="855" cy="203" rx="155" ry="43" transform="rotate(61 855 203)" fill="none" stroke="#7ed8d0" stroke-opacity=".25" stroke-width="1"/>
<circle cx="855" cy="203" r="122" fill="#6fcfc8" opacity=".055"/>
<circle cx="855" cy="203" r="108" fill="url(#orb)" stroke="#b3e4df" stroke-opacity=".3" stroke-width="1.2"/>
<g clip-path="url(#orbClip)">
  <path d="M730 150C780 112 917 109 980 147M722 174C790 142 919 141 987 171M716 202C782 180 925 180 994 201M720 231C792 218 916 218 990 237M735 258C796 252 913 252 974 266" fill="none" stroke="#d7f5ef" stroke-opacity=".22" stroke-width="1"/>
  <path d="M800 95C769 135 764 267 808 309M835 92C818 137 819 270 845 311M875 92C891 137 887 270 865 311M912 99C950 145 948 256 908 303" fill="none" stroke="#c1d9ef" stroke-opacity=".17" stroke-width="1"/>
  <path d="M764 132C811 147 901 151 952 129M751 280C811 260 905 258 961 282" fill="none" stroke="#a7e4dc" stroke-opacity=".23" stroke-width="1.2"/>
  <ellipse cx="817" cy="148" rx="51" ry="20" transform="rotate(-31 817 148)" fill="#d8ffff" opacity=".13"/>
  <path d="M855 95V310M747 203H963" stroke="#d9e9f3" stroke-opacity=".1"/>
</g>
<path d="M755 170C780 141 810 126 835 120" fill="none" stroke="#c8fbf2" stroke-opacity=".52" stroke-width="2" stroke-linecap="round"/>
<circle cx="694" cy="147" r="4" fill="#80ded4"/><circle cx="1029" cy="159" r="3.5" fill="#d9c086"/><circle cx="958" cy="298" r="4" fill="#8297d8"/>
<path d="M694 147L741 160M1029 159L980 176M958 298L930 274" fill="none" stroke="#b7c7de" stroke-opacity=".25"/>
${text(680, 117, "NETWORKS", { size: 9, fill: "#a7b8cb", weight: 600, spacing: 1.45 })}
${text(990, 134, "SOFTWARE", { size: 9, fill: "#a7b8cb", weight: 600, spacing: 1.45 })}
${text(953, 322, "IDEAS → SYSTEMS", { size: 9, fill: "#a7b8cb", weight: 600, spacing: 1.25 })}
<rect x="1024" y="42" width="46" height="22" rx="11" fill="#18283a" stroke="#c2d2e4" stroke-opacity=".18"/>
${text(1047, 57, "ID", { size: 9, fill: "#bad3df", weight: 700, spacing: 1, anchor: "middle"})}
<rect x="1" y="1" width="1118" height="418" rx="21" fill="none" stroke="#c8d7ea" stroke-opacity=".13"/>
</svg>`;
}

function buildProject(project) {
  const stack = project.stack.slice(0, 4);
  const chips = stack.map((item, i) => {
    const x = 64 + i * 139;
    return `<rect x="${x}" y="206" width="126" height="30" rx="15" fill="#263248" stroke="#8ba3c0" stroke-opacity=".18"/>${text(x + 63, 225, item, { size: 11, fill: "#cad7e6", weight: 550, anchor: "middle"})}`;
  }).join("");
  return `${svgStart(1120, 286, `${project.name} featured project`, project.description)}
<defs>
  <linearGradient id="projectBase" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#111b2b"/><stop offset="1" stop-color="#171a2b"/></linearGradient>
  <linearGradient id="panelFace" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#34596b"/><stop offset="1" stop-color="#293957"/></linearGradient>
  <linearGradient id="panelEdge" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#6ec3bb" stop-opacity=".5"/><stop offset="1" stop-color="#6ec3bb" stop-opacity=".08"/></linearGradient>
  <radialGradient id="projectGlow"><stop stop-color="#67bcb2" stop-opacity=".22"/><stop offset="1" stop-color="#67bcb2" stop-opacity="0"/></radialGradient>
</defs>
<rect width="1120" height="286" rx="22" fill="url(#projectBase)" stroke="#c8d7ea" stroke-opacity=".14"/>
<circle cx="880" cy="145" r="192" fill="url(#projectGlow)"/>
<path d="M64 50H91" stroke="#87ded5" stroke-width="2" stroke-linecap="round"/>
${text(103, 54, `FEATURED WORK / ${project.category.toUpperCase()}`, { size: 10, fill: "#9eb1c7", weight: 650, spacing: 1.55 })}
<rect x="64" y="73" width="96" height="24" rx="12" fill="#17352f" stroke="#74c8a5" stroke-opacity=".36"/>
<circle cx="78" cy="85" r="3" fill="#85d8ab"/>
${text(89, 89, project.status.toUpperCase(), { size: 9, fill: "#a9e1bf", weight: 650, spacing: .85 })}
${text(64, 139, project.name, { size: 27, fill: "#edf2f7", weight: 600, family: "Georgia, Times New Roman, serif" })}
${text(64, 166, project.summary, { size: 13, fill: "#aebdd0" })}
${chips}
<path d="M671 35V251" stroke="#becde0" stroke-opacity=".14"/>
<path d="M760 71L895 43L1022 91L885 121Z" fill="#20334a" stroke="#a4c6d3" stroke-opacity=".42"/>
<path d="M760 71L885 121V224L760 171Z" fill="#172739" stroke="#a4c6d3" stroke-opacity=".35"/>
<path d="M885 121L1022 91V194L885 224Z" fill="url(#panelFace)" stroke="#a4c6d3" stroke-opacity=".38"/>
<path d="M760 171L885 224L1022 194" fill="none" stroke="url(#panelEdge)" stroke-width="2"/>
<path d="M792 76L925 49M817 85L951 57M842 95L977 66" stroke="#b4c9dc" stroke-opacity=".18"/>
<path d="M885 136L1003 111M885 153L1003 128M885 170L1003 145M885 187L966 170" stroke="#a9d8d5" stroke-opacity=".31"/>
<path d="M780 89V154L858 187V120Z" fill="#344860" stroke="#b4c8dc" stroke-opacity=".42"/>
<rect x="799" y="104" width="41" height="3" rx="1.5" transform="rotate(23 799 104)" fill="#92ded4" opacity=".84"/>
<rect x="798" y="119" width="57" height="3" rx="1.5" transform="rotate(23 798 119)" fill="#9db2cf" opacity=".5"/>
<rect x="797" y="135" width="45" height="3" rx="1.5" transform="rotate(23 797 135)" fill="#9db2cf" opacity=".42"/>
<circle cx="929" cy="155" r="15" fill="#84d9d1" opacity=".13"/><circle cx="929" cy="155" r="4" fill="#a1e6df"/>
<path d="M741 235H1040" stroke="#9fb2c7" stroke-opacity=".18"/>
<circle cx="741" cy="235" r="3" fill="#e2c27f"/>
${text(756, 239, "COMMUNITY · LEARNING · CONNECTION", { size: 9, fill: "#9eafc4", weight: 550, spacing: 1.08 })}
</svg>`;
}

function buildActivity(stats) {
  const metrics = [
    [stats.contributions_last_year, "CONTRIBUTIONS"],
    [stats.public_repos, "PUBLIC REPOS"],
    [stats.stars, "STARS"],
    [stats.followers, "FOLLOWERS"],
  ];
  const metricMarkup = metrics.map(([value, label], i) => {
    const x = 64 + i * 170;
    return `${text(x, 137, value ?? 0, { size: 31, fill: "#f0f4f8", weight: 650, family: "Georgia, Times New Roman, serif" })}${text(x, 159, label, { size: 9, fill: "#8295ac", weight: 650, spacing: 1.35 })}`;
  }).join("");
  const colors = { TypeScript: "#80d5cd", CSS: "#899bd7", JavaScript: "#dfbd7e" };
  const languages = (stats.languages || []).slice(0, 3);
  let cursor = 0;
  const langBar = languages.map((language) => {
    const width = 452 * Math.max(0, Number(language.percent) || 0) / 100;
    const x = 64 + cursor;
    cursor += width;
    return `<rect x="${x.toFixed(2)}" y="204" width="${Math.max(0, width).toFixed(2)}" height="8" fill="${colors[language.name] || "#8297d8"}"/>`;
  }).join("");
  const langList = languages.map((language, i) => {
    const y = 239 + i * 18;
    return `<circle cx="${69 + i * 147}" cy="${y - 4}" r="3.5" fill="${colors[language.name] || "#8297d8"}"/>${text(79 + i * 147, y, `${language.name} ${Number(language.percent).toFixed(1)}%`, { size: 10, fill: "#aab8c9", weight: 500 })}`;
  }).join("");
  const calendarWeeks = (stats.calendar_weeks || []).slice(-52);
  const heatmap = calendarWeeks.flatMap((week, weekIndex) => (week.contributionDays || []).map((day, dayIndex) => {
    const count = Number(day.contributionCount) || 0;
    const color = count === 0 ? "#293548" : count < 3 ? "#315d63" : count < 7 ? "#3e918d" : "#8bded4";
    const x = 665 + weekIndex * 7.25;
    const y = 215 + dayIndex * 8.5;
    return `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="5.2" height="5.2" rx="1.5" fill="${color}"/>`;
  })).join("");
  const weeks = (stats.weekly_activity || []).slice(-16);
  const maxWeek = Math.max(1, ...weeks);
  const bars = weeks.map((value, i) => {
    const h = Math.max(3, (Number(value) / maxWeek) * 62);
    const x = 665 + i * 19;
    return `<rect x="${x}" y="217" width="9" height="${h.toFixed(1)}" rx="4.5" fill="${value ? "#75cfc7" : "#324052"}" opacity="${value ? ".9" : ".7"}"/>`;
  }).join("");
  const generatedAt = stats.generated_at ? new Date(stats.generated_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : "date unavailable";
  return `${svgStart(1120, 302, "GitHub activity and language overview", `${stats.contributions_last_year ?? 0} contributions in the last year. Public languages: ${languages.map((item) => `${item.name} ${item.percent}%`).join(", ")}.`)}
<defs><linearGradient id="activityBase" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#111a29"/><stop offset="1" stop-color="#171a2b"/></linearGradient><linearGradient id="lineGlow" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#7edbd2" stop-opacity="0"/><stop offset=".5" stop-color="#7edbd2" stop-opacity=".58"/><stop offset="1" stop-color="#7edbd2" stop-opacity="0"/></linearGradient></defs>
<rect width="1120" height="302" rx="22" fill="url(#activityBase)" stroke="#c8d7ea" stroke-opacity=".14"/>
<path d="M64 43H91" stroke="#87ded5" stroke-width="2" stroke-linecap="round"/>
${text(103, 47, "PUBLIC ACTIVITY / 12 MONTHS", { size: 10, fill: "#9eb1c7", weight: 650, spacing: 1.55 })}
${metricMarkup}
<path d="M64 178H1056" stroke="#c0cde0" stroke-opacity=".13"/>
${text(64, 197, "LANGUAGE SHARE", { size: 9, fill: "#8295ac", weight: 650, spacing: 1.35 })}
<rect x="64" y="204" width="452" height="8" rx="4" fill="#29364a"/>${langBar}
${langList}
<path d="M580 183V272" stroke="#c0cde0" stroke-opacity=".13"/>
${text(620, 197, calendarWeeks.length ? "52-WEEK CONTRIBUTION MAP" : "RECENT WEEKLY CONTRIBUTIONS", { size: 9, fill: "#8295ac", weight: 650, spacing: 1.2 })}
<path d="M658 281H1045" stroke="url(#lineGlow)" stroke-width="1"/>${calendarWeeks.length ? heatmap : bars}
${text(64, 280, `SNAPSHOT · ${generatedAt.toUpperCase()} · ${stats.source === "github_graphql" ? "GITHUB GRAPHQL" : "PUBLIC REST DATA"}`, { size: 9, fill: "#71839a", weight: 550, spacing: .9 })}
</svg>`;
}

function clearOldSvgs(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const target = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      clearOldSvgs(target);
      if (dir !== ASSETS && fs.readdirSync(target).length === 0) fs.rmdirSync(target);
    }
    else if (entry.isFile() && entry.name.endsWith(".svg")) fs.rmSync(target);
  }
}

function writeAsset(name, content) {
  fs.writeFileSync(path.join(ASSETS, name), content.replace(/\s*\n\s*/g, "").trim(), "utf8");
  console.log(`Built assets/${name}`);
}

const cfg = yaml.load(fs.readFileSync(path.join(ROOT, "profile.config.yml"), "utf8"));
const stats = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "stats.json"), "utf8"));
clearOldSvgs(ASSETS);
fs.mkdirSync(ASSETS, { recursive: true });
writeAsset("hero.svg", buildHero(cfg.identity));
writeAsset("project-remda.svg", buildProject(cfg.featured_project));
writeAsset("activity.svg", buildActivity(stats));
