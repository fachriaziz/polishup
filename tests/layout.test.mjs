import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { compare } from '../skills/polishup/scripts/layout.mjs';

const before = {
  schemaVersion: 1, revision: 'base', target: 'checkout.primary', state: 'idle',
  theme: 'light', locale: 'id', content: 'long', zoom: 1,
  measurement: {
    viewport: [390, 800], dpr: 1,
    metrics: { width: 480, height: 48, overflowX: 0, overflowY: 0, overhangX: 138,
      overhangY: 0, outsideViewportX: 114, outsideViewportY: 0 },
    constraints: { self: ['visible', 'visible'], X: { mode: 'hidden', depth: 1, raw: 'private' } },
  },
};

test('wrapping changes stay separate from geometry and never echo unknown style values', () => {
  const old = structuredClone(before);
  old.measurement.styles = {
    fontSize: '16px', fontWeight: '400', lineHeight: 'normal', letterSpacing: 'normal', rowGap: '0px',
    columnGap: '0px', paddingTop: '0px', paddingRight: '0px', paddingBottom: '0px', paddingLeft: '0px',
  };
  assert.deepEqual(compare(old, old).styleChanges, []);
  const a = structuredClone(old);
  Object.assign(a.measurement.styles, { whiteSpace: 'normal', overflowWrap: 'anywhere', wordBreak: 'normal' });
  assert.deepEqual(compare(old, a).mismatch, ['wrapping']);
  const b = structuredClone(a);
  b.measurement.styles.whiteSpace = 'nowrap';
  assert.deepEqual(compare(a, b).styleChanges, [{ property: 'whiteSpace', before: 'normal', after: 'nowrap' }]);
  delete b.measurement.styles.wordBreak;
  assert.equal(compare(a, b).reason, 'after.styles');
  b.measurement.styles.wordBreak = 'private';
  assert.equal(compare(a, b).reason, 'after.styles');
  assert.ok(!JSON.stringify(compare(a, b)).includes('private'));
});

test('incompatible or incomplete observations produce no misleading deltas', () => {
  for (const change of [{ theme: 'dark' }, { target: 'other' }, { zoom: 2 },
    { measurement: { ...before.measurement, viewport: [1280, 800] } },
    { measurement: { unavailable: 'fonts-loading' } }, { measurement: {} }]) {
    const result = compare(before, { ...before, ...change });
    assert.equal(result.status, 'incomplete');
    assert.ok(result.reason);
    assert.equal(result.changes, undefined);
  }
});

test('a change to overflow constraints is visible even at constant geometry', () => {
  const after = structuredClone(before);
  after.measurement.constraints.self[1] = 'hidden';
  after.measurement.constraints.X.depth = 2;
  const report = compare(before, after);
  assert.deepEqual(report.changes, []);
  assert.deepEqual(report.constraintChanges.slice().sort(), ['ancestorX', 'selfY']);
  assert.doesNotMatch(JSON.stringify(report), /private/);
  assert.deepEqual(compare(before, before).constraintChanges, []);
});

test('distances distinguish new, increased, reduced and cleared overflow without scoring it', () => {
  const after = structuredClone(before);
  after.measurement.metrics.overflowY = 3;
  after.measurement.metrics.outsideViewportX = 120;
  after.measurement.metrics.overhangX = 1;
  const forward = compare(before, after);
  assert.deepEqual(forward.changes.map(change => change.trend), ['introduced', 'reduced', 'increased']);
  assert.equal(compare(after, before).changes[0].trend, 'cleared');
  assert.equal(forward.remaining.overhangX, 1);
  assert.equal(forward.status, 'comparable');
});

test('CLI and standalone comparison preserve unresolved distances and omit extra page data', t => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'layout ü '));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const run = (script, args) => spawnSync(process.execPath, [path.resolve(script), ...args, '--json'],
    { cwd, encoding: 'utf8', windowsHide: true });
  const args = ['before.json', 'after.json'];
  const cli = () => run('cli/index.mjs', ['compare', ...args]);
  fs.writeFileSync(path.join(cwd, args[0]), JSON.stringify(before));
  const after = data => fs.writeFileSync(path.join(cwd, args[1]), JSON.stringify(data));
  after({ ...before, revision: 'candidate' });
  const response = cli();
  assert.equal(response.status, 0, response.stderr);
  assert.equal(response.stdout, run('skills/polishup/scripts/layout.mjs', args).stdout);
  assert.doesNotMatch(response.stdout, /private/);
  const report = JSON.parse(response.stdout);
  assert.deepEqual(report.changes, []);
  assert.equal(report.remaining.overhangX, 138);
  after({ ...before, state: 'pending' });
  assert.equal(cli().status, 3);
  after('x'.repeat(16384));
  assert.equal(cli().status, 2);
});
