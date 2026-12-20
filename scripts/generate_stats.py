#!/usr/bin/env python3
"""Fetch GitHub stats via GraphQL API (GITHUB_TOKEN) or fallback to data/stats.json,
and render crisp pixel-styled SVG cards (shape-rendering="crispEdges").

No third-party stat-card services are used.
"""

from __future__ import annotations

import json
import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List
import urllib.request
import xml.sax.saxutils as sx

import yaml

ROOT = Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT / "profile.config.yml"
STATS_JSON = ROOT / "data" / "stats.json"
STATS_DIR = ROOT / "assets" / "stats"

FONT_STACK = "'Silkscreen', 'Press Start 2P', ui-monospace, 'Cascadia Mono', 'Courier New', monospace"

LANG_COLORS = {
    "TypeScript": "#5f84b0",
    "JavaScript": "#c9a65b",
    "CSS": "#8b7da8",
    "HTML": "#c2765b",
    "Python": "#6c916f",
    "Solidity": "#8e99ab",
    "Go": "#6ca3b0",
    "Rust": "#b57459",
    "Shell": "#7c9473",
    "PHP": "#7a78a6",
}

GRAPHQL_QUERY = """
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
        pushedAt
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node { name color }
          }
        }
      }
    }
    pullRequests(first: 100) {
      totalCount
      nodes { state }
    }
    issues(first: 1) {
      totalCount
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
          }
        }
      }
      commitContributionsByRepository(maxRepositories: 5) {
        repository { nameWithOwner }
        contributions { totalCount }
      }
    }
  }
}
"""


def fetch_graphql(username: str, token: str) -> Dict[str, Any]:
    req = urllib.request.Request(
        "https://api.github.com/graphql",
        data=json.dumps({"query": GRAPHQL_QUERY, "variables": {"login": username}}).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            "User-Agent": "frwderich-profile-stats",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    if "errors" in payload:
        raise RuntimeError(f"GraphQL error: {payload['errors']}")
    user = payload["data"]["user"]
    repos = user["repositories"]["nodes"]
    stars = sum(r["stargazerCount"] for r in repos)
    forks = sum(r["forkCount"] for r in repos)

    lang_totals: Dict[str, int] = {}
    for r in repos:
        for edge in r["languages"]["edges"]:
            lname = edge["node"]["name"]
            lang_totals[lname] = lang_totals.get(lname, 0) + int(edge["size"])
    total_bytes = sum(lang_totals.values()) or 1
    languages = [
        {
            "name": name,
            "bytes": size,
            "percent": round(size * 100.0 / total_bytes, 1),
            "color": LANG_COLORS.get(name, "#7a869e"),
        }
        for name, size in sorted(lang_totals.items(), key=lambda kv: kv[1], reverse=True)[:6]
    ]

    cal = user["contributionsCollection"]["contributionCalendar"]
    all_days = [d for w in cal["weeks"] for d in w["contributionDays"]]
    active_days = sum(1 for d in all_days if d["contributionCount"] > 0)
    weekly = [sum(d["contributionCount"] for d in w["contributionDays"]) for w in cal["weeks"][-16:]]

    prs_total = user["pullRequests"]["totalCount"]
    prs_merged = sum(1 for p in user["pullRequests"]["nodes"] if p["state"] == "MERGED")
    merge_rate = round(prs_merged * 100 / prs_total) if prs_total else 0

    recent_activity = []
    for item in user["contributionsCollection"]["commitContributionsByRepository"]:
        recent_activity.append({
            "repo": item["repository"]["nameWithOwner"],
            "commits": item["contributions"]["totalCount"],
            "prs": 0,
            "issues": 0,
            "last_date": "recent",
        })

    return {
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "source": "github_graphql",
        "username": username,
        "contributions_last_year": cal["totalContributions"],
        "commits": user["contributionsCollection"]["totalCommitContributions"],
        "pull_requests": prs_total,
        "pull_requests_merged": prs_merged,
        "merge_rate": merge_rate,
        "issues": user["issues"]["totalCount"],
        "active_days": active_days,
        "public_repos": user["repositories"]["totalCount"],
        "stars": stars,
        "forks": forks,
        "followers": user["followers"]["totalCount"],
        "following": user["following"]["totalCount"],
        "weekly_activity": weekly,
        "languages": languages,
        "recent_activity": recent_activity,
    }


def svg_frame(w: int, h: int, title: str, subtitle: str = "") -> str:
    parts = [
        f'<rect x="0" y="0" width="{w}" height="{h}" fill="#1b2130"/>',
        f'<rect x="2" y="2" width="{w - 4}" height="{h - 4}" fill="#252e42"/>',
        f'<rect x="2" y="2" width="{w - 4}" height="2" fill="#5b6f94"/>',
        f'<rect x="2" y="{h - 4}" width="{w - 4}" height="2" fill="#171c29"/>',
        # Corner brass rivets
        '<rect x="6" y="6" width="4" height="4" fill="#cfa263"/>',
        f'<rect x="{w - 10}" y="6" width="4" height="4" fill="#cfa263"/>',
        f'<rect x="6" y="{h - 10}" width="4" height="4" fill="#cfa263"/>',
        f'<rect x="{w - 10}" y="{h - 10}" width="4" height="4" fill="#cfa263"/>',
        # Header band
        f'<rect x="14" y="10" width="{w - 28}" height="22" fill="#1f2738"/>',
        f'<text x="22" y="25" font-family="{FONT_STACK}" font-size="11" font-weight="bold" fill="#e8cfa0">{sx.escape(title)}</text>',
    ]
    if subtitle:
        parts.append(
            f'<text x="{w - 22}" y="25" text-anchor="end" font-family="{FONT_STACK}" font-size="9" fill="#8fa0bd">{sx.escape(subtitle)}</text>'
        )
    return "".join(parts)


def wrap_svg(w: int, h: int, body: str, label: str) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
        f'viewBox="0 0 {w} {h}" shape-rendering="crispEdges" role="img">'
        f"<title>{sx.escape(label)}</title>{body}</svg>\n"
    )


