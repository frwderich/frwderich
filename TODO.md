# TODO — Fill In Your Personal Profile Data

Edit **`profile.config.yml`** in one pass, then run:

```bash
python scripts/generate_assets.py
python scripts/generate_stats.py
python scripts/build_readme.py
python scripts/generate_todo.py
```

## Manual GitHub Actions / Settings Checklist

- [ ] **Create profile repository:** `https://github.com/frwderich/frwderich` did not exist yet (HTTP 404) when this redesign was built on branch `pixel-redesign`. Create it on GitHub, push `main` + `pixel-redesign`, inspect the PR, and merge when approved.
- [ ] **Set pinned repositories manually:** GitHub's API cannot modify profile pins. Go to [github.com/frwderich](https://github.com/frwderich) → *Customize your pins* and pin `remajadanielcws` plus any other repos you want featured.
- [ ] **Run workflows once:** After pushing to `main`, trigger *Update Time-of-Day Scene*, *Update GitHub Chronicle Stats*, and *Generate Contribution Snake* from the Actions tab (or wait for their cron schedules). The contribution snake appears once the `output` branch is created.
- [ ] **Profile views counter (optional):** Skipped by default to avoid unstyled third-party trackers. To enable one, set `meta.profile_views.enabled: true` and `meta.profile_views.url` in `profile.config.yml` (e.g., `https://komarev.com/ghpvc/?username=frwderich&label=profile%20views&color=5876a0&style=flat-square` or a custom `hits.sh` badge).
- [ ] **Display name check:** Your GitHub profile `name` is `frwderich`, while the initial commit author on `remajadanielcws` is `Frederick Conrad Sijabat`. Confirm which display name you want shown.

## Placeholders Found (Exact File & Line)

### `profile.config.yml` (37 items)

- [ ] `profile.config.yml:19` — `display_name_note: "TODO(me): confirm display name (GitHub profile shows 'frwderich'; commit author shows 'Frederick Conrad Sijabat')"`
- [ ] `profile.config.yml:21` — `pronouns: "TODO(me): add pronouns (e.g. he/him)"`
- [ ] `profile.config.yml:36` — `text: "TODO(me): LinkedIn"`
- [ ] `profile.config.yml:41` — `text: "TODO(me): Email"`
- [ ] `profile.config.yml:64` — `- "TODO(me): write a 1–2 sentence personal story about what you are building and why."`
- [ ] `profile.config.yml:65` — `status: "Founder of Syntax Genesis · Network Engineer · TODO(me): add current semester/institution if studying"`
- [ ] `profile.config.yml:70` — `also_into: "TODO(me): add side interests (e.g. fullstack, security, homelab)"`
- [ ] `profile.config.yml:71` — `learning_by: "TODO(me): add how you learn best"`
- [ ] `profile.config.yml:72` — `open_to: "Let's connect! (TODO(me): specify internships / freelance / collabs / full-time)"`
- [ ] `profile.config.yml:73` — `contact: "TODO(me): add preferred email or DM channel"`
- [ ] `profile.config.yml:84` — `note: "TODO(me): confirm real milestone count for Remda"`
- [ ] `profile.config.yml:88` — `status: "TODO(me): status"`
- [ ] `profile.config.yml:91` — `summary: "TODO(me): add short summary and milestone progress for Syntax Genesis"`
- [ ] `profile.config.yml:95` — `title: "TODO(me): Active Network / AI / Web3 Quest"`
- [ ] `profile.config.yml:96` — `status: "TODO(me): status"`
- [ ] `profile.config.yml:99` — `summary: "TODO(me): describe another in-progress project or learning goal"`
- [ ] `profile.config.yml:120` — `title: "TODO(me): Featured Project 2"`
- [ ] `profile.config.yml:121` — `category: "TODO(me)"`
- [ ] `profile.config.yml:123` — `- "TODO(me)"`
- [ ] `profile.config.yml:124` — `description: "TODO(me): add a second featured project (e.g. from Syntax Genesis, networking, AI, or Web3)."`
- [ ] `profile.config.yml:131` — `- project: "TODO(me): Additional Project"`
- [ ] `profile.config.yml:133` — `summary: "TODO(me): add additional repos, labs, or private-project case studies."`
- [ ] `profile.config.yml:145` — `- "TODO(me): add vendors/tools (e.g. MikroTik, Cisco, Linux, Wireshark, Firewall)"`
- [ ] `profile.config.yml:152` — `- "TODO(me): add other languages (e.g. Python, Solidity, Bash)"`
- [ ] `profile.config.yml:165` — `- "TODO(me): add other backend/chain tools"`
- [ ] `profile.config.yml:173` — `- "TODO(me): add Docker, CI/CD, AI/Web3 tooling"`
- [ ] `profile.config.yml:174` — `also: "AI · Web3 · Blockchain · TODO(me): add extra tools, frameworks, or protocols"`
- [ ] `profile.config.yml:177` — `- institution: "TODO(me): Current University / Institution"`
- [ ] `profile.config.yml:178` — `program: "TODO(me): Degree / Major"`
- [ ] `profile.config.yml:179` — `years: "TODO(me): YYYY — present"`
- [ ] `profile.config.yml:180` — `focus: "TODO(me): key coursework or specialization"`
- [ ] `profile.config.yml:181` — `- institution: "TODO(me): Previous School / Vocational High School"`
- [ ] `profile.config.yml:182` — `program: "TODO(me): Program / Track"`
- [ ] `profile.config.yml:183` — `years: "TODO(me): YYYY — YYYY"`
- [ ] `profile.config.yml:184` — `focus: "TODO(me): foundational focus"`
- [ ] `profile.config.yml:224` — `hobbies: "TODO(me): share what you do outside the terminal (music, games, coffee, reading, sports, etc.)"`
- [ ] `profile.config.yml:225` — `quote: "TODO(me): add a favorite quote"`

