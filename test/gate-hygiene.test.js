// Gate hygiene: a wait in a gate polls the artefact, never the wall clock.
//
// Reads every `tools/*.js` file and the shared device poll statically (ignoring comments and `POLL_MS`
// poll-loop ticks) and forbids adding any new raw `waitForTimeout(...)` sleep.
// Pre-existing elapsed-time measurement windows, scroll/transition settles, and
// manual visual-inspection scripts are ratcheted at their exact current counts;
// lower the ceiling whenever a sleep is replaced by a poll, and never raise it
// without a documented elapsed-time measurement reason.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const TOOLS_DIR = fileURLToPath(new URL('../tools/', import.meta.url));

/**
 * Ratchet ceilings for pre-existing raw `waitForTimeout(<non-POLL_MS>)` calls
 * in `tools/*.js`. Every file not listed here has an implicit ceiling of 0.
 */
const ALLOWED_RAW_WAIT_FOR_TIMEOUT = Object.freeze({
  'drive.js': 67, // 66 documented elapsed-time/settle sleeps in RECIPES + 1 scroll settle
  'flow.js': 2, // pollDrawer & settle loop ticks (100 ms inside deadline while-loops)
  'inspect.js': 1, // manual inspection script scroll settle
  'legible.js': 1, // post-hover pointer-move settle before contrast capture
  'sitting.js': 2, // reload and keyboard-step UI transition settles
  'subpath.js': 1, // scrollIntoViewIfNeeded settle before figure screenshot
  'zj-figure-look.js': 1, // manual visual-inspection script
  'zj-frames.js': 2, // manual visual-inspection script
  'zj-look.js': 5, // manual visual-inspection script
});

function stripCommentsPreserveLines(source) {
  let out = '';
  let i = 0;
  let quote = null;
  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];
    if (quote) {
      out += ch;
      if (ch === '\\' && i + 1 < source.length) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i += 1;
      continue;
    }
    if (ch === '/' && next === '/') {
      while (i < source.length && source[i] !== '\n') i += 1;
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) {
        if (source[i] === '\n') out += '\n';
        i += 1;
      }
      i += 2;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
    }
    out += ch;
    i += 1;
  }
  return out;
}

function findRawWaitForTimeouts(source) {
  const code = stripCommentsPreserveLines(source);
  const lines = code.split(/\r?\n/);
  const hits = [];
  const callRe = /\bwaitForTimeout\s*\(([^)]*)\)/g;
  lines.forEach((line, idx) => {
    let m;
    while ((m = callRe.exec(line)) !== null) {
      if (m[1].trim() === 'POLL_MS') continue;
      hits.push({ line: idx + 1, call: m[0] });
    }
  });
  return hits;
}

test('gate-hygiene detector catches raw waitForTimeout calls and ignores comments and POLL_MS ticks', () => {
  const sample = [
    '// await page.waitForTimeout(400);',
    '/* await page.waitForTimeout(500); */',
    'await page.waitForTimeout(POLL_MS);',
    'await page.waitForTimeout(250);',
    'await h.page.waitForTimeout(1000);',
  ].join('\n');
  assert.deepEqual(findRawWaitForTimeouts(sample), [
    { line: 4, call: 'waitForTimeout(250)' },
    { line: 5, call: 'waitForTimeout(1000)' },
  ]);
});

test('tools/*.js adds no new raw waitForTimeout() calls past the documented ratchet', () => {
  const files = readdirSync(TOOLS_DIR)
    .filter((name) => name.endsWith('.js'))
    .sort();
  assert.ok(files.length >= 15, `expected at least 15 tools/*.js files, found ${files.length}`);

  // Keep the device poll covered now that it can also be tested in isolation.
  files.push('lib/settled.js');
  const present = new Set(files);
  for (const allowlisted of Object.keys(ALLOWED_RAW_WAIT_FOR_TIMEOUT)) {
    assert.ok(
      present.has(allowlisted),
      `ALLOWED_RAW_WAIT_FOR_TIMEOUT lists missing file tools/${allowlisted}; remove stale allowlist entry.`,
    );
  }

  const violations = [];
  for (const file of files) {
    const source = readFileSync(join(TOOLS_DIR, file), 'utf8');
    const hits = findRawWaitForTimeouts(source);
    const limit = ALLOWED_RAW_WAIT_FOR_TIMEOUT[file] ?? 0;
    if (hits.length > limit) {
      const sampleLines = hits.map((h) => `L${h.line}: ${h.call}`).join(', ');
      violations.push(
        `tools/${file}: found ${hits.length} raw waitForTimeout() call(s), limit is ${limit} (${sampleLines})`,
      );
    }
  }

  assert.deepEqual(
    violations,
    [],
    `New raw waitForTimeout() sleeps found in the gate scripts; poll the artefact instead of sleeping:\n${violations.join('\n')}`,
  );
});
