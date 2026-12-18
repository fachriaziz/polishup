import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../cli/index.mjs', import.meta.url));
const script = fileURLToPath(new URL('../skills/polishup/scripts/text.mjs', import.meta.url));

function workspace(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'polishup text ü '));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

function run(args, input, expected, entry = script) {
  const child = spawnSync(process.execPath, [entry, ...args, '--json'], {
    input, encoding: 'utf8', windowsHide: true, timeout: 10000,
  });
  assert.equal(child.status, expected, child.error?.message || child.stderr || child.stdout);
  assert.equal(child.stderr, '');
  const report = JSON.parse(child.stdout);
  assert.equal(report.operation, 'text.check');
  assert.equal(report.status, ['clear', 'review', 'error'][expected]);
  assert.doesNotMatch(child.stdout, /confidential/);
  return report;
}

test('CLI and standalone copies give bounded, excerpt-free raw locations', t => {
  const dir = workspace(t);
  const copy = path.join(dir, 'text.mjs');
  fs.copyFileSync(script, copy);
  const input = '\uFEFF😀\u2014;\r\nconfidential\r;\uE200cite\uE202\ncontentReference[oaicite:0]\n' + ';'.repeat(20);
  const report = run(['check', '-'], input, 1, copy);
  const file = path.join(dir, 'draft ü.txt');
  fs.writeFileSync(file, input);
  assert.deepEqual(run(['text', 'check', file], undefined, 1, cli), report);
  assert.equal(fs.readFileSync(file, 'utf8'), input);
  assert.deepEqual(report.findings.emDash.locations, [{ line: 1, column: 2 }]);
  assert.equal(report.findings.semicolon.count, 22);
  assert.equal(report.findings.semicolon.locations.length, 8);
  assert.deepEqual(report.findings.semicolon.locations.slice(0, 2), [
    { line: 1, column: 3 }, { line: 3, column: 1 },
  ]);
  assert.equal(report.findings.citationResidue.count, 2);
  assert.equal(report.comparedPlaceholders, false);
});

test('named variables can move but counts and delimiters matter', t => {
  const source = path.join(workspace(t), 'original.txt');
  fs.writeFileSync(source, 'Hello {confidential} {{count}} {{count}} $' + '{item.name}');
  const args = ['check', '-', '--source', source];
  const valid = '$' + '{item.name} {{count}} {confidential} {{count}}';
  assert.equal(run(args, valid, 0).comparedPlaceholders, true);
  const changed = run(args, '{count} {{count}} {confidential} {extra}', 1);
  assert.deepEqual(changed.findings.placeholders, { missing: 2, added: 2 });
  run(args, '{count, plural, one {file} other {files}}', 2);
  run(args, '\\{count}', 2);
  fs.writeFileSync(source, 'No variables');
  run(args, 'No tokens', 2);
});

test('unsupported inputs and usage errors cannot produce clean reports', t => {
  const dir = workspace(t);
  for (const input of ['', '  ', Buffer.from([0xff]), 'a\0b']) run(['check', '-'], input, 2);
  const large = path.join(dir, 'large.txt');
  fs.writeFileSync(large, 'x'.repeat(1024 * 1024 + 1));
  for (const name of [dir, large, path.join(dir, 'confidential.txt')]) run(['check', name], undefined, 2);
  run(['check', '-', '--source', '-'], 'x', 2);
  run(['check', '-', '--fix'], 'x', 2);
  assert.deepEqual(run(['check', '-'], 'An ordinary sentence.', 0).findings, {});
});
