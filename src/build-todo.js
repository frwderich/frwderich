#!/usr/bin/env node
// Scan profile.config.yml and README.md for TODO(me) placeholders -> TODO.md

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TARGETS = ["profile.config.yml", "README.md"];
const OUT = path.join(ROOT, "TODO.md");

function scan(rel) {
  const lines = fs.readFileSync(path.join(ROOT, rel), "utf8").split(/\r?\n/);
  const hits = [];
  lines.forEach((line, i) => {
    if (line.includes("TODO(me)") || line.includes("TODO:")) {
      hits.push({ line: i + 1, text: line.trim() });
    }
  });
  return hits;
}

const out = [
  "# TODO — Fill In Your Personal Profile Data",
  "",
  "Edit **`profile.config.yml`** in one pass, then run:",
  "",
  "```bash",
  "npm run build",
  "npm run build:readme",
  "npm run todo",
  "npm run lint:svg",
  "```",
  "",
  "## Manual GitHub Actions & Settings Checklist",
  "",
  "- [ ] **Create profile repository:** `https://github.com/frwderich/frwderich` returned 404 when built. Create it, push `main` and branch `vector-redesign`, open/review PR, and merge when approved.",
  "- [ ] **Set pinned repositories manually:** Go to [github.com/frwderich](https://github.com/frwderich) → *Customize your pins* and select `remajadanielcws` plus any future repos.",
  "- [ ] **Trigger workflows once:** Run *Update Time-of-Day Phase* and *Update Chronicle Stats* from the Actions tab so live GraphQL stats (including the real 52-week contribution calendar) replace the `public_rest_snapshot` fallback.",
  "- [ ] **Profile views counter (optional):** Disabled by default. Enable in `profile.config.yml` under `meta.profile_views` if desired.",
  "- [ ] **Display name confirmation:** GitHub profile shows `frwderich`, while commit author on `remajadanielcws` shows `Frederick Conrad Sijabat`.",
  "",
  "## Placeholders Found (Exact File & Line)",
  "",
];

let total = 0;
for (const rel of TARGETS) {
  const hits = scan(rel);
  total += hits.length;
  out.push(`### \`${rel}\` (${hits.length} items)`);
  out.push("");
  for (const h of hits) {
    const clean = h.text.replace(/`/g, "'");
    const clipped = clean.length > 140 ? clean.slice(0, 137) + "..." : clean;
    out.push(`- [ ] \`${rel}:${h.line}\` — \`${clipped}\``);
  }
  out.push("");
}
out.push(`<sub>Total placeholder occurrences tracked: **${total}**</sub>`);
out.push("");

fs.writeFileSync(OUT, out.join("\n"), "utf8");
console.log(`Wrote ${OUT} (${total} placeholders)`);
