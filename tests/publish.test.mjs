import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decide, readRegistry, verify } from '../scripts/release-policy.mjs';

const registry = {
  name: 'polishup-cli',
  'dist-tags': { latest: '0.9.9' },
  versions: { '0.9.9': {}, '0.11.0-beta.1': {} },
};

test('publication is monotonic and repeatable even when older runs finish last', () => {
  assert.equal(decide(registry, '0.10.0', 'latest'), 'publish');
  assert.equal(decide(registry, '0.9.9', 'latest'), 'skip');
  assert.equal(decide(registry, '0.8.0', 'backfill'), 'publish');
  assert.throws(() => decide(registry, '0.8.0', 'latest'));
  assert.throws(() => decide(registry, '0.10.0', 'backfill'));
  const ahead = { ...registry, versions: { ...registry.versions, '0.11.0': {} } };
  assert.throws(() => decide(ahead, '0.10.0', 'latest'));
  assert.throws(() => decide(ahead, '0.11.0', 'latest'), /tag/);
  assert.throws(() => decide(registry, '0.9.9', 'backfill'), /tag/);
  const backfilled = { ...registry, versions: { ...registry.versions, '0.8.0': {} },
    'dist-tags': { latest: '0.9.9', backfill: '0.8.0' } };
  assert.equal(decide(backfilled, '0.8.0', 'backfill'), 'skip');
  assert.throws(() => decide(backfilled, '0.9.9', 'backfill'), /tag/);
});

test('invalid releases and registry responses fail closed', async () => {
  for (const version of ['0.1', '1.0.0-rc.1', '01.2.3']) assert.throws(() => decide(registry, version, 'latest'));
  assert.throws(() => decide(registry, '1.0.0', 'other'));
  for (const invalid of [{}, { ...registry, name: 'other' }, { ...registry, versions: {} }]) {
    assert.throws(() => decide(invalid, '1.0.0', 'latest'));
  }
  for (const status of [403, 404, 500]) {
    await assert.rejects(readRegistry(async () => new Response('', { status })));
  }
});

test('verification waits for the selected tag and bounds retries', async () => {
  const updated = { ...registry, 'dist-tags': { latest: '0.10.0' }, versions: { ...registry.versions, '0.10.0': {} } };
  await verify('0.10.0', 'latest', async () => updated, () => assert.fail('Unexpected delay'));

  let elapsed = 0;
  const wait = ms => {
    assert.ok(ms > 0 && ms <= 30_000);
    elapsed += ms;
  };
  await verify('0.10.0', 'latest', async () => elapsed < 300_000 ? registry : updated, wait);
  assert.ok(elapsed >= 300_000 && elapsed < 330_000);

  elapsed = 0;
  await assert.rejects(verify('0.10.0', 'latest', async () => registry, wait), /tag latest.*0\.10\.0/);
  assert.equal(elapsed, 600_000);
  await assert.rejects(verify('0.10.0', 'latest', async () => { throw new Error('offline'); }, () => assert.fail()), /offline/);
});
