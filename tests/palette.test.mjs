import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { generatePalette, createPreview } from '../cli/palette.mjs';

const entry = fileURLToPath(new URL('../cli/index.mjs', import.meta.url));
const roleInput = () => ({ schemaVersion: 1, roles: {
  surface: { color: '#ffffff', locked: true },
  action: { color: '#bbbbbb' },
  label: { color: '#ffffff', locked: true },
}, pairs: [{ foreground: 'label', background: 'action', minimum: 4.5 }] });

test('batch check reports original role values even when generation can repair them', () => {
  const input = roleInput();
  input.mode = 'dark';
  input.roles.overlay = { color: 'var(--overlay)' };
  input.pairs.push({ foreground: 'label', background: 'overlay', minimum: 3 });
  const run = (...args) => spawnSync(process.execPath, [entry, 'color', 'check', '--input', '-', '--json', ...args], {
    input: JSON.stringify(input), encoding: 'utf8', windowsHide: true,
  });
  const response = run();
  assert.equal(response.status, 1, response.stdout);
  const report = JSON.parse(response.stdout);
  assert.equal(report.operation, 'color.check');
  assert.equal(report.mode, 'dark');
  assert.equal(report.status, 'fail');
  assert.deepEqual(report.checks.map(c => c.result), ['fail', 'incomplete']);
  assert.equal(report.checks[0].background, '#bbbbbb');
  assert.equal(report.checks[0].backgroundRole, 'action');
  assert.equal(report.checks[1].minimum, 3);
  assert.equal(generatePalette(input).checks[0].result, 'pass');
  input.roles.action.color = '#145538';
  assert.equal(run().status, 3);
  input.roles.overlay.color = '#000';
  assert.equal(run().status, 0);
  for (const args of [['--minimum', '3'], ['#fff', '#000'], ['--preview', '']]) {
    assert.equal(run(...args).status, 2);
  }
  input.base = '#fff';
  assert.equal(run().status, 2);
  delete input.base;
  input.pairs[0].foreground = 'missing';
  assert.equal(run().status, 2);
});