def render_overview(stats: Dict[str, Any]) -> None:
    w, h = 480, 206
    parts = [svg_frame(w, h, "THE CHRONICLE · LEDGER", stats.get("username", "frwderich"))]

    rows = [
        ("CONTRIBS (1Y)", str(stats.get("contributions_last_year", 0)), "REPOS", str(stats.get("public_repos", 0))),
        ("COMMITS", str(stats.get("commits", 0)), "STARS", str(stats.get("stars", 0))),
        ("PULL REQUESTS", str(stats.get("pull_requests", 0)), "MERGE RATE", f"{stats.get('merge_rate', 0)}%"),
        ("ISSUES", str(stats.get("issues", 0)), "ACTIVE DAYS", str(stats.get("active_days", 0))),
    ]
    for i, (k1, v1, k2, v2) in enumerate(rows):
        y = 54 + i * 24
        parts.append(f'<text x="24" y="{y}" font-family="{FONT_STACK}" font-size="9" fill="#9fb0cc">{k1}</text>')
        parts.append(f'<text x="206" y="{y}" text-anchor="end" font-family="{FONT_STACK}" font-size="11" font-weight="bold" fill="#ebe3d5">{v1}</text>')
        parts.append(f'<text x="252" y="{y}" font-family="{FONT_STACK}" font-size="9" fill="#9fb0cc">{k2}</text>')
        parts.append(f'<text x="454" y="{y}" text-anchor="end" font-family="{FONT_STACK}" font-size="11" font-weight="bold" fill="#ebe3d5">{v2}</text>')
        if i < len(rows) - 1:
            parts.append(f'<rect x="24" y="{y + 7}" width="430" height="1" fill="#323d57"/>')

    # Vertical divider between columns
    parts.append('<rect x="228" y="42" width="2" height="90" fill="#323d57"/>')

    # Weekly activity sparkline (16 pixel bars)
    weekly = stats.get("weekly_activity") or [0] * 16
    mx = max(max(weekly), 1)
    parts.append(f'<text x="24" y="150" font-family="{FONT_STACK}" font-size="8" fill="#8fa0bd">WEEKLY SPARKLINE (16W)</text>')
    sx0, sy_base, max_bh = 24, 186, 26
    bw, gap = 22, 5
    for idx, val in enumerate(weekly[-16:]):
        bx = sx0 + idx * (bw + gap)
        # Baseline track
        parts.append(f'<rect x="{bx}" y="{sy_base - 2}" width="{bw}" height="2" fill="#3a4561"/>')
        if val > 0:
            bh = max(4, int(round((val / mx) * max_bh)))
            parts.append(f'<rect x="{bx}" y="{sy_base - bh}" width="{bw}" height="{bh}" fill="#df8845"/>')
            parts.append(f'<rect x="{bx}" y="{sy_base - bh}" width="{bw}" height="3" fill="#f5bd73"/>')

    (STATS_DIR / "overview.svg").write_text(
        wrap_svg(w, h, "".join(parts), "GitHub chronicle overview stats and weekly sparkline"),
        encoding="utf-8",
    )


