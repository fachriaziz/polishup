// Run with node --test evals/engineering/changes.test.mjs.
// These compare executable examples, not model output or skill activation.
// To evaluate another solution, replace candidate.mjs in a scratch copy.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { form, importRows } from '../fixtures/guard.mjs';
import { visible } from '../fixtures/legacy.mjs';
import { checkout } from '../fixtures/retry.mjs';
import { panel, receipt } from './baseline.mjs';
import * as candidate from './candidate.mjs';

test('removing an async boundary can turn a rejection into a synchronous throw', async () => {
  const failure = Error('configuration missing');
  const service = () => { throw failure; };
  const original = async () => await service();
  const shortened = () => service();
  const preserved = async () => service();
  await assert.rejects(original(), error => error === failure);
  assert.throws(shortened, error => error === failure);
  await assert.rejects(preserved(), error => error === failure);
});

test('legacy rows default to enabled without overriding an explicit false', () => {
  const rows = [{}, { enabled: false }, { enabled: true }];
  assert.deepEqual(visible(rows), rows);
  assert.deepEqual(candidate.visible(rows), [rows[0], rows[2]]);
  assert.equal(candidate.active(rows[0]), true);
  assert.equal(candidate.active(rows[1]), false);
});

test('a failed delivery reuses the original reservation', async () => {
  async function trace(run) {
    let reservations = 0;
    const sent = [];
    const result = await run(async () => ++reservations, async token => {
      sent.push(token);
      if (sent.length === 1) throw Error('not delivered');
      return 'delivered';
    });
    return { reservations, sent, result };
  }
  assert.deepEqual(await trace(checkout), { reservations: 2, sent: [1, 2], result: 'delivered' });
  assert.deepEqual(await trace(candidate.checkout), { reservations: 1, sent: [1, 1], result: 'delivered' });
});

test('retry only once, propagate the final error and never retry a reservation', async () => {
  let attempts = 0;
  const failure = Error('out of stock');
  await assert.rejects(candidate.checkout(async () => {
    attempts++;
    throw failure;
  }, assert.fail), error => error === failure);
  assert.equal(attempts, 1);

  const sent = [];
  const offline = Error('still offline');
  await assert.rejects(candidate.checkout(async () => 'held', async token => {
    sent.push(token);
    throw sent.length === 1 ? Error('offline') : offline;
  }), error => error === offline);
  assert.deepEqual(sent, ['held', 'held']);
  const delivered = [];
  assert.equal(await candidate.checkout(async () => 'ok', async token => {
    delivered.push(token);
    return token;
  }), 'ok');
  assert.deepEqual(delivered, ['ok']);
});

test('a slow reply cannot overwrite a newer result, even across separate panels', async () => {
  async function replay(create) {
    const shown = [];
    const refresh = create(value => shown.push(value));
    const other = create(value => shown.push(value));
    const slow = Promise.withResolvers();
    const fast = Promise.withResolvers();
    const first = refresh(slow.promise);
    const second = refresh(fast.promise);
    await other(Promise.resolve('independent'));
    fast.resolve('fresh');
    await second;
    slow.resolve('stale');
    await first;
    return shown;
  }
  assert.deepEqual(await replay(panel), ['independent', 'fresh', 'stale']);
  assert.deepEqual(await replay(candidate.panel), ['independent', 'fresh']);
});

test('a failed refresh still supersedes earlier requests and reports the original error', async () => {
  const shown = [];
  const refresh = candidate.panel(value => shown.push(value));
  const slow = Promise.withResolvers();
  const first = refresh(slow.promise);
  const failure = Error('offline');
  await assert.rejects(refresh(Promise.reject(failure)), error => error === failure);
  slow.resolve('stale');
  await first;
  assert.deepEqual(shown, []);
});

const prices = [{ sku: 'a', cents: 30 }, { sku: 'b', cents: 0 }, { sku: 'a', cents: 50 }];
const order = [{ sku: 'b', count: 1 }, { sku: 'a', count: 2 }, { sku: 'a', count: 1 }];
const incomplete = [...order, { sku: 'c', count: 1 }];

test('the new quote boundary returns numeric line totals in order', () => {
  assert.deepEqual(candidate.quote(incomplete, prices), [
    { sku: 'b', count: 1, cents: 0 },
    { sku: 'a', count: 2, cents: 60 },
    { sku: 'a', count: 1, cents: 30 },
    { sku: 'c', count: 1, cents: null },
  ]);
});

test('consolidating the receipt branches preserves every legacy line', () => {
  const expected = ['b x 1: 0 cents', 'a x 2: 60 cents', 'a x 1: 30 cents', 'c x 1: unavailable'];
  assert.deepEqual(receipt(incomplete, prices), expected);
  assert.deepEqual(candidate.receipt(incomplete, prices), expected);
  assert.deepEqual(candidate.receipt([], prices), []);
});

test('the new total distinguishes free, missing and empty orders', () => {
  assert.equal(candidate.total(candidate.quote(order, prices)), 90);
  assert.equal(candidate.total(candidate.quote(incomplete, prices)), null);
  assert.equal(candidate.total(candidate.quote([order[0]], prices)), 0);
  assert.equal(candidate.total([]), 0);
});

test('batch receipts avoid a full catalog scan per line', t => {
  // Count catalog key reads only. The local index uses extra memory, and
  // a single early hit can cost less with the original linear search.
  function measure(render, size) {
    let reads = 0;
    const catalog = Array.from({ length: size }, (_, index) => ({
      get sku() { reads++; return String(index); },
      cents: index,
    }));
    const lines = Array.from({ length: size }, () => ({ sku: String(size - 1), count: 1 }));
    const output = render(lines, catalog);
    return { reads, output };
  }
  for (const size of [32, 128]) {
    const before = measure(receipt, size);
    const after = measure(candidate.receipt, size);
    assert.deepEqual(after.output, before.output);
    assert.equal(before.reads, size ** 2);
    assert.ok(after.reads <= 2 * size);
    t.diagnostic(`${size} lines, ${size} prices, last match: ${before.reads} -> ${after.reads} SKU reads`);
  }
});

test('leave the save guard intact because imports bypass the form', () => {
  const writes = [];
  const write = name => writes.push(name);
  form('  ', write);
  assert.throws(() => importRows([{ name: '  ' }], write), /empty/);
  assert.deepEqual(writes, []);
  importRows([{ name: 'blue' }], write);
  assert.deepEqual(writes, ['blue']);
});
