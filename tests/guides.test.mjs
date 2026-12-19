import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

function run(command, value, status = 0) {
  const cli = fileURLToPath(new URL('../cli/index.mjs', import.meta.url));
  const child = spawnSync(process.execPath, [cli, command, value, '--json'], { encoding: 'utf8', windowsHide: true });
  assert.equal(child.status, status, child.stderr || child.stdout);
  return JSON.parse(child.stdout);
}

test('offline search returns relevant, readable sections without forcing unrelated results', () => {
  for (const [query, expected] of [
    ['menu kepotong di layar kecil', 'responsive-design.md'],
    ['tombol terpotong', 'design-evaluation.md'],
    ['payment status after timeout', 'retry-without-duplicating-consequences'],
    ['status pembayaran', 'product-copy.md'],
    ['reuse an existing formatter', 'implementation.md'],
  ]) {
    const { results } = run('search', query);
    assert.ok(results.length <= 3);
    assert.ok(results.some(hit => hit.id.includes(expected)), query);
    assert.ok(!results.some(hit => hit.id.includes('colors.md')), query);
  }
  for (const [query, section] of [
    ['AI slop', 'anti-slop'], ['AI slop design', 'visual-defaults'],
    ['copywriting', 'product-copy'], ['cek kontras tombol', 'define-color-roles'],
    ['mobile checkout', 'choose-a-responsive-layout'], ['simplify code', 'review-code-complexity'],
  ]) {
    assert.ok(run('search', query).results[0]?.id.includes(section), query);
  }
  const [first] = run('search', 'retry payment').results;
  assert.match(run('search', 'kode terlalu rumit').results[0].id, /#review-code-complexity$/);
  const staged = run('search', 'staged changes');
  assert.match(staged.results[0].id, /code\/review\.md#review-staged/);
  assert.ok(staged.results.every(hit => hit.terms.length === 2));
  const guide = run('guide', first.id);
  assert.equal(guide.line, first.line);
  assert.ok(guide.content.startsWith('### ' + first.title));
  assert.equal(run('search', 'quasar spectrometry').status, 'no-match');
  assert.equal(run('guide', '../package.json', 2).status, 'error');
});
