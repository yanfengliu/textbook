# Local rules (textbook)

Repo-specific rules read alongside the fleet constitution in [AGENTS.md](../../AGENTS.md); they may strengthen canon, never weaken it. Incidents and measurements live in [local-rules-evidence.md](local-rules-evidence.md).

## Typography and visual design are the product

- **Supreme visual quality outranks throughput** (owner, 2026-09-10): a written, correct, gated, ordinary-looking chapter is not done; inspect full-size in both themes, remove unreasoned defaults, take sizes/spacing/colour from the modular scale, baseline grid, tokens and single measure (justifying any one-off in the commit), hold 3x typographic detail, and ship no known visual defect ([evidence](local-rules-evidence.md#typography)).

## The usage allowance is the budget: the owner's direction of 2026-09-23

Owner scope decisions from [7_project-audit](../work/7_project-audit/plan.md) and 2026-09-24; audit numbers live in [local-rules-evidence.md](local-rules-evidence.md#what-the-ten-points-rest-on--evidence-not-rules) (points 2, 6, 7 and 9 moved to fleet canon and `AGENTS.md`).

- **Point 1 — Budget:** keep chapters near ~40M price-weighted tokens spent on what readers see first; extra usage is the owner's lever.
- **Point 3 — Figures:** at most ~4 bespoke interactive figures per chapter, each justified by what handling it teaches that prose cannot; authored static SVG is allowed elsewhere, raster images remain forbidden.
- **Point 4 — Accuracy:** no chapter ships without an independent review of prose, figures vs captions and item bank against OpenStax Biology 2e, recorded in the round's work folder.
- **Point 5 — Study loop first:** when study work resumes, Today export comes first; thereafter study rounds choose revision work, not open-ended polish.
- **Point 8 — Chinese edition parked:** the biology book's Chinese edition stays parked.
- **Point 10 — Publish what is written, start nothing new:** chapters 7 and 8 ship at chapter 6's reduced scope (4 figures each, questions not figure tasks, point 4 review, no new gates; owner-reported defects still get R17 checks); no chapter after 8 or other new work starts until the owner asks.

## Gates, measurements and environment

- **Subject-missing checks and discovery:** key checks on what requires them (never the inspected list), enforce census floors (`found < floor` in `HOOK_CENSUS`) re-measured in the same commit, derive page/chapter/figure lists from the tree with an independent second walk (`test/pages.test.js`), wire every gate into `npm test`, and record red proofs in `docs/learning/gate-proofs.md` ([evidence](local-rules-evidence.md#subject-missing-checks)).
- **Windows, Node and Playwright mechanics:** on sandbox `spawn EPERM`, run unit tests via `node --test --experimental-test-isolation=none <files>`; preload `NODE_OPTIONS=--require=./tools/zj-quiet-browser.cjs` before browser gates against Chromium crash dialogs; never touch UTF-8 prose with PowerShell `Get-Content`/`Set-Content` (cp936 corrupts Chinese — use editor tools or `[System.IO.File]::ReadAllText(..., [Text.Encoding]::UTF8)`); run heavy browser gates (`npm run devices`) in the background ([evidence](local-rules-evidence.md#gate-environment)).
- **CRLF/EOL checks:** under `core.autocrlf=true`, Git Bash `grep`/`cat`/`sed` translate CRLF; check endings via `git ls-files --eol <file>`, verify content edits via `git diff`, and preserve newlines in rewrite scripts ([evidence](local-rules-evidence.md#line-endings)).
- **Measurement isolation and `SHOT_LABEL`:** bracket runs with SHA-256 hashes of input CSS (`zj.css`, `tokens.css`, `components.css`), discard moved hashes, prefer live-DOM A/B arms, isolate `npm run shot` with `SHOT_LABEL=<name>` (`out/shots-<name>/`) and copy verdict frames immediately, and print gate scope against a recorded baseline ([evidence](local-rules-evidence.md#measurement-isolation)).
- **Stated measures name instrument, population and width:** every recorded number cites its probe/file, included/excluded population and viewport width; count raw lines via `[System.IO.File]::ReadAllLines($path).Count`, not `Measure-Object -Line` (non-blank only) unless stated ([evidence](local-rules-evidence.md#stated-measures)).
- **No raw control characters or UTF-16 logs:** write C0 bytes in tracked text files as `\u` escapes (`test/control-chars.test.js` enforces this over nine extensions) and write logs as UTF-8 so tools never reject them as binary ([evidence](local-rules-evidence.md#control-chars)).
- **Poll the artefact, never the wall clock:** replace `waitForTimeout` with `describe()` and DOM-target polls (`until`, `atValue` in `tools/drive.js`), wait moved-then-stopped on unrounded values plus a changed `document.timeline.currentTime`, read moving figures' state and clock together (or pin time), and recalibrate post-poll thresholds ([evidence](local-rules-evidence.md#poll-the-artefact)).
- **Exemption lists print live measurements:** every entry in a gate's exception list (`KNOWN` in `pinned`, `ALLOWED`/`DEFERRED` in `legible`) prints values measured on the current run, never static prose ([evidence](local-rules-evidence.md#exemption-lists)).
- **Bound Playwright existence locators:** give any Playwright call that may match nothing a short explicit timeout (never 180 s `ACTION_TIMEOUT_MS`) and prefer captured element handles over index lookups ([evidence](local-rules-evidence.md#playwright-locators)).
- **Demonstrate gate bounds in `gate-proofs.md`:** pair each red proof with a real defect the gate stays green on (its blind spot) and mutate false-alarm fixtures to prove they are load-bearing ([evidence](local-rules-evidence.md#gate-bounds)).
- **Use shared `.fig-*` class contracts:** figures use `components.css` classes (`.fig-toolbar`, `.fig-btn`, `.tb-figure__stage`, bench panes) with custom styles scoped under their root class; fix the figure, never add per-figure gate exceptions ([evidence](local-rules-evidence.md#shared-fig-classes)).
