# Evidence behind the local rules (textbook)

Incidents, measurements and historical rationale behind the rules in [local-rules.md](local-rules.md). Read only the section a rule links to.

## Typography

Owner directive, 2026-09-10, in their words: *"The textbooks should have the best typography and visual design. If anything is less than supreme quality then don't even bother."*

A page is finished when a typographer would not change anything, not when it passes the gates: `npm run shot` proves a page loaded, `npm run devices` proves nothing is off screen, and a page can pass every one of them and still be dead on the page. Every gate here says so in its own header. A thumbnail, a contact sheet or a scaled-down full-page capture answers "is it there", never "is it right". A browser default, a first guess at a size, or a border added because a box needed separating is a decision not yet made. "Known limitation" is for what cannot be done, not for what was not done. The gates protect against regression and cannot produce quality; quality comes from looking at full size and being honest about what is there.

## What the ten points rest on — evidence, not rules

"Synthesis N" is part N of the audit plan's Outcome, and an F number is a finding row in its [review files](../work/7_project-audit/reviews/).

- **Accepted.** "All reasonable" accepted the audit's recommendations (synthesis 5). Extra usage, one of the decisions left pending, was not decided: it stays the owner's own lever. Point 10 as first given overrode synthesis 5's one-week test, which wanted chapters 6–7 on main. Its 2026-09-24 amendment publishes chapter 7 too.
- **1.** Usage-limit lockouts took about 71–75% of the time since 2026-09-08 (synthesis 1; F17). A chapter cost about 70M weighted tokens at the margin (F49), and the 40M target is F48's. The weights are API price ratios: fresh input 1, cache write 1.25 (5-minute) or 2 (1-hour), cache read 0.1, output 5. The counting script was in the audit's scratchpad and was not kept. [reviews/1_integration.md](../work/7_project-audit/reviews/1_integration.md) gives the method: each API call's token counts by kind, from the session transcripts, times those weights. Nothing counts tokens per chapter yet (F50).
- **2.** Re-reading context was 66.1% of weighted tokens, and no subagent ever compacted (F11). 51.5% of cache rewrites followed a gap over 5 minutes (F15). An Explore agent starts at 31.7k tokens, a general one at 59.2k (1_integration.md, change (3)). A compaction is still not a task boundary, as the constitution says; a round is.
- **3.** Figure work was 37.9% of weighted tokens (F13). The cap takes figures from about 41M a chapter to about 25M ([reviews/5_integration.md](../work/7_project-audit/reviews/5_integration.md), alternative (b)) and gives up about half the bespoke figures and figure tasks (F51). It replaces the recipe's "six to nine figures" and "no static diagram" rules. The first chapter to use a static illustration decides how it is authored and checked. [Typography and visual design are the product](local-rules.md#typography-and-visual-design-are-the-product) still holds.
- **4.** Every independent read so far found must-fix errors, and chapters 4–5, 52% of the published prose, went live with their review owed (F28, F7). Chapter 6 gets its review before it lands (the book's coordinator, 2026-09-23). The reviews owed for chapters 4 and 5 stay open, waiting on the owner.
- **5.** The study system has never been used (F4). All 233 review-bank multiple-choice items were written with the right answer first, and Today showed them in that order (F5). Since `407827c`, Today and the chapter checks draw the order (`src/components/choice-order.js`). No page has an export (F29), so a record kept on a phone cannot reach `npm run progress:import`. The export waits on the owner, like all other new work (point 10).
- **6.** Synthesis 5's target is a quick core gate on each commit, the full chain when a chapter lands, and a CI that fits its time limit and blocks the Pages deploy. CI had failed 43 runs in a row by the audit, and `pages.yml` deploys regardless (F24, F26). CI cannot finish in its 30 minutes even when green (F25), and the local chain took 36.3 min (F22).
- **7.** During the audit's gate run the machine was 72–100% busy overall: other sessions' processes, Defender and another session's chromium used 53–90% of it, and the gate's own tree 0.9–3.2% (F23). The workers inside one session are still sized by the constitution.
- **8.** None of the edition's 7 stages has started (F3). Its design stays in [i18n.md](../design/i18n.md).
- **9.** `AGENTS.md` loaded into 119 of 124 agents and was 5.0% of weighted tokens (F16). With its Gates body moved to gates.md and this direction added, it went from 58,591 to 36,493 bytes.
- **10.** The owner told the book's coordinator: *"Reduce scope and stop at your current chapter's completion"*. What they chose for chapter 6, and where chapters 7 and 8 stand, is recorded at the top of [2_rest-of-the-book/plan.md](../work/2_rest-of-the-book/plan.md). It supersedes the standing goal of writing the whole book. Point 4's review was added to chapter 6 afterwards. On 2026-09-24, after chapter 6 had landed, the owner told the coordinator: *"If chapters are written then of course publish them."* Chapters 7 and 8 were the written ones, waiting on branches. Nothing after chapter 8 had been started. The coordinator set the two chapters' scope to chapter 6's, as the point says. The coordinator read the answer as covering written chapters only, so the stop still holds for anything new. The exception for a defect the owner reports answers finding 10 of [the review of this direction](../work/2_rest-of-the-book/reviews/2026-09-24-direction-review.md): R17 wants a check for each class of defect the owner reports, and a local rule may not weaken the canon (R13).

## The work-doc migration, which is a round of its own — evidence, not a rule

The allocator refuses today, and the refusal has nothing to do with trees: the tree predates the schema. That was first recorded here as one file's misnamed review, `docs/work/0_foundation-chapter-1/reviews/handoffs.md`; that diagnosis was wrong, and renaming that one file changes the complaint without changing the verdict. What was measured on 2026-09-20: the name pattern and the section template are enforced together, so every review file must carry six nonempty sections — `Target`, `Reviewers and coverage`, `Reports`, `Findings and disposition`, `Verification`, `Round outcome` — and **0 of the 9 review files under `docs/work/` has any of the first two**. Round 2's six reviews are non-conforming in name as well (`<YYYY-MM-DD>-<subject>.md`, where the schema wants `<round>_<kind>.md`), and round 4's `contracts.md` and `restructure.md` sit at the unit root in a shape the schema has no slot for — a frozen interface document and a design record, neither of which is a review. So the migration is roughly ten files over four allocations, each needing a per-file decision, and it is a round of its own with its own owner; a rename while the bytes still fail the template is the same non-fix at nine times the churn. Do not read the scope off the checker's message: it is fail-fast, so it names one file at a time, and the list above came from reading `work-docs-format.mjs` and inspecting every file against it, not from a run that reported all of them.

Two gaps in the tool, both measured. The sanctioned exemption for a historical file is a `legacyFiles` entry in this allocation's `registry.json` — exact bytes, so the record is preserved rather than restyled — but only `importWorkUnit` in `../fleet/scripts/lib/work-docs-store.mjs` can write it, and `work-docs.mjs` exposes only `create`, `check` and `recover`; the only route left is hand-editing the registry, which is the thing this paragraph forbids, so that is a door missing from the schema rather than a window to climb through. And no subcommand has a `--dry-run`.

One thing left open rather than concluded: `.git/work-docs-state.json` in the primary checkout records a single allocation where `registry.json` records five. It is a prefix of the registry, so the witness check passes and nothing is blocked today, but which of the two is right was not determined, and it is worth understanding before the first real allocation through the tool.

## Subject-missing checks

Found on 2026-09-11, four times in one integration, each green and checking nothing:

- `tools/check-content.js` required three review items per objective inside `if (items.length) { … }`. A chapter with 35 objectives and no item bank at all skipped the loop and passed.
- The page list the gates visit was maintained by hand in `tools/lib/browser.js` and again in `tools/subpath.js`; chapters 2 and 3 existed on disk and no page gate had ever loaded them.
- `npm run devices` — written for four defects the owner found on a real phone — was runnable but omitted from `npm test`, so it ran only when remembered.
- `src/components/figure.js` spread a figure's own `describe()` after the frame's four identity fields, so a figure reporting `state` replaced the frame's while every recipe step still passed.

Additionally, `tools/shot.js`'s `HOOK_CENSUS` carried per-page colour-mark counts while the check asked only that one existed, so a chapter losing three of four marked years passed. It now fails `found < floor` and prints the compared count (`census date 6/4, …`); chapter 2's `[data-date]` floor still said 4 while the shipped page carried 6 (`out/censusproof/arm0-baseline.log`), showing why floors must be re-measured in the same commit as the page. `test/pages.test.js` walks the tree independently of `discoverBooks()`, requires agreement, and asserts its own walk found something.

## Gate environment

Found 2026-09-12 while adding the second book (measurements also in [../learning/defect-register.md](../learning/defect-register.md)):

- `node --test "test/*.test.js"` spawns one child process per file; under a sandbox process policy that refuses child spawns, every file fails with `Error: spawn EPERM`, making the whole suite look red. `node --test --experimental-test-isolation=none <files>` runs in one process and passes.
- A Chromium crash (`chrome-headless-shell.exe - Application Error / The exception Breakpoint (0x80000003)`) puts a modal dialog on the desktop that outlives the gate. Preloading `NODE_OPTIONS=--require=./tools/zj-quiet-browser.cjs` appends `--noerrdialogs --disable-crash-reporter --disable-features=Crashpad` to every launch (`test/browser-quiet.test.js` verifies the running browser's command line).
- PowerShell `Get-Content` decodes with the console code page (cp936 here), turning Chinese prose into mojibake and causing `Select-String` to report "no match". `(Get-Content …) -replace … | Set-Content` writes irreversible U+FFFD replacement characters; one worker lost a chapter page this way and had to rewrite it from draft. The corpus test protects 原文 character for character, but not files no test reads.
- Playwright cannot launch while another session holds the same browsers, and `npm run devices` over the second book exceeded the 600 s foreground timeout, so heavy gates run as background jobs.

## Line endings

`core.autocrlf=true` keeps LF in the index and CRLF in working copies unless a tool writes LF. Git Bash's `grep`, `cat` and `sed` translate CRLF on read, so `grep -q $'\r' file` reports "no CR" on a CRLF file; `git ls-files --eol <file>` reports actual endings and `git diff` checks real content changes. A script joining lines with `\n` over a CRLF file leaves mixed line endings (`io.open(..., newline='')` in Python preserves original endings; editor tools preserve them too), creating diff noise that breaks "changed only the intended line" checks.

## Measurement isolation

- `out/remeasure/probe-prose-han.mjs` brackets all fifteen loads with SHA-256 hashes of `zj.css`, `tokens.css` and `components.css`, keeping only loads where `same: true`.
- `npm run shot` deletes `out/shots/` before writing the first frame; on 2026-09-16 a second run wiped 24 acceptance frames from a green run before inspection, leaving only the log. `SHOT_LABEL=<name>` writes to `out/shots-<name>/`, matching `tools/inspect.js --label`.
- Another session's half-written chapter leaves shared gates red repository-wide (`unit`, `check` and `subpath` were red on `e400821` for that reason, and three of thirty-six registered figure kinds — `bulk-transport`, `osmometer`, `permeability` — had no module on disk). `tools/devices.js` prints on every line whether the paired book's width floor applied and which of three reasons stopped it when it did not.

## Stated measures

Found 2026-09-19: one paragraph carried three different line lengths in one evening, each believed downstream — 43.1 characters a line (derived from column width and assumed advance), 52–56 (every non-space glyph from `out/widthgate/probe-prose.mjs`, holding 45 Han), and the measured 36 Han on chapter 1 / 35 on chapters 2–3 from `out/remeasure/probe-prose-han.mjs` (`out/remeasure/README.md`, every full line of every prose paragraph with last lines dropped, per-paragraph median, across five agreeing widths: 32/31/31 at 43.6 rem, 36/35/35 at 50 rem, 46/45/44 uncapped).

Found 2026-09-20: `test/control-chars.test.js` had 412 raw lines (33 blank), while `Get-Content <file> | Measure-Object -Line` reported 379 because `-Line` counts non-blank lines without announcing that population, nearly causing a true count in `local-rules.md` to be overwritten with a wrong one.

## Control chars

Found 2026-09-19: `tools/shot.js` contained literal U+0000 and U+001F bytes (a NUL map-key separator and an invisible-character class), causing the edit tool to reject the whole file as binary and blocking a bug fix until rewritten as `\u0000` and `\u001f` (`e400821`). `test/control-chars.test.js` now checks all nine source extensions and diagnoses UTF-16 logs that read as binary.

## Poll the artefact

Every figure advances its own budgeted clock per frame: on 2026-09-16 with another gate running, `bilayer` advanced 5 s of figure time in 13 s of wall time, and an untouched `water3d` step went red from a 400 ms `waitForTimeout` on an unpinned clock. Sleeping recipes also drove `npm run drive` to 230 s (40 s for `foldlab` alone).

Five companion traps found while removing sleeps (2026-09-17):

- **Hidden second job of a sleep:** `levels`'s `arrow-right-on-range` failed when its sleep became a poll on `describe()` because `describe()` updated before `<input type=range>` did; polling `atValue` beside `until` in `tools/drive.js` fixes it.
- **Stable before moved:** replacing the drawer's 650 ms sleeps in `tools/devices.js` with a stability poll produced six `tapping outside the drawer did not close it (x 0)` failures when two reads agreed before motion started. Requiring moved-then-stopped against the pre-press reading fixes it.
- **Rounded readings disarm moved:** `Math.round` on the drawer's ease (last ~2 px over ~90 ms of 400 ms) left 22 of 400 polls (5.5%) one pixel short of rest, which armed the next wait with a bad `from` and failed 20 of 200 replayed polls (`following a link left the drawer open over the text (x 0)`). Comparing exact unrounded readings plus requiring `document.timeline.currentTime` to advance between equal frames eliminates it.
- **Reproducing low-rate flakes:** twenty consecutive gate runs passed; raising the sample rate to 100 repetitions on one page (400 polls vs 2) and replaying recorded green readings with only `from` varied proved causation.
- **Moving figures and overshot thresholds:** `cilium`'s readout moves against its own clock so both must be read together or pinned; replacing `waitForTimeout(6000)` (which overshot to ratio ~1.3) with a poll exiting at 1.202 made a subsequent 0.15 drop unreachable above a 1.114 floor.

## Exemption lists

`npm run pinned` shipped with a `KNOWN` exemption claiming `pump`'s Ouabain control stepped the pump cycle on its own. Measured on fresh mounts with and without the guard, only Run ever moved it; the gate's first version pressed controls sequentially on one page, attributing Run's ongoing motion to Ouabain while also reporting green over the exact defect it was meant to catch.

## Playwright locators

Measured 2026-09-17: `tools/legible.js` counted `polymer`'s visible buttons once (9 at open) and addressed them by index. `polymer` hides one button (`btnForm.style.display = 'none'` when non-sugar), leaving 8 buttons; the stale index matched nothing and `isEnabled()` waited the full 180 s `ACTION_TIMEOUT_MS` before `.catch()` swallowed it. A/B on the same tree: element handles with a 1 s bound took 5.2 s vs 185.0 s for the index loop, both reporting the same nine states.

## Gate bounds

`test/use-before-declared.test.js` landed on 2026-09-17 finding zero live bugs across 56 modules (the three motivating bugs were already fixed). Beside its mutation red proofs, it reintroduced the real shipped closure case verbatim (`const tw = tween({ … done: () => tweens.delete(tw) })`, `symbiont.js`, 2026-09-16) and recorded that the check stays green on it, demonstrating its scope-exact blind spot rather than merely asserting it; it also mutated its false-alarm fixture to prove that fixture was load-bearing.

## Shared fig classes

Until 2026-09-17 `membrane3d` named its control bar `.m3-bar` instead of `.fig-toolbar`, hiding it from two gates in one week: `npm run sweep3d` hides overlays by class before measuring the bare canvas (so `membrane3d` passed with a blank clear renderer), and `npm run narrow` read `0 px in 0 rows` for its toolbar. Moving `membrane3d` to `.fig-toolbar` with root-scoped styles left labelled frames byte-identical; a sweep of all 44 figures found no other private toolbar class.
