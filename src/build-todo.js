#!/usr/bin/env node
// Keep private profile-maintenance notes out of the public README.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rows = [
  "# Profile maintenance notes",
  "",
  "These details were not public or confirmed in the source profile data, so they are not shown as placeholders in README.md.",
  "",
  "- [ ] Confirm whether the public display name should remain `frwderich` or use `Frederick Conrad Sijabat`.",
  "- [ ] Confirm the Remda milestone count and update its current status when needed.",
  "- [ ] Add education details if you want them included in the profile.",
  "- [ ] Add a direct LinkedIn or email link if you want those contact methods public.",
  "- [ ] Add other public projects or repositories when there is useful information to share.",
  "- [ ] Choose whether to enable a profile view counter; it is disabled by default.",
  "- [ ] Set or review pinned repositories manually on [your GitHub profile](https://github.com/frwderich).",
  "",
];
const destination = path.join(ROOT, "TODO.md");
fs.writeFileSync(destination, rows.join("\n"), "utf8");
console.log(`Wrote ${destination}`);
