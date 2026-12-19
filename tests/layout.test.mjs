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