test('named harmonies preserve the seed and produce bounded explicit candidates', () => {
  for (const [scheme, count] of [['monochromatic', 3], ['analogous', 3], ['complementary', 2], ['split-complementary', 3], ['triadic', 3]]) {
    const report = generatePalette({ base: '#3366cc', scheme });
    assert.equal(report.status, 'generated');
    assert.equal(report.harmony.length, count);
    assert.equal(report.harmony[0].color, '#3366cc');
    assert.equal(report.space, 'oklch');
    assert.deepEqual(report.checks, []);
    assert.ok(report.limitations.some(text => /No role pairs/.test(text)));
    for (const item of report.harmony) assert.match(item.color, /^#[0-9a-f]{6}$/i);
  }
});

test('neutral inputs do not acquire arbitrary colorful harmonies', () => {
  const report = generatePalette({ base: '#777777', scheme: 'triadic' });
  assert.equal(report.status, 'incomplete');
  assert.equal(report.harmony.length, 1);
  assert.equal(report.harmony[0].color, '#777777');
});

test('role adjustment respects a locked label and checks serialized output', () => {
  const input = roleInput();
  const before = JSON.stringify(input);
  const report = generatePalette(input);
  assert.equal(report.status, 'pass');
  assert.equal(report.roles.label.color, '#ffffff');
  assert.equal(report.roles.surface.color, '#ffffff');
  assert.notEqual(report.roles.action.color, '#bbbbbb');
  assert.ok(report.checks[0].ratio >= 4.5);
  // Independent WCAG relative-luminance calculation on final six-digit output.
  const rgb = report.roles.action.color.match(/[0-9a-f]{2}/gi).map(value => parseInt(value, 16) / 255);
  const linear = rgb.map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  const luminance = linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  assert.ok(1.05 / (luminance + 0.05) >= 4.5);
  assert.equal(JSON.stringify(input), before);
  assert.deepEqual(generatePalette(input), report);
});

test('passing and locked colors are retained; unmet targets stay failures', () => {
  const input = roleInput();
  input.roles.action.color = '#123456';
  assert.equal(generatePalette(input).roles.action.color, '#123456');
  input.roles.action = { color: '#bbbbbb', locked: true };
  const failed = generatePalette(input);
  assert.equal(failed.status, 'fail');
  assert.equal(failed.roles.action.color, '#bbbbbb');
  assert.equal(failed.checks[0].result, 'fail');
});

test('multiple backgrounds, dark contexts and incomplete pairs retain honest results', () => {
  const input = { mode: 'dark', roles: { ink: { color: '#666' }, page: { color: '#000', locked: true }, panel: { color: '#fff', locked: true } },
    pairs: [{ foreground: 'ink', background: 'page', minimum: 3 }, { foreground: 'ink', background: 'panel', minimum: 3 }] };
  assert.equal(generatePalette(input).status, 'pass');
  input.roles.panel.color = '#fff8';
  const report = generatePalette(input);
  assert.equal(report.status, 'incomplete');
  assert.ok(report.checks.some(check => check.result === 'incomplete'));
  assert.match(createPreview(report), /incomplete, Transparency needs a known compositing context/);
});

test('token lookup ranks equivalent roles separately and discloses incomplete coverage', () => {
  const roles = { ink: { color: '#181e18' }, text: { color: 'rgb(24 30 24)' },
    muted: { color: '#485146' }, paper: { color: '#f7f8f2' } };
  const run = literal => spawnSync(process.execPath, [entry, 'color', 'match', literal, '--input', '-', '--json'],
    { input: JSON.stringify({ mode: 'light', roles }), encoding: 'utf8', windowsHide: true });
  const response = run('#181e18');
  assert.equal(response.status, 0, response.stdout);
  const report = JSON.parse(response.stdout);
  assert.deepEqual(report.matches.map(m => m.role), ['ink', 'text', 'muted']);
  assert.equal(report.matches[0].distance, 0);
  assert.equal(report.omitted, 1);
  roles.alias = { color: 'var(--unknown)' };
  const partial = run('#181f18');
  assert.equal(partial.status, 3);
  assert.equal(JSON.parse(partial.stdout).unresolved[0].role, 'alias');
  const missing = run('currentColor');
  assert.equal(missing.status, 3);
  assert.deepEqual(JSON.parse(missing.stdout).matches, []);
});

test('contrast filtering considers every token before limiting nearest matches', () => {
  const input = { roles: {
    a: { color: '#888' }, b: { color: '#898989' }, c: { color: '#878787' },
    d: { color: '#767676' }, e: { color: '#000' },
  }, contrast: { background: '#fff', minimum: 4.5 } };
  const run = (code, helper = false) => {
    const argv = helper ? [fileURLToPath(new URL('../skills/polishup/scripts/color.mjs', import.meta.url))] : [entry, 'color'];
    const result = spawnSync(process.execPath, [...argv, 'match', '#888', '--input', '-', '--json'],
      { input: JSON.stringify(input), encoding: 'utf8', windowsHide: true });
    assert.equal(result.status, code, result.stdout + result.stderr);
    return JSON.parse(result.stdout);
  };
  const ranked = run(0);
  assert.deepEqual(ranked.matches.map(item => item.role), ['d','e']);
  assert.equal(ranked.contrast.excluded, 3);
  assert.ok(ranked.matches.every(item => item.ratio >= 4.5));
  assert.deepEqual(run(0, true), ranked);
  input.contrast.minimum = ranked.matches[0].ratio;
  assert.equal(run(0).matches[0].role, 'd');
  input.contrast.minimum += 1e-9;
  assert.equal(run(0).matches[0].role, 'e');
  delete input.roles.e;
  assert.equal(run(1).status, 'no-match');
  input.roles.unknown = { color: 'var(--ink)' };
  assert.equal(run(3).status, 'incomplete');
  delete input.roles.unknown;
  input.contrast.background = 'transparent';
  const unknown = run(3);
  assert.deepEqual(unknown.matches, []);
  assert.equal(unknown.contrast.excluded, 0);
  assert.match(unknown.limitations.join(' '), /background/i);
  input.contrast = { background: '#fff' };
  run(2);
  input.contrast = { background: '#fff', minimum: 3, typo: true };
  run(2);
});

test('invalid palette contracts fail explicitly', () => {
  for (const sample of [null, '  ', 'a\nb', 'x'.repeat(257)]) {
    const input = roleInput();
    input.pairs[0].sample = sample;
    assert.throws(() => generatePalette(input), /preview sample/);
  }
  for (const scheme of [null, false, 0, '', ['triadic']]) {
    assert.throws(() => generatePalette({ base: '#3366cc', scheme }), /monochromatic/);
  }
  for (const input of [null, [], {}, { base: 'bad' }, { base: '#3366cc', scheme: 'triangle' },
    { roles: {}, pairs: [] }, { ...roleInput(), pairs: [{ foreground: 'missing', background: 'action', minimum: 4.5 }] },
    { ...roleInput(), scheme: 'triadic' }, { ...roleInput(), surprise: true }]) {
    assert.throws(() => generatePalette(input), JSON.stringify(input));
  }
});

test('role names cannot inject lines or terminal controls into reports', () => {
  for (const name of ['surface\npass', 'surface\x1b[0m', 'surface\u2028pass']) {
    const input = roleInput();
    input.roles[name] = input.roles.surface;
    assert.throws(() => generatePalette(input), /role names/i);
  }
});

test('palette input rejects damaged UTF-8 in files and pipes before writing a preview', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'polishup-input-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const bytes = Buffer.from(JSON.stringify(roleInput()));
  bytes[bytes.indexOf('surface')] = 0xff;
  fs.writeFileSync(path.join(dir, 'input.json'), bytes);
  for (const input of ['input.json', '-']) {
    const result = spawnSync(process.execPath, [entry, 'color', 'generate', '--input', input,
      '--preview', 'preview.html', '--json'], { cwd: dir, input: bytes, encoding: 'utf8' });
    assert.equal(result.status, 2);
    assert.match(JSON.parse(result.stdout).message, /utf-8/i);
    assert.equal(fs.existsSync(path.join(dir, 'preview.html')), false);
  }
});

