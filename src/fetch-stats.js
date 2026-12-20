#!/usr/bin/env node
// Fetch GitHub stats + 52-week contribution calendar via GraphQL API (GITHUB_TOKEN).
// Falls back cleanly to existing data/stats.json when run offline or without a token.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONFIG_PATH = path.join(ROOT, "profile.config.yml");
const STATS_PATH = path.join(ROOT, "data", "stats.json");

const LANG_COLORS = {
  TypeScript: "#5f84b0",
  JavaScript: "#c9a65b",
  CSS: "#8b7da8",
  HTML: "#c2765b",
  Python: "#6c916f",
  Solidity: "#8e99ab",
  Go: "#6ca3b0",
  Rust: "#b57459",
  Shell: "#7c9473",
  PHP: "#7a78a6",
};

const QUERY = `
query($login: String!) {
  user(login: $login) {
    followers { totalCount }
    following { totalCount }
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
      totalCount
      nodes {
        nameWithOwner
        stargazerCount
        forkCount
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges { size node { name color } }
        }
      }
    }
    pullRequests(first: 100) {
      totalCount
      nodes { state }
    }
    issues(first: 1) { totalCount }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays { date contributionCount }
        }
      }
      commitContributionsByRepository(maxRepositories: 5) {
        repository { nameWithOwner }
        contributions { totalCount }
      }
    }
  }
}
`;

async function main() {
  const cfg = yaml.load(fs.readFileSync(CONFIG_PATH, "utf8"));
  const username = cfg.meta.username;
  const token = (process.env.GITHUB_TOKEN || "").trim();

  if (!token) {
    console.log(`No GITHUB_TOKEN provided; keeping existing snapshot at ${STATS_PATH}`);
    return;
  }

  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "frwderich-profile-motion",
      },
      body: JSON.stringify({ query: QUERY, variables: { login: username } }),
    });
    const payload = await res.json();
    if (payload.errors) throw new Error(JSON.stringify(payload.errors));

    const user = payload.data.user;
    const repos = user.repositories.nodes;
    const langTotals = {};
    let stars = 0;
    let forks = 0;

    for (const r of repos) {
      stars += r.stargazerCount;
      forks += r.forkCount;
      for (const e of r.languages.edges) {
        langTotals[e.node.name] = (langTotals[e.node.name] || 0) + e.size;
      }
    }
    const totalBytes = Object.values(langTotals).reduce((a, b) => a + b, 0) || 1;
    const languages = Object.entries(langTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, bytes]) => ({
        name,
        bytes,
        percent: Number(((bytes * 100) / totalBytes).toFixed(1)),
        color: LANG_COLORS[name] || "#7a869e",
      }));

    const cal = user.contributionsCollection.contributionCalendar;
    const allDays = cal.weeks.flatMap((w) => w.contributionDays);
    const activeDays = allDays.filter((d) => d.contributionCount > 0).length;
    const activeDates = allDays.filter((d) => d.contributionCount > 0).map((d) => d.date);
    const weekly = cal.weeks.slice(-16).map((w) => w.contributionDays.reduce((s, d) => s + d.contributionCount, 0));

    const prsTotal = user.pullRequests.totalCount;
    const prsMerged = user.pullRequests.nodes.filter((n) => n.state === "MERGED").length;
    const mergeRate = prsTotal ? Math.round((prsMerged * 100) / prsTotal) : 0;

    const recentActivity = user.contributionsCollection.commitContributionsByRepository.map((item) => ({
      repo: item.repository.nameWithOwner,
      commits: item.contributions.totalCount,
      prs: 0,
      issues: 0,
      last_date: "recent",
    }));

    const out = {
      generated_at: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
      source: "github_graphql",
      username,
      contributions_last_year: cal.totalContributions,
      commits: user.contributionsCollection.totalCommitContributions,
      pull_requests: prsTotal,
      pull_requests_merged: prsMerged,
      merge_rate: mergeRate,
      issues: user.issues.totalCount,
      active_days: activeDays,
      active_dates: activeDates,
      public_repos: user.repositories.totalCount,
      stars,
      forks,
      followers: user.followers.totalCount,
      following: user.following.totalCount,
      weekly_activity: weekly,
      languages,
      calendar_weeks: cal.weeks.slice(-52),
      recent_activity: recentActivity,
    };

    fs.mkdirSync(path.dirname(STATS_PATH), { recursive: true });
    fs.writeFileSync(STATS_PATH, JSON.stringify(out, null, 2) + "\n", "utf8");
    console.log(`Updated ${STATS_PATH} via GitHub GraphQL API`);
  } catch (err) {
    console.warn(`WARN: GraphQL fetch failed (${err.message}); retaining snapshot.`);
  }
}

main();