### `README.md` (37 items)

- [ ] `README.md:13` — `Pronouns: 'TODO(me): add pronouns (e.g. he/him)' · Location: **Jakarta, Indonesia** · Followers: **2** · Following: **3**`
- [ ] `README.md:17` — `<a href="https://linktr.ee/frwderich"><img src="assets/ui/social-portfolio.svg" height="28" alt="Portfolio: linktr.ee/frwderich" /></a> <...`
- [ ] `README.md:19` — `<sub>[Portfolio](https://linktr.ee/frwderich) · LinkedIn: 'TODO(me): LinkedIn' · Email: 'TODO(me): Email' · [Instagram](https://instagram...`
- [ ] `README.md:21` — `<sub>Profile views: 'TODO(me): enable counter in profile.config.yml (see TODO.md)'</sub>`
- [ ] `README.md:48` — `TODO(me): write a 1–2 sentence personal story about what you are building and why.`
- [ ] `README.md:50` — `**Status:** Founder of Syntax Genesis · Network Engineer · TODO(me): add current semester/institution if studying`
- [ ] `README.md:56` — `also_into: "TODO(me): add side interests (e.g. fullstack, security, homelab)"`
- [ ] `README.md:57` — `learning_by: "TODO(me): add how you learn best"`
- [ ] `README.md:58` — `open_to: "Let's connect! (TODO(me): specify internships / freelance / collabs / full-time)"`
- [ ] `README.md:59` — `contact: "TODO(me): add preferred email or DM channel"`
- [ ] `README.md:62` — `<sub>TODO(me): confirm display name (GitHub profile shows 'frwderich'; commit author shows 'Frederick Conrad Sijabat')</sub>`
- [ ] `README.md:71` — `Christian youth community web app (Next.js 16, Drizzle ORM, PostgreSQL): auth & login phase active. <sub>(TODO(me): confirm real mileston...`
- [ ] `README.md:73` — `<img src="assets/ui/icon-scroll.svg" width="18" height="18" alt="" align="absmiddle" /> **Syntax Genesis** — *TODO(me): status* · **1 of ...`
- [ ] `README.md:75` — `TODO(me): add short summary and milestone progress for Syntax Genesis`
- [ ] `README.md:77` — `<img src="assets/ui/icon-sword.svg" width="18" height="18" alt="" align="absmiddle" /> **TODO(me): Active Network / AI / Web3 Quest** — *...`
- [ ] `README.md:78` — `<img src="assets/ui/hp-quest-3.svg" width="210" alt="TODO(me): Active Network / AI / Web3 Quest: 0 of 4 milestones completed" />`
- [ ] `README.md:79` — `TODO(me): describe another in-progress project or learning goal`
- [ ] `README.md:95` — `<h4><img src="assets/ui/icon-scroll.svg" width="18" height="18" alt="" align="absmiddle" /> TODO(me): Featured Project 2</h4>`
- [ ] `README.md:96` — `<sub><code>TODO(me)</code> · TODO(me)</sub>`
- [ ] `README.md:97` — `<p>TODO(me): add a second featured project (e.g. from Syntax Genesis, networking, AI, or Web3).</p>`
- [ ] `README.md:98` — `<p><code>TODO(me): add Repo / Case study / Live links</code></p>`
- [ ] `README.md:108` — `| TODO(me): Additional Project | Networking / AI / Web3 | TODO(me): add additional repos, labs, or private-project case studies. |`
- [ ] `README.md:120` — `<b><img src="assets/ui/icon-shield.svg" width="18" height="18" alt="" align="absmiddle" /> Shield · Networking & Security</b><br /><code>...`
- [ ] `README.md:123` — `<b><img src="assets/ui/icon-sword.svg" width="18" height="18" alt="" align="absmiddle" /> Blade · Languages</b><br /><code>TypeScript</co...`
- [ ] `README.md:131` — `<b><img src="assets/ui/icon-vault.svg" width="18" height="18" alt="" align="absmiddle" /> Vault · Backend & Data</b><br /><code>PostgreSQ...`
- [ ] `README.md:136` — `<b><img src="assets/ui/icon-satchel.svg" width="18" height="18" alt="" align="absmiddle" /> Satchel · Tools</b><br /><code>Git</code> <co...`
- [ ] `README.md:142` — `**Also:** AI · Web3 · Blockchain · TODO(me): add extra tools, frameworks, or protocols`
- [ ] `README.md:151` — `| TODO(me): YYYY — present | **TODO(me): Current University / Institution** | TODO(me): Degree / Major | TODO(me): key coursework or spec...`
- [ ] `README.md:152` — `| TODO(me): YYYY — YYYY | **TODO(me): Previous School / Vocational High School** | TODO(me): Program / Track | TODO(me): foundational foc...`
- [ ] `README.md:167` — `| **Pull Shark** | Merged pull requests | 'TODO(me): not publicly visible yet' |`
- [ ] `README.md:168` — `| **YOLO** | Merged a PR without review | 'TODO(me): not publicly visible yet' |`
- [ ] `README.md:169` — `| **Quickdraw** | Closed an issue/PR within 5 min | 'TODO(me): not publicly visible yet' |`
- [ ] `README.md:170` — `| **Pair Extraordinaire** | Co-authored a merged PR | 'TODO(me): not publicly visible yet' |`
- [ ] `README.md:171` — `| **Starstruck** | Created a repo with 16+ stars | 'TODO(me): not publicly visible yet' |`
- [ ] `README.md:172` — `| **Galaxy Brain** | Accepted answer in Discussions | 'TODO(me): not publicly visible yet' |`
- [ ] `README.md:229` — `<img src="assets/ui/icon-cat.svg" width="20" height="20" alt="Orange tabby cat icon" align="absmiddle" /> TODO(me): share what you do out...`
- [ ] `README.md:231` — `> "TODO(me): add a favorite quote"`

<sub>Total placeholder occurrences tracked: **74**</sub>
