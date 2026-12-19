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
  assert.ok(!('guidance' in changed));
  const explained = run([...args, '--guidance'], '{count} {{count}} {confidential} {extra}', 1);
  assert.deepEqual(explained.findings, changed.findings);
  assert.equal(explained.guidance.placeholders.classification, 'confirmed');
  run(args, '{count, plural, one {file} other {files}}', 2);
  run(args, '\\{count}', 2);
  fs.writeFileSync(source, 'No variables');
  run(args, 'No tokens', 2);
});

test('guidance keeps review signals distinct and leaves protected code alone', () => {
  const args = ['check', '-', '--markdown', '--guidance'];
  const input = 'confidential; again; \u2014 contentReference[oaicite:1]';
  const report = run(args, input, 1);
  assert.deepEqual(report, run(['text', ...args], input, 1, cli));
  assert.equal(report.guidance.citationResidue.classification, 'review');
  assert.equal(report.guidance.emDash.classification, 'house-rule');
  assert.equal(report.guidance.semicolon.guide, 'references/writing/rules.md#required');
  assert.deepEqual(run(args, '`call();`', 0).guidance, {});
});

test('mixed format strings never pass a named comparison silently', t => {
  const source = path.join(workspace(t), 'original.txt');
  const args = ['check', '-', '--source', source];
  fs.writeFileSync(source, 'Hello {name}, balance %s');
  assert.match(run(['text', ...args], 'Halo {name}, saldo', 2, cli).message, /printf/);
  fs.writeFileSync(source, 'Hello {name}');
  for (const token of ['%2$d', '%08.2f', '%(count)s', '%lld', '%%%s', '%1', '%L2', '%Ln']) {
    run(args, 'Halo {name} ' + token, 2);
  }
  run(args, '{name} 50% discount, 100% complete, %%s', 0);
  run(['check', '-'], '{name} %s', 0);
});

test('Markdown scope preserves visible labels, blockquotes and original Unicode positions', t => {
  const input = ['😀 `x;` [go;](https://example.org/a;b) &amp; end;',
    '> Quote\u2014here', '~~~,', 'secret;\u2014', '~~~~', 'After;', ''].join('\r\n');
  const file = path.join(workspace(t), 'sample.md');
  fs.writeFileSync(file, input);
  const result = run(['text', 'check', file, '--markdown'], undefined, 1, cli);
  assert.deepEqual(result, run(['check', '-', '--markdown'], input, 1));
  assert.equal(result.scope, 'markdown');
  assert.deepEqual(result.findings.semicolon.locations, [
    { line: 1, column: 11 }, { line: 1, column: [...input.split('\r')[0]].length }, { line: 6, column: 6 },
  ]);
  assert.deepEqual(result.findings.emDash.locations, [{ line: 2, column: 8 }]);
  assert.equal(run(['check', '-'], input, 1).findings.semicolon.count, 7);
  assert.equal(fs.readFileSync(file, 'utf8'), input);
  run(['check', '-', '--markdown', '--source', file], input, 2);
});

test('Markdown ignores balanced syntax and leaves ambiguous punctuation for review', () => {
  const args = ['check', '-', '--markdown'];
  run(args, '[Save &amp; exit](doc;a) `&mdash;` [x](a&#59;b)', 0);
  const encoded = run(args, '😀&#8212;x&#x3B;y;\n&mdash;&semi;', 1).findings;
  assert.deepEqual(encoded.emDash.locations, [{ line: 1, column: 2 }, { line: 2, column: 1 }]);
  assert.deepEqual(encoded.semicolon.locations, [
    { line: 1, column: 10 }, { line: 1, column: 17 }, { line: 2, column: 8 },
  ]);
  run(args, ['``a`;b`` &lt; &#65; &#x41;', '   ````js', '```', 'confidential;', '````'].join('\n'), 0);
  for (const input of ['`unfinished;', '\\`escaped;`', '`path\\` visible; `', '~~~\nunfinished;', '&unknown;', '[x](bad; url)', 'plain](a;b)']) {
    assert.equal(run(args, input, 1).findings.semicolon.count, 1);
  }
});

test('revision comparison matches moved lines beyond the location cap without hiding uncertain edits', t => {
  const baseline = path.join(workspace(t), 'prior.md');
  const repeated = 'confidential;\n'.repeat(10);
  fs.writeFileSync(baseline, repeated + 'Old;\nOld\u2014text\n');
  const args = ['check', '-', '--baseline', baseline, '--markdown'];
  const changed = run(['text', ...args], 'Moved\n' + repeated + 'Changed;\nAdded;\n`a;b`', 1, cli);
  assert.deepEqual(changed.delta.semicolon, {
    existing: 10, removed: 0, introduced: 1, uncertain: 1,
    unmatchedLocations: [{ line: 12, column: 8 }, { line: 13, column: 6 }],
  });
  assert.equal(changed.findings.semicolon.locations.length, 8);
  assert.equal(changed.delta.emDash.removed, 1);
  assert.equal(run(args, 'Clean', 0).delta.semicolon.removed, 11);
  run(['check', '-', '--baseline', '-'], 'x', 2);
  run(['check', '-', '--baseline', baseline, '--source', baseline], 'x', 2);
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
