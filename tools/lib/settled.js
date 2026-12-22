// Wait for the page, not for the computer. docs/policies/local-rules.md: "A wait in a gate must poll the
// artefact, never the wall clock." Everything this gate measures is a rendered box, so "the box is there
// and has stopped moving" is exactly the condition a measurement needs, and a fixed sleep is an assertion
// about how fast this machine animates. The drawer carries a 400 ms `transform` transition
// (src/styles/layout.css: `--dur-slow`), so a sleep long enough to be safe had to be longer than that on
// every machine; the poll leaves when the box settles and waits longer when the machine is loaded.
const POLL_MS = 16; // about one frame, and the INTERVAL between samples — never a wait for the artefact
/**
 * Poll `read` until the thing it measures has moved away from `from` and then held still across a frame
 * the browser actually rendered, and return that value.
 *
 * `read` returns `{ v, frame }`: `v` is the measurement, and `frame` is `document.timeline.currentTime`,
 * the clock a CSS transition runs on, read in the SAME evaluate so the pair cannot be torn. A reading
 * whose `v` is `null` is "not there yet" and never settles it, so a box that appears late is waited for
 * rather than reported missing — which is the direction a wait must err in. On the budget, the LAST
 * reading's `v` is returned, including `null`, unless the caller supplied an endpoint check. With
 * an endpoint, both samples must meet it before the deadline or the result is null.
 *
 * Three things have to be true before two equal readings mean "stopped", and each of them has been the
 * defect at some point:
 *
 * 1. **It has to have started.** `from` is the reading taken BEFORE the action, and a reading equal to it
 *    is treated the same way as `null`: not yet. A press hands the work to the browser, and for a frame or
 *    two afterwards the drawer has not started moving, so two consecutive reads agree at the position it
 *    started from. Without this guard: `tapping outside the drawer did not close it (x 0)` on six loads
 *    that had passed for as long as the gate had existed (2026-09-17). Measured on the tree of the same
 *    day, 400 polls of the drawer: **55 of them (13.75%) saw that pair and this guard is what stopped
 *    them leaving on it** — it is load-bearing every seventh poll, not a belt for a rare day.
 * 2. **The reading has to be the box, not a rounded copy of the box.** `Math.round` throws away exactly
 *    the information that says "still moving". The drawer's ease is `cubic-bezier(0.2, 0.7, 0.2, 1)`
 *    (src/styles/tokens.css), which spends its last ~90 ms travelling its last ~2 px, so two readings one
 *    poll apart ROUND to the same integer while the box is still sliding. Measured, same 400 polls:
 *    **22 (5.5%) returned a value one rounded pixel short of the resting position** — `x -1` where the
 *    drawer opens to 0, `x -271` where it closes to -272. That short reading is then handed to the NEXT
 *    wait as its `from`, which disarms guard 1 for the position that actually matters, and the next poll
 *    leaves on the first pair of reads at the un-moved position. Replaying those same recorded readings
 *    with a `from` one rounded pixel short: **20 of 200 polls (10%) leave holding `x 0, w 272`** — an open
 *    drawer, which is the verbatim `following a link left the drawer open over the text (x 0)` that this
 *    gate was failing about one run in five on. So every `read` here hands back the exact box and the
 *    messages round; never the other way round.
 * 3. **A frame has to have happened between them.** `document.timeline.currentTime` only advances when the
 *    browser renders, so two readings carrying the same `frame` were taken inside one rendering update and
 *    are equal whatever the box is doing. Bound, because this one is a hole that was measured rather than
 *    hit: over 100 drawer cycles, **0 of 5,092 pairs taken inside a poll shared a frame** — but **35 of
 *    100** pairs made of a poll's last reading and the read immediately after it did, so the gap is real
 *    and the only reason it was not the defect above is the 16 ms between samples. It costs nothing to
 *    close: the clock rides along in the evaluate that was happening anyway.
 *
 * Guards 1 and 2 are one mechanism, and which of them is load-bearing is worth knowing. Replaying the
 * recorded readings under the FIXED rule but with a `from` one pixel short still leaves **17 to 22 of 200
 * polls holding an open drawer** — so guard 1 is what stops it, and guard 2's whole job is to make sure
 * guard 1 is armed with the position the box actually rests at. Neither is redundant.
 */
export async function settled(page, read, budgetMs, from, atTarget) {
  // `from` is REQUIRED, and that is the whole guard against the mistake this function was born from. A
  // default would let the next caller write the racy version by writing less, and the racy version cannot
  // be told from the correct one by reading the call — it passes, until the day it does not. Pass `null`
  // when there is genuinely nothing to move away from, and say why beside the call.
  if (arguments.length < 4) {
    throw new Error('settled(page, read, budgetMs, from) needs `from`: the reading taken BEFORE the action, so that a box which has not started moving yet cannot be mistaken for one that has finished. Pass null only where nothing is expected to move, and say why beside the call.');
  }
  const start = from === null || from === undefined ? undefined : JSON.stringify(from);
  const unchanged = (v) => start !== undefined && JSON.stringify(v) === start;
  const deadline = Date.now() + budgetMs;
  // A reading with no frame clock cannot answer point 3, and a poll that silently gave up on it would
  // simply run to its budget on every call — a gate 100 s slower per load and no louder. So it says so.
  const check = (r) => {
    if (typeof r?.frame !== 'number') {
      throw new Error(`settled() was handed a reading whose frame is ${JSON.stringify(r?.frame)} rather than a number. Every read passed to it must return { v, frame } with frame = document.timeline.currentTime, read in the same evaluate as v, because two readings taken inside one rendered frame are equal whatever the thing they measure is doing. What would satisfy this: add \`frame: document.timeline.currentTime\` to the object this read returns.`);
    }
    return r;
  };
  let last = check(await read());
  for (;;) {
    if (Date.now() > deadline) return atTarget ? null : last.v;
    await page.waitForTimeout(POLL_MS);
    const now = check(await read());
    if (atTarget && Date.now() > deadline) return null;
    if (now.v !== null && now.v !== undefined && !unchanged(now.v)
      && JSON.stringify(now.v) === JSON.stringify(last.v)
      && now.frame !== last.frame
      && (!atTarget || (atTarget(last) && atTarget(now)))) return now.v;
    last = now;
  }
}

// WebKit can report the same intermediate transform on two distinct frames. Check the
// requested edge too, using the same subpixel bounds as the phone drawer in tools/flow.js.
export function settledDrawer(page, read, from, target) {
  if (target !== 'open' && target !== 'closed') throw new Error('Expected an open or closed drawer.');
  return settled(page, read, 5_000, from, ({ v, moving }) => !moving && v.w > 0
    && (target === 'open' ? Math.abs(v.x) < 0.5 : v.x + v.w <= 0.5));
}

// Run in the page so the box, transition state and timeline belong to the same sample.
export function readDrawer(selector, view = window) {
  const el = view.document.querySelector(selector);
  if (!el) throw new Error(`nothing matches ${selector}, so the drawer's position cannot be read`);
  const r = el.getBoundingClientRect();
  const moving = el.getAnimations().some((a) => a.transitionProperty === 'transform'
    && (a.pending || a.playState === 'running'));
  // Idle Firefox can leave its timeline at the last transition frame indefinitely.
  // Request another rendering opportunity without blocking the poll's deadline.
  view.requestAnimationFrame(() => {});
  return { v: { x: r.x, w: r.width }, frame: view.document.timeline.currentTime, moving };
}
