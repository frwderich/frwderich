#!/usr/bin/env python3
"""Render README.md from profile.config.yml and data/stats.json.

Strict GitHub README compliance:
  - No JavaScript, no <style>, no <iframe>, no style= attributes
  - Explicit width on images (max 830px) and meaningful alt text
  - Relative repo paths for local assets
  - Every datum also rendered as real Markdown/HTML text (mobile & accessible)
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Dict, List

import yaml

ROOT = Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT / "profile.config.yml"
STATS_JSON = ROOT / "data" / "stats.json"
OUT_README = ROOT / "README.md"


def esc_cell(s: str) -> str:
    return str(s).replace("|", "\\|").strip()


def build_readme(cfg: Dict[str, Any], stats: Dict[str, Any]) -> str:
    meta = cfg["meta"]
    ident = cfg["identity"]
    about = cfg["about"]
    quests = cfg.get("quests", [])
    projects = cfg.get("featured_projects", [])
    more_projects = cfg.get("more_projects", [])
    armory = cfg["armory"]
    edu = cfg.get("education", [])
    medals = cfg.get("medals", [])
    pins = cfg.get("pinned_repos", [])
    tavern = cfg["tavern"]

    username = meta["username"]
    repo = meta["repo"]

    lines: List[str] = []

    # 1. Banner & Heraldry
    lines.append("<!-- Generated from profile.config.yml + data/stats.json via scripts/build_readme.py -->")
    lines.append("<!-- ===== 1. BANNER & HERALDRY ===== -->")
    lines.append('<div align="center">')
    lines.append("")
    lines.append(
        f'<img src="assets/current.gif" width="830" '
        f'alt="Pixel-art medieval landscape showing a lonely knight in a faded-blue tabard with his warm orange tabby cat — updates hourly for WIB (UTC+7)" />'
    )
    lines.append("")
    lines.append(
        f'<img src="assets/ui/nameplate.svg" width="520" '
        f'alt="{ident["name"]} ({ident["handle"]})" />'
    )
    lines.append("")
    lines.append(f'# {ident["name"]} (`{ident["handle"]}`)')
    lines.append("")
    lines.append(f'**{ident["tagline"]}**')
    lines.append("")
    lines.append(
        f'Pronouns: `{ident["pronouns"]}` · '
        f'Location: **{ident["location"]}** · '
        f'Followers: **{stats.get("followers", ident["followers"])}** · '
        f'Following: **{stats.get("following", ident["following"])}**'
    )
    lines.append("")
    lines.append(f'Website: [{ident["website_label"]}]({ident["website"]})')
    lines.append("")

    # Pixel social badges row
    social_parts = []
    for s in ident.get("socials", []):
        icon_file = f'assets/ui/social-{s["icon"]}.svg'
        alt = s["text"] if s.get("status") == "placeholder" else f'{s["label"]}: {s["text"]}'
        img_tag = f'<img src="{icon_file}" height="28" alt="{alt}" />'
        if s.get("url"):
            social_parts.append(f'<a href="{s["url"]}">{img_tag}</a>')
        else:
            social_parts.append(img_tag)
    lines.append(" ".join(social_parts))
    lines.append("")

    # Real text fallback list of social links
    text_socials = []
    for s in ident.get("socials", []):
        if s.get("url"):
            text_socials.append(f'[{s["label"]}]({s["url"]})')
        else:
            text_socials.append(f'{s["label"]}: `{s["text"]}`')
    lines.append("<sub>" + " · ".join(text_socials) + "</sub>")
    lines.append("")

    # Profile views counter (opt-in placeholder; documented in TODO.md)
    pv = meta.get("profile_views", {})
    if pv.get("enabled") and pv.get("url"):
        lines.append(f'<img src="{pv["url"]}" alt="Profile views counter" />')
    else:
        lines.append("<sub>Profile views: `TODO(me): enable counter in profile.config.yml (see TODO.md)`</sub>")
    lines.append("")

    # Collapsed gallery of all 4 time-of-day scenes
    lines.append("<details>")
    lines.append("<summary><b>See the realm at every hour (WIB / UTC+7)</b></summary>")
    lines.append("")
    lines.append("<table>")
    lines.append("<tr>")
    lines.append(
        '<td width="50%" align="center"><img src="assets/scenes/pagi.gif" width="390" '
        'alt="Pagi (05:00-10:00 WIB): misty sunrise meadow, knight walking slowly with orange tabby cat trotting behind" /><br />'
        "<sub><b>Pagi</b> · 05:00–10:00 WIB · Misty sunrise</sub></td>"
    )
    lines.append(
        '<td width="50%" align="center"><img src="assets/scenes/siang.gif" width="390" '
        'alt="Siang (10:00-15:00 WIB): quiet bright river, knight sitting with sword across knees and shield leaning beside boulder, cat gazing at water" /><br />'
        "<sub><b>Siang</b> · 10:00–15:00 WIB · Quiet river</sub></td>"
    )
    lines.append("</tr>")
    lines.append("<tr>")
    lines.append(
        '<td width="50%" align="center"><img src="assets/scenes/sore.gif" width="390" '
        'alt="Sore (15:00-18:00 WIB): golden-hour hilltop meadow with long shadows, knight facing sunset with cat by his foot" /><br />'
        "<sub><b>Sore</b> · 15:00–18:00 WIB · Golden hour</sub></td>"
    )
    lines.append(
        '<td width="50%" align="center"><img src="assets/scenes/malam.gif" width="390" '
        'alt="Malam (18:00-05:00 WIB): dark starry forest clearing with campfire, knight dozing against log, sword planted, cat curled beside his leg" /><br />'
        "<sub><b>Malam</b> · 18:00–05:00 WIB · Forest campfire</sub></td>"
    )
    lines.append("</tr>")
    lines.append("</table>")
    lines.append("")
    lines.append("</details>")
    lines.append("")
    lines.append("</div>")
    lines.append("")
    lines.append('<img src="assets/ui/divider.svg" width="820" alt="" />')
    lines.append("")

    # 2. Character Sheet
    lines.append("<!-- ===== 2. CHARACTER SHEET ===== -->")
    lines.append("## Character Sheet")
    lines.append("")
    for p in about.get("bio", []):
        lines.append(p)
        lines.append("")
    lines.append(f'**Status:** {about["status"]}')
    lines.append("")
    lines.append("```yaml")
    for k, v in about.get("character_sheet", {}).items():
        lines.append(f'{k}: "{v}"')
    lines.append("```")
    lines.append("")
    lines.append(f'<sub>{ident.get("display_name_note", "")}</sub>')
    lines.append("")
    lines.append('<img src="assets/ui/divider.svg" width="820" alt="" />')
    lines.append("")

    # 3. Current Quests
    lines.append("<!-- ===== 3. CURRENT QUESTS ===== -->")
    lines.append("## Current Quests")
    lines.append("")
    for idx, q in enumerate(quests, start=1):
        done, total = int(q["done"]), int(q["total"])
        title = q["title"]
        title_md = f'[{title}]({q["url"]})' if q.get("url") else title
        lines.append(
            f'<img src="assets/ui/icon-{q["icon"]}.svg" width="18" height="18" alt="" align="absmiddle" /> '
            f'**{title_md}** — *{q["status"]}* · **{done} of {total} milestones**  '
        )
        lines.append(
            f'<img src="assets/ui/hp-quest-{idx}.svg" width="210" '
            f'alt="{title}: {done} of {total} milestones completed" />  '
        )
        note_str = f' <sub>({q["note"]})</sub>' if q.get("note") and q["note"] != "placeholder" else ""
        lines.append(f'{q["summary"]}{note_str}')
        lines.append("")
    lines.append('<img src="assets/ui/divider.svg" width="820" alt="" />')
    lines.append("")

    # 4. Hall of Deeds
    lines.append("<!-- ===== 4. HALL OF DEEDS ===== -->")
    lines.append("## Hall of Deeds")
    lines.append("")
    lines.append("<table>")
    for i in range(0, len(projects), 2):
        lines.append("<tr>")
        for p in projects[i : i + 2]:
            stack_str = " · ".join(p.get("stack", []))
            link_items = []
            lk = p.get("links", {})
            if lk.get("repo"):
                link_items.append(f'<a href="{lk["repo"]}">Repo</a>')
            if lk.get("case_study"):
                link_items.append(f'<a href="{lk["case_study"]}">Case study</a>')
            if lk.get("live"):
                link_items.append(f'<a href="{lk["live"]}">Live</a>')
            link_line = " · ".join(link_items) if link_items else "<code>TODO(me): add Repo / Case study / Live links</code>"

            lines.append('<td width="50%" valign="top">')
            lines.append(
                f'<h4><img src="assets/ui/icon-{p["icon"]}.svg" width="18" height="18" alt="" align="absmiddle" /> '
                f'{p["title"]}</h4>'
            )
            lines.append(f'<sub><code>{p["category"]}</code> · {stack_str}</sub>')
            lines.append(f'<p>{p["description"]}</p>')
            lines.append(f'<p>{link_line}</p>')
            lines.append("</td>")
        if len(projects[i : i + 2]) == 1:
            lines.append('<td width="50%" valign="top"></td>')
        lines.append("</tr>")
    lines.append("</table>")
    lines.append("")
    lines.append("<details>")
    lines.append("<summary><b>More projects</b></summary>")
    lines.append("")
    lines.append("| Project | Area | Summary |")
    lines.append("| --- | --- | --- |")
    for mp in more_projects:
        pname = f'[{esc_cell(mp["project"])}]({mp["url"]})' if mp.get("url") else esc_cell(mp["project"])
        lines.append(f'| {pname} | {esc_cell(mp["area"])} | {esc_cell(mp["summary"])} |')
    lines.append("")
    lines.append("</details>")
    lines.append("")
    lines.append('<img src="assets/ui/divider.svg" width="820" alt="" />')
    lines.append("")

    # 5. The Armory
    lines.append("<!-- ===== 5. THE ARMORY ===== -->")
    lines.append("## The Armory")
    lines.append("")
    lines.append("<table>")
    slots = armory.get("slots", [])
    for i in range(0, len(slots), 2):
        lines.append("<tr>")
        for sl in slots[i : i + 2]:
            items_md = " ".join(f"<code>{it}</code>" for it in sl["items"])
            lines.append('<td width="50%" valign="top">')
            lines.append(
                f'<b><img src="assets/ui/icon-{sl["icon"]}.svg" width="18" height="18" alt="" align="absmiddle" /> '
                f'{sl["slot"]}</b><br />{items_md}'
            )
            lines.append("</td>")
        if len(slots[i : i + 2]) == 1:
            lines.append('<td width="50%" valign="top"></td>')
        lines.append("</tr>")
    lines.append("</table>")
    lines.append("")
    lines.append(f'**Also:** {armory["also"]}')
    lines.append("")
    lines.append('<img src="assets/ui/divider.svg" width="820" alt="" />')
    lines.append("")

    # 6. Scrolls of Learning
    lines.append("<!-- ===== 6. SCROLLS OF LEARNING ===== -->")
    lines.append("## Scrolls of Learning")
    lines.append("")
    lines.append("| Years | Institution | Program | Focus |")
    lines.append("| --- | --- | --- | --- |")
    for ed in edu:
        lines.append(
            f'| {esc_cell(ed["years"])} | **{esc_cell(ed["institution"])}** | '
            f'{esc_cell(ed["program"])} | {esc_cell(ed["focus"])} |'
        )
    lines.append("")
    lines.append('<img src="assets/ui/divider.svg" width="820" alt="" />')
    lines.append("")

    # 7. Medals
    lines.append("<!-- ===== 7. MEDALS ===== -->")
    lines.append("## Medals")
    lines.append("")
    lines.append('<div align="center">')
    lines.append("")
    medal_imgs = []
    for m in medals:
        state = "earned" if m.get("earned") else "locked"
        medal_imgs.append(
            f'<img src="assets/ui/medal-{m["id"]}.svg" width="124" height="94" '
            f'alt="{m["name"]} ({state}): {m["criteria"]}" />'
        )
    lines.append(" ".join(medal_imgs))
    lines.append("")
    lines.append("</div>")
    lines.append("")
    lines.append("| Medal | Criteria | Status |")
    lines.append("| --- | --- | --- |")
    for m in medals:
        st = "Earned" if m.get("earned") else "`TODO(me): not publicly visible yet`"
        lines.append(f'| **{m["name"]}** | {m["criteria"]} | {st} |')
    lines.append("")
    lines.append('<img src="assets/ui/divider.svg" width="820" alt="" />')
    lines.append("")

    # 8 & 10. The Chronicle
    lines.append("<!-- ===== 8 & 10. THE CHRONICLE ===== -->")
    lines.append("## The Chronicle")
    lines.append("")
    lines.append('<div align="center">')
    lines.append("")
    lines.append(
        '<img src="assets/stats/overview.svg" width="465" '
        'alt="GitHub stats ledger: contributions in the last year, commits, PRs, merge rate, issues, active days, repos, stars, and 16-week activity sparkline" /> '
        '<img src="assets/stats/languages.svg" width="315" '
        'alt="Most used programming languages by byte share" />'
    )
    lines.append("")
    lines.append(
        '<img src="assets/stats/activity.svg" width="820" '
        'alt="Recent repository contribution activity: commits, PRs, issues, and last active date" />'
    )
    lines.append("")
    lines.append("</div>")
    lines.append("")
    # Accessible text mirror of stats
    lang_summary = ", ".join(f'{l["name"]} ({l["percent"]:.1f}%)' for l in stats.get("languages", [])) or "None yet"
    lines.append(
        f'- **Last year:** **{stats.get("contributions_last_year", 0)}** contributions · '
        f'**{stats.get("commits", 0)}** commits · '
        f'**{stats.get("pull_requests", 0)}** PRs (**{stats.get("merge_rate", 0)}%** merge rate) · '
        f'**{stats.get("issues", 0)}** issues · '
        f'**{stats.get("active_days", 0)}** active days'
    )
    lines.append(
        f'- **Inventory:** **{stats.get("public_repos", 0)}** public repos · '
        f'**{stats.get("stars", 0)}** stars · '
        f'**{stats.get("forks", 0)}** forks'
    )
    lines.append(f"- **Top languages:** {lang_summary}")
    lines.append(f'- **Data source:** `{stats.get("source", "snapshot")}` (updated `{stats.get("generated_at", "")}` via GitHub Actions GraphQL workflow)')
    lines.append("")
    # Contribution graph / snake (Platane/snk output branch)
    lines.append("### Contribution Snake")
    lines.append("")
    lines.append('<div align="center">')
    lines.append(
        f'<picture>'
        f'<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/{repo}/output/github-snake-dark.svg" />'
        f'<img src="https://raw.githubusercontent.com/{repo}/output/github-snake.svg" width="820" '
        f'alt="Contribution snake eating the last 12 months of contributions in medieval palette (generated on the output branch by .github/workflows/snake.yml)" />'
        f'</picture>'
    )
    lines.append("</div>")
    lines.append("")
    lines.append(
        "<sub>Runs automatically on GitHub via `.github/workflows/snake.yml` (outputs to the `output` branch). "
        "Before the repository is pushed and the workflow runs once, this image will appear once published.</sub>"
    )
    lines.append("")
    lines.append("### Recent Campaigns")
    lines.append("")
    lines.append("| Repository | Commits | PRs | Issues | Last Active |")
    lines.append("| --- | ---: | ---: | ---: | --- |")
    for act in stats.get("recent_activity", []):
        lines.append(
            f'| [{act["repo"]}](https://github.com/{act["repo"]}) | '
            f'{act.get("commits", 0)} | {act.get("prs", 0)} | {act.get("issues", 0)} | '
            f'{act.get("last_date", "-")} |'
        )
    if not stats.get("recent_activity"):
        lines.append("| No recent public campaigns recorded yet | 0 | 0 | 0 | - |")
    lines.append("")
    lines.append('<img src="assets/ui/divider.svg" width="820" alt="" />')
    lines.append("")

    # 9. Pinned Banners
    lines.append("<!-- ===== 9. PINNED BANNERS ===== -->")
    lines.append("## Pinned Banners")
    lines.append("")
    lines.append("<table>")
    for i in range(0, len(pins), 2):
        lines.append("<tr>")
        for pr in pins[i : i + 2]:
            lines.append('<td width="50%" valign="top">')
            lines.append(f'<h4><a href="{pr["url"]}">{pr["name"]}</a></h4>')
            lines.append(f'<p>{pr["description"]}</p>')
            lines.append(f'<sub><code>{pr["language"]}</code> · ★ {pr["stars"]} · ⑂ {pr["forks"]}</sub>')
            lines.append("</td>")
        if len(pins[i : i + 2]) == 1:
            lines.append('<td width="50%" valign="top"></td>')
        lines.append("</tr>")
    lines.append("</table>")
    lines.append("")
    lines.append(f"<sub>Pinned repositories cannot be edited via API — manage real pins manually on [github.com/{username}](https://github.com/{username}) (see `TODO.md`).</sub>")
    lines.append("")
    lines.append('<img src="assets/ui/divider.svg" width="820" alt="" />')
    lines.append("")

    # 11. The Tavern
    lines.append("<!-- ===== 11. THE TAVERN ===== -->")
    lines.append("## The Tavern")
    lines.append("")
    lines.append(f'<img src="assets/ui/icon-cat.svg" width="20" height="20" alt="Orange tabby cat icon" align="absmiddle" /> {tavern["hobbies"]}')
    lines.append("")
    q_line = f'> "{tavern["quote"]}"'
    if tavern.get("quote_author"):
        q_line += f' — *{tavern["quote_author"]}*'
    lines.append(q_line)
    lines.append("")
    lines.append('<div align="center">')
    lines.append(f'<sub>{tavern["closing_line"]}</sub>')
    lines.append("</div>")
    lines.append("")

    return "\n".join(lines)


def main() -> int:
    cfg = yaml.safe_load(CONFIG_PATH.read_text(encoding="utf-8"))
    stats = json.loads(STATS_JSON.read_text(encoding="utf-8"))
    OUT_README.write_text(build_readme(cfg, stats), encoding="utf-8")
    print(f"Wrote {OUT_README} ({OUT_README.stat().st_size} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
