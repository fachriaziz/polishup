import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { sections } from '../skills/polishup/scripts/guides.mjs';

const cases = fs.readFileSync(new URL('../evals/writing-cases.jsonl', import.meta.url), 'utf8')
  .trim().split(/\r?\n/).map(line => JSON.parse(line));

test('bilingual editorial examples retain protected values and intentional no-op cases', () => {
  const pairs = new Map();
  const protectedValues = text => (text.match(/`[^`]+`|“[^”]+”|\{\w+\}|\d+(?:[.:]\d+)?|Download CSV|WIB/g) ?? []).sort();
  for (const { id, genre, locale, before, after, criterion, keep, graphemeLimit } of cases) {
    assert.ok(criterion && before && after, id);
    const locales = pairs.get(genre) ?? [];
    locales.push(locale);
    pairs.set(genre, locales);
    assert.equal(before === after, Boolean(keep), id);
    assert.deepEqual(protectedValues(after), protectedValues(before), id);
    if (graphemeLimit) {
      const segments = text => [...new Intl.Segmenter(locale).segment(text)].length;
      assert.ok(segments(after) <= graphemeLimit && segments(before) > graphemeLimit, id);
    }
  }
  for (const [genre, locales] of pairs) assert.deepEqual(locales.sort(), ['en', 'id'], genre);
  for (const genre of ['Keep', 'Quoted material', 'Localization', 'Technical', 'Error', 'Academic',
    'Compatibility', 'Preserve uncertainty', 'Deliberate parallelism', 'Empty reassurance',
    'Decision before definition', 'Contrast with a purpose', 'Choice question', 'Whole clause',
    'Partial list', 'Mixed feelings', 'Tied results', 'Concurrent events', 'Survey item']) {
    assert.ok(pairs.has(genre), genre);
  }
});

test('the writing route separates frequent checks, editorial examples and language decisions', () => {
  const guides = sections();
  const read = id => guides.get('references/writing/' + id).read();
  const core = read('rules.md#required');
  for (const id of ['editing-patterns.md#humanize-a-draft', 'writing-tasks.md#choose-a-writing-task',
    'language-conventions.md#choose-a-language-standard']) {
    assert.ok(core.includes('](' + id + ')'), id);
    assert.ok(!core.includes(read(id)), id);
  }
  const overview = read('editing-patterns.md#humanize-a-draft');
  assert.ok(overview.includes('](#verify-the-rewrite)'));
  for (const section of ['generic-copy-and-empty-advice', 'false-authority-and-unsupported-claims',
    'inflated-claims-and-attribution', 'formulaic-structure-and-formatting',
    'english-wording-and-rhythm', 'english-sentence-patterns', 'indonesian-translation-and-register',
    'indonesian-syntax-and-cohesion', 'indonesian-word-forms', 'forced-humanization-and-meaning-drift',
    'evidence-and-scope-in-rewrites']) {
    assert.ok(overview.includes('](#' + section + ')'));
    const rows = read('editing-patterns.md#' + section).split('\n').filter(s => s.startsWith('|')).slice(2);
    assert.ok(rows.length > 0, section);
    for (const row of rows) {
      const cells = row.split('|').slice(1, -1).map(x => x.trim());
      assert.equal(cells.length, 6, row);
      assert.ok(cells.every(Boolean), row);
      assert.match(cells.at(-1), /\]\(.+\)/, row);
    }
  }
});

test('the locale and copy audit routes work without search or preloading the examples', () => {
  const guides = sections();
  const read = id => guides.get('references/writing/' + id).read();
  const locale = 'language-conventions.md#research-the-target-locale';
  const audit = 'writing-tasks.md#audit-copy-in-context';
  for (const [source, target] of [
    ['rules.md#required', locale],
    ['multilingual-writing.md#choose-the-adaptation-approach', locale],
    ['editing-patterns.md#humanize-a-draft', locale],
    ['writing-tasks.md#choose-a-writing-task', '#audit-copy-in-context'],
    [audit, 'editing-patterns.md#generic-copy-and-empty-advice'],
    [audit, 'editing-patterns.md#false-authority-and-unsupported-claims'],
  ]) {
    const body = read(source);
    assert.ok(body.includes('](' + target + ')'), source + ' -> ' + target);
    assert.ok(!body.includes(read(target.startsWith('#') ? audit : target)), source);
  }
  const examples = read('language-conventions.md#compare-bilingual-copy');
  for (const code of ['id', 'en', 'fr', 'ja']) assert.ok(examples.includes('?hl=' + code + ')'), code);
  assert.ok(!read('rules.md#required').includes(examples));
});

test('common writing decisions route to actionable English and Indonesian guidance', () => {
  const script = fileURLToPath(new URL('../skills/polishup/scripts/guides.mjs', import.meta.url));
  for (const [id, ...phrases] of [
    ['editing-patterns.md#humanize-a-draft', 'humanize', 'humanisasi', 'AI slop tulisan', 'humanizer'],
    ['editing-patterns.md#verify-the-rewrite', 'makna berubah', 'check literals'],
    ['editing-patterns.md#english-sentence-patterns', 'dangling modifier'],
    ['editing-patterns.md#indonesian-syntax-and-cohesion', 'humanizer id', 'yang mana', 'verba ringan', 'kohesi paragraf'],
    ['editing-patterns.md#indonesian-word-forms', 'imbuhan', 'partikel pun'],
    ['editing-patterns.md#evidence-and-scope-in-rewrites', 'citation drift', 'evidence and scope'],
    ['rules.md#anti-slop-defaults', 'AI slop writing', 'anti slop writing'],
    ['editing-patterns.md#english-wording-and-rhythm', 'AI slop English'],
    ['editing-patterns.md#indonesian-translation-and-register', 'AI slop bahasa Indonesia', 'bahasa kaku'],
    ['editing-patterns.md#generic-copy-and-empty-advice', 'generic copy', 'teks generik'],
    ['editing-patterns.md#false-authority-and-unsupported-claims', 'unsupported claims', 'klaim tanpa bukti', 'otoritas semu'],
    ['editing-patterns.md#formulaic-structure-and-formatting', 'formulaic writing', 'tulisan monoton'],
    ['writing-tasks.md#audit-copy-in-context', 'copy audit', 'audit copywriting'],
    ['language-conventions.md#research-the-target-locale', 'locale research', 'riset bahasa', 'bahasa lain',
      'bahasa Jepang', 'bahasa Jawa', 'bahasa Tamil'],
    ['language-conventions.md#compare-bilingual-copy', 'bilingual copy', 'teks dwibahasa', 'French localization', 'Japanese copy'],
    ['language-conventions.md#indonesian-usage-and-eyd', 'EYD', 'bahasa Indonesia'],
    ['language-conventions.md#english-usage', 'English usage', 'bahasa Inggris'],
    ['language-conventions.md#code-switching-and-terminology', 'code switching', 'campur kode'],
    ['writing-tasks.md#landing-page-copy-and-product-descriptions', 'landing page copy', 'deskripsi produk'],
    ['writing-tasks.md#academic-writing', 'academic writing', 'tulisan akademik', 'abstrak dwibahasa'],
    ['writing-tasks.md#professional-and-casual-messages', 'casual message', 'pesan santai', 'email profesional'],
    ['product-copy.md#empty-state-copy', 'empty state copy', 'teks keadaan kosong'],
    ['product-copy.md#copy-length-and-interface-constraints', 'batas karakter', 'copy length'],
  ]) {
    for (const query of phrases) {
      const result = spawnSync(process.execPath, [script, 'search', query, '--json'], { encoding: 'utf8', windowsHide: true });
      assert.equal(result.status, 0, result.stderr);
      assert.equal(JSON.parse(result.stdout).results[0]?.id, 'references/writing/' + id, query);
    }
  }
});