def render_languages(stats: Dict[str, Any]) -> None:
    w, h = 330, 206
    parts = [svg_frame(w, h, "TONGUES FORGED", "BYTES")]
    langs: List[Dict[str, Any]] = stats.get("languages") or []

    # Stacked crisp horizontal pixel bar
    bx, by, total_w, bh = 22, 46, w - 44, 16
    parts.append(f'<rect x="{bx - 2}" y="{by - 2}" width="{total_w + 4}" height="{bh + 4}" fill="#181d2b"/>')
    cur = bx
    for i, lang in enumerate(langs):
        seg = int(round((lang.get("percent", 0) / 100.0) * total_w))
        if i == len(langs) - 1:
            seg = max(0, (bx + total_w) - cur)
        if seg > 0:
            parts.append(f'<rect x="{cur}" y="{by}" width="{seg}" height="{bh}" fill="{lang.get("color", "#6b86ad")}"/>')
            cur += seg

    # Breakdown rows
    for i, lang in enumerate(langs[:6]):
        y = 84 + i * 20
        col = lang.get("color", "#6b86ad")
        parts.append(f'<rect x="22" y="{y - 9}" width="10" height="10" fill="{col}"/>')
        parts.append(f'<text x="40" y="{y}" font-family="{FONT_STACK}" font-size="10" fill="#ebe3d5">{sx.escape(lang["name"])}</text>')
        parts.append(f'<text x="{w - 22}" y="{y}" text-anchor="end" font-family="{FONT_STACK}" font-size="10" fill="#b8c4d9">{lang["percent"]:.1f}%</text>')

    if not langs:
        parts.append(f'<text x="22" y="90" font-family="{FONT_STACK}" font-size="10" fill="#8fa0bd">No public language data yet.</text>')

    (STATS_DIR / "languages.svg").write_text(
        wrap_svg(w, h, "".join(parts), "Most used programming languages"),
        encoding="utf-8",
    )


def render_activity(stats: Dict[str, Any]) -> None:
    w, h = 820, 128
    parts = [svg_frame(w, h, "RECENT CAMPAIGNS", stats.get("source", "snapshot").upper())]
    acts = stats.get("recent_activity") or []
    parts.append(f'<text x="24" y="50" font-family="{FONT_STACK}" font-size="9" fill="#8fa0bd">REPOSITORY</text>')
    parts.append(f'<text x="460" y="50" font-family="{FONT_STACK}" font-size="9" fill="#8fa0bd">COMMITS</text>')
    parts.append(f'<text x="560" y="50" font-family="{FONT_STACK}" font-size="9" fill="#8fa0bd">PRS</text>')
    parts.append(f'<text x="640" y="50" font-family="{FONT_STACK}" font-size="9" fill="#8fa0bd">ISSUES</text>')
    parts.append(f'<text x="{w - 24}" y="50" text-anchor="end" font-family="{FONT_STACK}" font-size="9" fill="#8fa0bd">LAST</text>')
    parts.append(f'<rect x="24" y="56" width="{w - 48}" height="1" fill="#3b4763"/>')

    if acts:
        for i, row in enumerate(acts[:3]):
            y = 76 + i * 20
            parts.append(f'<rect x="24" y="{y - 8}" width="6" height="6" fill="#df8845"/>')
            parts.append(f'<text x="38" y="{y}" font-family="{FONT_STACK}" font-size="10" fill="#ebe3d5">{sx.escape(row["repo"])}</text>')
            parts.append(f'<text x="460" y="{y}" font-family="{FONT_STACK}" font-size="10" fill="#d9b372">{row.get("commits", 0)}</text>')
            parts.append(f'<text x="560" y="{y}" font-family="{FONT_STACK}" font-size="10" fill="#b8c4d9">{row.get("prs", 0)}</text>')
            parts.append(f'<text x="640" y="{y}" font-family="{FONT_STACK}" font-size="10" fill="#b8c4d9">{row.get("issues", 0)}</text>')
            parts.append(f'<text x="{w - 24}" y="{y}" text-anchor="end" font-family="{FONT_STACK}" font-size="9" fill="#98a8c4">{sx.escape(str(row.get("last_date", "-")))}</text>')
    else:
        parts.append(f'<text x="24" y="80" font-family="{FONT_STACK}" font-size="10" fill="#8fa0bd">No recent public campaign activity recorded.</text>')

    (STATS_DIR / "activity.svg").write_text(
        wrap_svg(w, h, "".join(parts), "Recent repository contribution activity"),
        encoding="utf-8",
    )


def main() -> int:
    cfg = yaml.safe_load(CONFIG_PATH.read_text(encoding="utf-8"))
    username = cfg["meta"]["username"]
    token = os.environ.get("GITHUB_TOKEN", "").strip()

    if token:
        try:
            stats = fetch_graphql(username, token)
            STATS_JSON.parent.mkdir(parents=True, exist_ok=True)
            STATS_JSON.write_text(json.dumps(stats, indent=2) + "\n", encoding="utf-8")
            print(f"Fetched live GraphQL stats for {username}")
        except Exception as exc:
            print(f"WARN: GraphQL fetch failed ({exc}); using cached {STATS_JSON}")
            stats = json.loads(STATS_JSON.read_text(encoding="utf-8"))
    else:
        stats = json.loads(STATS_JSON.read_text(encoding="utf-8"))
        print(f"No GITHUB_TOKEN set; rendering SVG cards from {STATS_JSON}")

    STATS_DIR.mkdir(parents=True, exist_ok=True)
    render_overview(stats)
    render_languages(stats)
    render_activity(stats)
    print(f"Rendered stats SVGs in {STATS_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
