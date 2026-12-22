// The browser-quiet check, source half.
//
// Claim: `tools/zj-quiet-browser.cjs` declares the flags that suppress chromium's crash dialog, and
// appends them once to each Chromium launch. WebKit and Firefox keep their original launch arguments.
// The device gate requests software WebGL from headless Firefox on Linux alone.
//
// Why it exists: chromium reports an internal breakpoint (0x80000003) by putting up a modal
// `chrome-headless-shell.exe - Application Error` window. The window is raised by the browser, so it
// outlives the Node process that started it, blocks the desktop, and reads as the gate misbehaving. The
// owner reported it on 2026-09-12 while a gate run was in flight (docs/learning/defect-register.md).
//
// Why this file does NOT launch a browser, and where that check went instead. The first version of this
// test called `chromium.launch()` and read the running command line back. That is better evidence, and it
// was wrong to put here: `npm test` runs this directory as its FIRST step, on the grounds that it is the
// cheapest gate and needs nothing but Node, and a test that launches a browser makes the cheapest gate
// depend on a downloaded chromium and on a session that can open a named pipe. Measured 2026-09-12 in a
// session that could not: every such launch dies with `browserType.launch: spawn EPERM`, which reads as a
// repository defect. So the launch assertion lives in `tools/zj-quiet-browser-probe.js`, which is run
// deliberately and needs a browser, and this file checks what can be checked without one.
//
// What that costs, stated rather than glossed: this half cannot see a patch that silently fails to apply.
// It proves the intent, the flag list, and the merge function. The probe proves the effect.
//
// Bound: text and behaviour of one module's argument handling. Nothing here says a dialog never appears —
// that is environment, and a headless browser cannot observe its own process's windows.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const WRAPPER = fileURLToPath(new URL('../tools/zj-quiet-browser.cjs', import.meta.url));
const require = createRequire(import.meta.url);

// Written out as literals on purpose. Reading them from the module's own QUIET_ARGS would make this test
// agree with whatever the wrapper happens to say, so deleting a flag from the wrapper would pass it.
// Proved red by deleting `--noerrdialogs` (docs/learning/gate-proofs.md).
const EXPECTED_FLAGS = ['--noerrdialogs', '--disable-crash-reporter', '--disable-features=Crashpad'];

test('the quiet-browser wrapper declares every flag the dialog needs suppressed', () => {
  const { QUIET_ARGS } = require(WRAPPER);
  assert.deepEqual(QUIET_ARGS.slice().sort(), EXPECTED_FLAGS.slice().sort(),
    'the wrapper\'s flags and this test\'s expectation disagree; change both deliberately and update the defect register entry');
});

test('the quiet flags are appended to a launch that already has some, never replacing them', () => {
  const { quietArgs } = require(WRAPPER);
  const gateArgs = ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
  const merged = quietArgs(gateArgs);
  for (const flag of gateArgs) {
    assert.ok(merged.includes(flag), `${flag} was dropped; a gate's own flags must survive the patch, or every 3D figure goes red for a reason that reads like a rendering bug`);
  }
  for (const flag of EXPECTED_FLAGS) assert.ok(merged.includes(flag), `${flag} is missing from the patched args`);
  assert.deepEqual(quietArgs(), EXPECTED_FLAGS, 'a launch with no args of its own must still get the quiet flags');
});

test('the preload appends quiet flags once to every Chromium launch', () => {
  const { patch } = require(WRAPPER);
  const chromium = { launch: (options) => options };
  // A gate can preload the wrapper and also call patch() explicitly.
  patch({ chromium });
  patch({ chromium });
  const args = ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
  assert.deepEqual(chromium.launch({ args, headless: true }), {
    args: [...args, ...EXPECTED_FLAGS], headless: true,
  });
  assert.deepEqual(chromium.launch(), { args: EXPECTED_FLAGS });
  assert.ok(!readFileSync(WRAPPER, 'utf8').includes('TODO'), 'the wrapper still carries a TODO');
});

for (const engine of ['webkit', 'firefox']) {
  test(`the preload leaves ${engine} launch arguments unchanged`, () => {
    const { patch } = require(WRAPPER);
    const browser = { launch: (options) => options };
    patch({ chromium: { launch: () => {} }, [engine]: browser });
    // Linux WebKit rejects Chromium switches, and Firefox has its own WebGL configuration.
    assert.equal(browser.launch(), undefined, `${engine} received unexpected launch options`);
    const options = { headless: true, args: ['--example'] };
    assert.deepEqual(browser.launch(options), options);
  });
}

test('the device gate gives Linux Firefox its own headless software WebGL settings', async () => {
  const { launchDeviceFirefox } = await import('../tools/lib/browser.js');
  const firefox = { launch: (...args) => args };
  const env = Object.freeze({ PATH: '/bin', GALLIUM_DRIVER: 'other' });
  assert.deepEqual(launchDeviceFirefox(firefox, 'linux', env), [{
    headless: true,
    firefoxUserPrefs: { 'webgl.force-enabled': true },
    env: {
      PATH: '/bin', LIBGL_ALWAYS_SOFTWARE: 'true', GALLIUM_DRIVER: 'llvmpipe',
      MOZ_WEBGL_FORCE_EGL: '1', EGL_PLATFORM: 'surfaceless',
    },
  }]);
  for (const platform of ['darwin', 'win32']) {
    assert.deepEqual(launchDeviceFirefox(firefox, platform, env), []);
  }
});
