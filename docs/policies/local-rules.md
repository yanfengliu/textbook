# Local rules (textbook)

Repo-specific rules read alongside the fleet constitution in [AGENTS.md](../../AGENTS.md); they may strengthen canon, never weaken it.

## Typography and visual design are the product

- **Supreme visual quality outranks throughput** (owner, 2026-09-10): a written, correct, gated, ordinary-looking chapter is not done; inspect full-size in both themes, remove unreasoned defaults, take sizes/spacing/colour from the modular scale, baseline grid, tokens and single measure (justifying any one-off in the commit), hold 3x typographic detail, and ship no known visual defect.

## The usage allowance is the budget: the owner's direction of 2026-09-23

Owner scope decisions from [7_project-audit](../work/7_project-audit/plan.md) and 2026-09-24 (points 2, 6, 7 and 9 live in fleet canon and `AGENTS.md`).

- **Point 1 — Budget:** keep chapters near ~40M price-weighted tokens spent on what readers see first; extra usage is the owner's lever.
- **Point 3 — Figures:** at most ~4 bespoke interactive figures per chapter, each justified by what handling it teaches that prose cannot; authored static SVG is allowed elsewhere, raster images remain forbidden.
- **Point 4 — Accuracy:** no chapter ships without an independent review of prose, figures vs captions and item bank against OpenStax Biology 2e, recorded in the round's work folder.
- **Point 5 — Study loop first:** when study work resumes, Today export comes first; thereafter study rounds choose revision work, not open-ended polish.
- **Point 8 — Chinese edition parked:** the biology book's Chinese edition stays parked.
- **Point 10 — Publish what is written, start nothing new:** chapters 7 and 8 ship at chapter 6's reduced scope (4 figures each, questions not figure tasks, point 4 review, no new gates; owner-reported defects still get R17 checks); no chapter after 8 or other new work starts until the owner asks.

## Study rounds

- **Evidence-driven only:** run a study round via `npm run review` when meaningful new evidence exists (typically `>= ~20` new events; stop cleanly on thin evidence) — never on a timer or unattended.
- **Targeted edits within evidence:** diagnose only what distractor histograms and objective flags (`docs/design/adaptive.md`) support; apply the smallest fix (work on prerequisites for `blocked`, add `<tb-aside>` or a worked example for named misconceptions, retire stale items with `retired: true` plus a reason instead of deleting, and give every new distractor a `why` without generating quota filler).
- **Reader-facing record and guardrails:** write a brief note in `docs/study/rounds/<YYYY-MM-DD>.md` (window/event count, changes with evidence, open watches, non-actions), never hide/lock/reorder prose, never tune the scheduler for optics, never claim unsupported mastery, and land with `npm run check && npm test` under a commit subject naming the finding.

## Gates, measurements and environment

- **Subject-missing checks and discovery:** key checks on what requires them (never the inspected list), enforce census floors (`found < floor` in `HOOK_CENSUS`) re-measured in the same commit, derive page/chapter/figure lists from the tree with an independent second walk (`test/pages.test.js`), wire every gate into `npm test`, and record red proofs in `docs/learning/gate-proofs.md`.
- **Windows, Node and Playwright mechanics:** on sandbox `spawn EPERM`, run unit tests via `node --test --experimental-test-isolation=none <files>`; preload `NODE_OPTIONS=--require=./tools/zj-quiet-browser.cjs` before browser gates against Chromium crash dialogs; never touch UTF-8 prose with PowerShell `Get-Content`/`Set-Content` (cp936 corrupts Chinese — use editor tools or `[System.IO.File]::ReadAllText(..., [Text.Encoding]::UTF8)`); run heavy browser gates (`npm run devices`) in the background.
- **CRLF/EOL checks:** under `core.autocrlf=true`, Git Bash `grep`/`cat`/`sed` translate CRLF; check endings via `git ls-files --eol <file>`, verify content edits via `git diff`, and preserve newlines in rewrite scripts.
- **Measurement isolation and `SHOT_LABEL`:** bracket runs with SHA-256 hashes of input CSS (`zj.css`, `tokens.css`, `components.css`), discard moved hashes, prefer live-DOM A/B arms, isolate `npm run shot` with `SHOT_LABEL=<name>` (`out/shots-<name>/`) and copy verdict frames immediately, and print gate scope against a recorded baseline.
- **Stated measures name instrument, population and width:** every recorded number cites its probe/file, included/excluded population and viewport width; count raw lines via `[System.IO.File]::ReadAllLines($path).Count`, not `Measure-Object -Line` (non-blank only) unless stated.
- **No raw control characters or UTF-16 logs:** write C0 bytes in tracked text files as `\u` escapes (`test/control-chars.test.js` enforces this over nine extensions) and write logs as UTF-8 so tools never reject them as binary.
- **Poll the artefact, never the wall clock:** replace `waitForTimeout` with `describe()` and DOM-target polls (`until`, `atValue` in `tools/drive.js`), wait moved-then-stopped on unrounded values plus a changed `document.timeline.currentTime`, read moving figures' state and clock together (or pin time), and recalibrate post-poll thresholds (`test/gate-hygiene.test.js`).
- **Exemption lists print live measurements:** every entry in a gate's exception list (`KNOWN` in `pinned`, `ALLOWED`/`DEFERRED` in `legible`) prints values measured on the current run, never static prose.
- **Bound Playwright existence locators:** give any Playwright call that may match nothing a short explicit timeout (never 180 s `ACTION_TIMEOUT_MS`) and prefer captured element handles over index lookups.
- **Demonstrate gate bounds in `gate-proofs.md`:** pair each red proof with a real defect the gate stays green on (its blind spot) and mutate false-alarm fixtures to prove they are load-bearing.
- **Use shared `.fig-*` class contracts:** figures use `components.css` classes (`.fig-toolbar`, `.fig-btn`, `.tb-figure__stage`, bench panes) with custom styles scoped under their root class; fix the figure, never add per-figure gate exceptions.