test('previews distinguish an adjusted role from unchanged colors', () => {
  const result = generatePalette(roleInput());
  const html = createPreview(result);
  assert.ok(html.includes('Original <code>#bbbbbb</code> → Suggested <code>' + result.roles.action.color + '</code>'));
  assert.equal(html.match(/Original <code>/g).length, 1);
  assert.match(html, /Original: fail, 1\.\d+:1.*Suggested: pass, 4\.\d+:1/);
});

test('preview contains escaped labels and checked pairs without executable scripts', () => {
  const input = { roles: { '<img src=x onerror=alert(1)>': { color: '#000', locked: true }, bg: { color: '#fff', locked: true } },
    pairs: [{ foreground: '<img src=x onerror=alert(1)>', background: 'bg', minimum: 4.5 }] };
  const html = createPreview(generatePalette(input));
  assert.match(html, /&lt;img/);
  assert.doesNotMatch(html, /<script|<img/i);
  assert.match(html, /21/);
});

test('preview retains fractional sRGB values instead of quantizing a passing locked pair', () => {
  const report = generatePalette({ roles: { text: { color: 'rgb(118.6 118.6 118.6)', locked: true }, bg: { color: '#fff', locked: true } },
    pairs: [{ foreground: 'text', background: 'bg', minimum: 4.5 }] });
  assert.equal(report.status, 'pass');
  const html = createPreview(report);
  assert.match(html, /color\(srgb 0\.465098/);
  assert.doesNotMatch(html, /(?:color|background):#777777/);
});

test('CLI reads Unicode paths and stdin, writes only an explicitly requested new preview', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'polishup colors '));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const input = path.join(dir, 'warna ü.json');
  fs.writeFileSync(input, JSON.stringify(roleInput()));
  const run = args => spawnSync(process.execPath, [entry, 'color', 'generate', ...args, '--json'], { cwd: dir, encoding: 'utf8' });
  const response = run(['--input', input]);
  assert.equal(response.status, 0, response.stderr);
  assert.equal(JSON.parse(response.stdout).status, 'pass');
  assert.deepEqual(fs.readdirSync(dir), ['warna ü.json']);
  const stdin = spawnSync(process.execPath, [entry, 'color', 'generate', '--input', '-', '--json'], { input: JSON.stringify(roleInput()), encoding: 'utf8' });
  assert.equal(stdin.status, 0, stdin.stderr);
  const preview = path.join(dir, 'preview.html');
  const custom = roleInput();
  custom.pairs[0].sample = 'Bayar <img src=x> & lanjut';
  fs.writeFileSync(input, JSON.stringify(custom));
  const generated = run(['--input', input, '--preview', preview]);
  assert.equal(generated.status, 0);
  assert.doesNotMatch(generated.stdout, /Bayar/);
  const html = fs.readFileSync(preview, 'utf8');
  assert.equal(html.match(/Bayar &lt;img src=x&gt; &amp; lanjut/g)?.length, 2);
  assert.doesNotMatch(html, /<img/);
  const existing = fs.readFileSync(preview);
  assert.equal(run(['--input', input, '--preview', preview]).status, 2);
  assert.deepEqual(fs.readFileSync(preview), existing);
});
