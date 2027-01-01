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

test('a requested grapheme budget counts clusters and preserves spaces and newlines', () => {
  const args = ['check', '-', '--max-graphemes', '3', '--guidance'];
  const sample = 'e\u0301 👩🏽‍💻';
  const pass = run(args, sample, 0);
  assert.deepEqual(pass.graphemes, { count: 3, limit: 3 });
  assert.ok(pass.checks.includes('graphemes'));
  const over = run(['text', ...args], sample + '\r\n', 1, cli);
  assert.deepEqual(over.findings.graphemes, { count: 4, limit: 3 });
  assert.match(over.guidance.graphemes.guide, /#copy-length-and-interface-constraints$/);
  for (const value of ['0', '4.2', '1e4', '9007199254740992']) run(['check', '-', '--max-graphemes', value], sample, 2);
  for (const flags of [['--markdown'], ['--baseline', 'x']]) run([...args, ...flags], sample, 2);
});

test('a clear scan identifies its checks even when the statement is contradictory', () => {
  const report = run(['check', '-'], 'Payment succeeded but the outcome is unknown.', 0);
  assert.deepEqual(report.checks, ['emDash', 'semicolon', 'citationResidue']);
  assert.deepEqual(report.findings, {});
});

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
  const matched = run(args, valid, 0);
  assert.equal(matched.comparedPlaceholders, true);
  assert.deepEqual(matched.checks, ['emDash', 'semicolon', 'citationResidue', 'placeholders']);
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

test('placeholder guidance locates mismatched names without exposing message text', t => {
  const source = path.join(workspace(t), 'original.txt');
  const args = ['check', '-', '--source', source, '--guidance'];
  fs.writeFileSync(source, 'Hi {ok}\r\n\u{1F600} {confidential} {confidential} {old}');
  const translated = '{confidential} {ok}\n{new} {new}';
  const report = run(args, translated, 1);
  assert.deepEqual(report.placeholderLocations.source, [
    { line: 2, column: 3, missing: 1 }, { line: 2, column: 33, missing: 1 },
  ]);
  assert.deepEqual(report.placeholderLocations.target, [{ line: 2, column: 1, added: 2 }]);
  assert.deepEqual(run(['text', ...args], translated, 1, cli), report);
  const many = Array.from({length: 12}, (_, i) => '{item' + i + '}').join('');
  assert.equal(run(args, many, 1).placeholderLocations.target.length, 8);
  assert.equal(run(args, '{old} {confidential} {confidential} {ok}', 0).placeholderLocations, undefined);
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
  run(args, '&ldquo;It&rsquo;s ready&hellip;&rdquo; &ndash; Pro&trade; &bull; &copy;', 0);
  run(args, 'Harga &euro;9, &pound;8 atau &yen;1200.', 0);
  assert.deepEqual(run(args, '&euro;9;', 1).findings.semicolon.locations, [{ line: 1, column: 8 }]);
  assert.deepEqual(run(args, '&hellip;&semi;', 1).findings.semicolon.locations, [{line:1,column:9}]);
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

test('literal checks allow reordering and report changed figures and quotations without excerpts', t => {
  const source = path.join(workspace(t), 'source.txt');
  const before = '😀 12,5% dan 12,5%\r\n“confidential” pukul 08.00. "ok" ٢';
  fs.writeFileSync(source, before);
  const args = ['check', '-', '--baseline', source, '--check-literals', '--guidance'];
  const clean = run(args, '"ok" ٢ 08.00 “confidential” 12,5% dan 12,5%', 0);
  assert.deepEqual(clean.checks.slice(-2), ['numbers', 'quotations']);
  const after = '12,5% dan 13,5%\n“confidential!” pukul 08.00. "ok" ٢';
  const changed = run(['text', ...args], after, 1, cli);
  assert.deepEqual(changed.findings.numbers, { missing: 1, added: 1 });
  assert.deepEqual(changed.findings.quotations, { missing: 1, added: 1 });
  assert.deepEqual(changed.numbersLocations.source, [{ line: 1, column: 3, missing: 1 }]);
  assert.deepEqual(changed.quotationsLocations.target, [{ line: 2, column: 1, added: 1 }]);
  assert.equal(changed.guidance.quotations.classification, 'review');
  assert.equal(changed.guidance.numbers.classification, 'review');
  assert.equal(fs.readFileSync(source, 'utf8'), before);
  assert.deepEqual(run(['check', '-', '--baseline', source], after, 0).findings, {});
});

test('literal checks flag signs, exact punctuation and repeated quotes but cannot detect swapped roles', t => {
  const source = path.join(workspace(t), 'source.txt');
  const args = ['check', '-', '--baseline', source, '--check-literals'];
  fs.writeFileSync(source, '"yes" "yes" -2.5% ٤٥');
  const changed = run(args, '“yes” +2.5 ٤٦', 1);
  assert.deepEqual(changed.findings.quotations, { missing: 2, added: 1 });
  assert.deepEqual(changed.findings.numbers, { missing: 2, added: 2 });
  fs.writeFileSync(source, '7 arrived and 3 left.');
  assert.deepEqual(run(args, '3 arrived and 7 left.', 0).findings, {});
  fs.writeFileSync(source, 'Posisi Anda nomor 7.');
  assert.deepEqual(run(args, 'Anda berada di urutan ke-7.', 0).findings, {});
  assert.deepEqual(run(args, 'Nilai Anda -7.', 1).findings.numbers, { missing: 1, added: 1 });
  for (const bad of ['“open', '"two\nlines"', '“mismatch"', 'close”']) run(args, bad, 2);
  run([...args, '--markdown'], 'plain', 2);
  run(['check', '-', '--check-literals'], 'plain', 2);
  run(['check', '-', '--check-literals', '--source', source], 'plain', 2);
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
