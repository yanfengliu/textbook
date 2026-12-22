// A drawer must reach the requested edge and hold it over distinct frames. These readings
// exercise the device gate's actual poll without a browser, a network or a real-time delay.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readDrawer, settled, settledDrawer } from '../tools/lib/settled.js';

const box = (x) => ({ x, w: 272 });
const page = { waitForTimeout: async () => {} };

for (const [target, start, end] of [['closed', 0, -272], ['open', -272, 0]]) {
  test('a drawer paused mid-transition has not settled ' + target, async () => {
    const readings = [
      [start, 0], [start, 1], [-46, 2], [-46, 3],
      [end, 4, true], [end, 5, true], [end, 6], [end, 6], [end, 7],
    ];
    const read = async () => {
      const [x, frame, moving = false] = readings.shift();
      return { v: box(x), frame, moving };
    };
    assert.deepEqual(await settledDrawer(page, read, box(start), target), box(end));
    assert.equal(readings.length, 0, 'need two completed samples on different frames');
  });
}

test('a stuck drawer fails at the deadline even if its box is still', async (t) => {
  let now = 0;
  t.mock.method(Date, 'now', () => now);
  const read = async () => ({ v: box(-46), frame: ++now });
  const clock = { waitForTimeout: async () => { now += 2000; } };
  assert.equal(await settledDrawer(clock, read, box(0), 'closed'), null);
});

test('other device measurements still return their last value at the deadline', async (t) => {
  let now = 0;
  t.mock.method(Date, 'now', () => now);
  const read = async () => ({ v: box(-46), frame: ++now });
  assert.deepEqual(await settled(page, read, 0, null), box(-46));
});

test('an idle drawer requests a fresh frame without inventing a timestamp', async (t) => {
  let now = 0;
  t.mock.method(Date, 'now', () => now);
  const timeline = { currentTime: 42 };
  const rail = { getBoundingClientRect: () => ({ x: 0, width: 272 }), getAnimations: () => [] };
  let next;
  const view = {
    document: { timeline, querySelector: () => rail },
    requestAnimationFrame: (callback) => { next = callback; },
  };
  const clock = { waitForTimeout: async () => {
    now += 500;
    if (next) {
      const render = next;
      next = undefined;
      render(++timeline.currentTime);
    }
  } };
  const read = async () => readDrawer('.tb-rail', view);
  assert.deepEqual(await settledDrawer(clock, read, box(-272), 'open'), box(0));
  assert.equal(timeline.currentTime, 43);
});
