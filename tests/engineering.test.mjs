import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { sections } from '../skills/polishup/scripts/guides.mjs';

test('engineering routes work without search and keep examples out of the common path', () => {
  const guides = sections();
  const read = id => guides.get('references/code/' + id).read();
  const core = read('rules.md#scope-and-correctness');
  const index = read('index.md#code-references');
  for (const [id, guide] of guides) {
    if (id.startsWith('references/code/')) {
      assert.ok(guide.read().trim().includes('\n'), 'Empty guide result for ' + id);
    }
  }
  for (const id of ['workflows.md#choose-the-depth', 'verification.md#test-strategy']) {
    assert.ok(core.includes('](' + id + ')'));
    assert.ok(!core.includes(read(id)));
  }
  assert.ok(index.includes('](patterns.md#inspect-a-suspect-pattern)'));
  const short = read('rules.md#anti-slop-checks');
  const seen = new Set();
  for (const group of ['abstraction-and-structure', 'maintenance-and-compatibility',
    'state-and-failure-handling', 'weak-tests-and-evidence']) {
    const id = 'patterns.md#' + group;
    assert.ok(short.includes('](' + id + ')'));
    const rows = read(id).split('\n').filter(line => line.startsWith('|')).slice(2);
    assert.ok(rows.length, group);
    for (const row of rows) {
      const cells = row.split('|').slice(1, -1).map(cell => cell.trim());
      assert.equal(cells.length, 7, row);
      assert.ok(cells.every(Boolean), row);
      assert.ok(!seen.has(cells[0]), cells[0]);
      seen.add(cells[0]);
      assert.match(cells.at(-1), /\]\(.+\)/);
    }
  }
  for (const pattern of ['Unsafe simplification', 'Hallucinated API', 'Generic errors',
    'Premature abstraction', 'Stale completion', 'Tautological test']) assert.ok(seen.has(pattern), pattern);
});

test('specific engineering decisions resolve in English and Indonesian', () => {
  const script = fileURLToPath(new URL('../skills/polishup/scripts/guides.mjs', import.meta.url));
  for (const [id, ...queries] of [
    ['workflows.md#technical-debt', 'technical debt', 'utang teknis'],
    ['workflows.md#architecture-review', 'architecture review', 'arsitektur kode'],
    ['workflows.md#new-project', 'new project', 'proyek baru'],
    ['workflows.md#feature-development', 'new feature', 'fitur baru'],
    ['review.md#systematic-debugging', 'systematic debugging', 'debug sistematis'],
    ['verification.md#test-strategy', 'TDD', 'strategi pengujian'],
    ['verification.md#performance-profiling', 'performance profiling', 'profiling performa'],
    ['verification.md#framework-research', 'framework research', 'riset framework'],
    ['verification.md#static-analysis-and-tooling', 'type checking', 'analisis statis'],
    ['verification.md#async-cancellation-and-concurrency', 'async cancellation', 'konkurensi'],
    ['verification.md#secure-development', 'secure development', 'keamanan kode'],
    ['patterns.md#abstraction-and-structure', 'premature abstraction', 'abstraksi prematur'],
    ['patterns.md#weak-tests-and-evidence', 'weak tests', 'pengujian lemah'],
  ]) {
    for (const query of queries) {
      const result = spawnSync(process.execPath, [script, 'search', query, '--json'], { encoding: 'utf8', windowsHide: true });
      assert.equal(result.status, 0, result.stderr);
      assert.equal(JSON.parse(result.stdout).results[0]?.id, 'references/code/' + id, query);
    }
  }
});
