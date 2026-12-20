#!/usr/bin/env python3
"""Scan README.md and profile.config.yml for TODO(me) placeholders and emit TODO.md."""

from __future__ import annotations

from pathlib import Path
from typing import List, Tuple

ROOT = Path(__file__).resolve().parent.parent
TARGETS = ["profile.config.yml", "README.md"]
OUT = ROOT / "TODO.md"


def scan_file(rel: str) -> List[Tuple[int, str]]:
    path = ROOT / rel
    hits: List[Tuple[int, str]] = []
    for idx, line in enumerate(path.read_text(encoding="utf-8").splitlines(), start=1):
        if "TODO(me)" in line or "TODO:" in line:
            hits.append((idx, line.strip()))
    return hits


def main() -> int:
    lines = [
        "# TODO — Fill In Your Personal Profile Data",
        "",
        "Edit **`profile.config.yml`** in one pass, then run:",
        "",
        "```bash",
        "python scripts/generate_assets.py",
        "python scripts/generate_stats.py",
        "python scripts/build_readme.py",
        "python scripts/generate_todo.py",
        "```",
        "",
        "## Manual GitHub Actions / Settings Checklist",
        "",
        "- [ ] **Create profile repository:** `https://github.com/frwderich/frwderich` did not exist yet (HTTP 404) when this redesign was built on branch `pixel-redesign`. Create it on GitHub, push `main` + `pixel-redesign`, inspect the PR, and merge when approved.",
        "- [ ] **Set pinned repositories manually:** GitHub's API cannot modify profile pins. Go to [github.com/frwderich](https://github.com/frwderich) → *Customize your pins* and pin `remajadanielcws` plus any other repos you want featured.",
        "- [ ] **Run workflows once:** After pushing to `main`, trigger *Update Time-of-Day Scene*, *Update GitHub Chronicle Stats*, and *Generate Contribution Snake* from the Actions tab (or wait for their cron schedules). The contribution snake appears once the `output` branch is created.",
        "- [ ] **Profile views counter (optional):** Skipped by default to avoid unstyled third-party trackers. To enable one, set `meta.profile_views.enabled: true` and `meta.profile_views.url` in `profile.config.yml` (e.g., `https://komarev.com/ghpvc/?username=frwderich&label=profile%20views&color=5876a0&style=flat-square` or a custom `hits.sh` badge).",
        "- [ ] **Display name check:** Your GitHub profile `name` is `frwderich`, while the initial commit author on `remajadanielcws` is `Frederick Conrad Sijabat`. Confirm which display name you want shown.",
        "",
        "## Placeholders Found (Exact File & Line)",
        "",
    ]

    total = 0
    for rel in TARGETS:
        hits = scan_file(rel)
        total += len(hits)
        lines.append(f"### `{rel}` ({len(hits)} items)")
        lines.append("")
        if not hits:
            lines.append("- None!")
        else:
            for ln, text in hits:
                safe = text.replace("`", "'")
                if len(safe) > 140:
                    safe = safe[:137] + "..."
                lines.append(f"- [ ] `{rel}:{ln}` — `{safe}`")
        lines.append("")

    lines.append(f"<sub>Total placeholder occurrences tracked: **{total}**</sub>")
    lines.append("")
    OUT.write_text("\n".join(lines), encoding="utf-8")
    print(f"Wrote {OUT} ({total} placeholders)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
