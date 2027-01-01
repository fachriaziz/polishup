import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { sections } from '../skills/polishup/scripts/guides.mjs';

const skill = readFileSync(new URL('../skills/polishup/SKILL.md', import.meta.url), 'utf8');
const guides = sections();
const script = fileURLToPath(new URL('../skills/polishup/scripts/guides.mjs', import.meta.url));
const cli = fileURLToPath(new URL('../cli/index.mjs', import.meta.url));
function run(path, args, status = 0) {
  const child = spawnSync(process.execPath, [path, ...args, '--json'], { encoding: 'utf8', windowsHide: true });
  assert.equal(child.status, status, child.stderr || child.stdout);
  return JSON.parse(child.stdout);
}

test('a product can combine the actual decision rows without rereading overlapping sections', () => {
  const rows = skill.split(/\r?\n/).filter(line => line.startsWith('|')).slice(2);
  const required = match => {
    const row = rows.find(line => match.test(line.split('|')[1]));
    return [...row.split('|')[2].matchAll(/\]\(([^)]+)\)/g)].map(m => m[1]);
  };
  const ids = [/prose/, /interface behavior/, /layout/, /interactive components/, /debug/].flatMap(required);
  const result = run(cli, ['guide', ...ids]);
  assert.ok(result.guides.length < ids.length);
  assert.deepEqual(result.guides.map(g => g.id), [...new Set(ids)]);
  for (const g of result.guides) assert.equal(g.content, guides.get(g.id).read());
  for (const domain of ['writing', 'code', 'ui-ux']) assert.ok(ids.some(id => id.startsWith('references/' + domain + '/')));
  assert.ok(ids.every(id => !id.includes('live') && !id.includes('motion-design')));
});

test('overlap is based on file and section boundaries, including parents requested last', () => {
  const file = 'references/code/rules.md#';
  const parent = file + 'scope-and-correctness';
  const child = file + 'preserve-correctness';
  const sibling = file + 'anti-slop-checks';
  const intro = file + 'code-rules';
  const other = 'references/writing/rules.md#required';
  const batch = (...ids) => run(script, ['guide', ...ids]).guides.map(item => item.id);
  assert.deepEqual(batch(child, sibling, parent, intro, other, parent), [sibling, parent, intro, other]);
  assert.deepEqual(batch(parent, child), [parent]);
  assert.deepEqual(batch(child, child), [child]);
  const single = run(cli, ['guide', child]);
  assert.equal(single.content, guides.get(child).read());
  assert.ok(!('guides' in single));
  for (const args of [['guide', child, '../package.json'], ['guide', parent, file + 'unknown'],
    ['guide', ...Array(17).fill(parent)], ['search', 'product', 'context']]) {
    const fail = run(script, args, 2);
    assert.equal(fail.status, 'error');
    assert.ok(!('guides' in fail || 'content' in fail));
  }
});

test('combined work stays optional, reachable without scripts and separate from specialist defaults', () => {
  for (const id of ['workflow.md#coordinate-a-product-change', 'workflow.md#resolve-open-scope']) {
    assert.ok(skill.includes('](references/' + id + ')'));
  }
  for (const [id, guide] of guides) {
    assert.ok(guide.read().trim().includes('\n'), 'Empty search result: ' + id);
  }
  for (const [id, ...queries] of [
    ['workflow.md#coordinate-a-product-change', 'cross domain', 'lintas domain', 'product development'],
    ['workflow.md#resolve-open-scope', 'ambiguous request', 'perbaiki produk'],
    ['workflow.md#share-work-and-verify-the-result', 'parallel tasks', 'bagi tugas'],
    ['tools.md#reuse-project-context', 'shared context', 'konteks bersama'],
  ]) {
    for (const q of queries) assert.equal(run(script, ['search', q]).results[0]?.id, 'references/' + id, q);
  }
});
