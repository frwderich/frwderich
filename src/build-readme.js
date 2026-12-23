#!/usr/bin/env node
// Keep profile information as searchable Markdown; SVGs provide the visual system.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cfg = yaml.load(fs.readFileSync(path.join(ROOT, "profile.config.yml"), "utf8"));
const stats = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "stats.json"), "utf8"));
const { identity, focus, featured_project: project, skills, medals, pinned_repos: pinned, meta } = cfg;
const generatedAt = stats.generated_at ? new Date(stats.generated_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }) : "unknown date";
const code = (value) => "`" + value + "`";
const count = (value, singular, plural = `${singular}s`) => `${value ?? 0} ${Number(value) === 1 ? singular : plural}`;
const lines = [
  "<!-- Generated from profile.config.yml + data/stats.json via node src/build-readme.js -->",
  '<div align="center">',
  "",
  '<img src="assets/hero.svg" width="100%" alt="frwderich — Founder of Syntax Genesis and Network Engineer based in Jakarta, Indonesia; abstract layered sphere and network paths" />',
  "",
  `**${identity.tagline}**<br />`,
  `${identity.role} · ${identity.interests} · ${identity.location}`,
  "",
  `Member since ${identity.member_since} · ${stats.followers ?? 0} followers · following ${stats.following ?? 0}`,
  "",
  (identity.socials || []).map((social) => `[${social.label} ↗](${social.url})`).join(" &nbsp;·&nbsp; "),
  "",
  "</div>",
  "",
  "## Focus",
  "",
];

for (const item of focus || []) {
  lines.push(`**${item.title}** — ${item.detail}`);
  lines.push("");
}

lines.push("## Featured work", "");
lines.push(`<a href="${project.url}"><img src="assets/project-remda.svg" width="100%" alt="${project.name}: ${project.summary}" /></a>`, "");
lines.push(`### [${project.name}](${project.url})`, "");
lines.push(`${project.description}`, "");
lines.push(`**${project.status}** · ${(project.stack || []).map(code).join(" · ")}`, "");
lines.push("## Toolkit", "");

for (const group of skills || []) {
  lines.push(`**${group.group}**<br />`);
  lines.push((group.items || []).map(code).join(" · "));
  lines.push("");
}

lines.push("## GitHub activity", "");
lines.push(`<img src="assets/activity.svg" width="100%" alt="GitHub activity: ${count(stats.contributions_last_year, "contribution")} in the last year, ${count(stats.public_repos, "public repository", "public repositories")}, ${count(stats.stars, "star")}, and language share led by ${(stats.languages || []).slice(0, 3).map((item) => `${item.name} ${item.percent}%`).join(", ")}" />`, "");
lines.push(`Snapshot: **${generatedAt}** · source: ${stats.source === "github_graphql" ? "GitHub GraphQL" : "public REST snapshot"}.`, "");
lines.push(`**Contribution record:** ${count(stats.contributions_last_year, "contribution")} · ${count(stats.commits, "commit")} · ${stats.pull_requests ?? 0} PRs (${stats.pull_requests_merged ?? 0} merged, ${stats.merge_rate ?? 0}% merge rate) · ${count(stats.issues, "issue")} · ${count(stats.active_days, "active day")}.`, "");
lines.push(`**Repository totals:** ${count(stats.public_repos, "public repo")} · ${count(stats.stars, "star")} · ${count(stats.forks, "fork")} · ${stats.following ?? 0} following.`, "");
if ((stats.recent_activity || []).length) {
  const recent = stats.recent_activity.slice(0, 3).map((item) => `\`${item.repo}\` — ${count(item.commits, "commit")}, ${item.prs} PRs, ${count(item.issues, "issue")}${item.last_date ? `, active ${item.last_date}` : ""}`).join(" · ");
  lines.push(`**Recent repositories:** ${recent}`, "");
}

if (meta.profile_views?.enabled && meta.profile_views?.url) {
  lines.push(`<img src="${meta.profile_views.url}" alt="Profile views" />`, "");
}

lines.push("## GitHub achievements", "");
lines.push("<details>", "<summary>Achievement criteria and current status</summary>", "");
for (const medal of medals || []) {
  lines.push(`- **${medal.name}** — ${medal.criteria} · ${medal.earned ? "Earned" : "Not currently unlocked"}`);
}
lines.push("", "</details>", "", "## Pinned repository", "");
for (const repo of pinned || []) {
  lines.push(`- **[${repo.name}](${repo.url})** — ${repo.description} · ${repo.language} · ★ ${repo.stars} · forks ${repo.forks}`);
}
lines.push("", "---", "", "Building useful things, one thoughtful step at a time.", "");

fs.writeFileSync(path.join(ROOT, "README.md"), lines.join("\n"), "utf8");
console.log(`Wrote ${path.join(ROOT, "README.md")} (${lines.join("\n").length} characters)`);
