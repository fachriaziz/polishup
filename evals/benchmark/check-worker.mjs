// Run only on inspected local candidates. Use a separate process per submission.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
if (!process.argv[2]) throw Error('Pass the path to the candidate worker.mjs');
const { createSearch } = await import(pathToFileURL(resolve(process.argv[2])));

function panel() {
  const requests = [], shown = [], activity = [];
  const search = createSearch(term => {
    const req = Promise.withResolvers();
    requests.push({ ...req, term });
    return req.promise;
  }, value => shown.push(value), state => activity.push(state));
  return { requests, shown, activity, search };
}

test('a false result is displayed and returned', async () => {
  const p = panel();
  const result = p.search('x');
  assert.equal(p.activity.at(-1), true);
  p.requests[0].resolve(false);
  assert.equal(await result, false);
  assert.deepEqual(p.shown, [false]);
  assert.equal(p.activity.at(-1), false);
});

for (const first of [0, 1]) for (const failed of [-1, 0, 1]) {
  test(`settle ${first} first, reject ${failed < 0 ? 'neither' : failed}`, async () => {
    const p = panel();
    const pending = [p.search('same'), p.search('same')];
    const other = panel();
    const independent = other.search('same');
    other.requests[0].resolve('other');
    assert.equal(await independent, 'other');
    assert.deepEqual(other.shown, ['other']);
    const reason = Error('offline');
    for (const index of [first, 1 - first]) {
      if (index === failed) {
        p.requests[index].reject(reason);
        await assert.rejects(pending[index], err => err === reason);
      } else {
        const value = { index };
        p.requests[index].resolve(value);
        assert.equal(await pending[index], value);
      }
      if (index === first) assert.equal(p.activity.at(-1), first === 0);
    }
    assert.deepEqual(p.shown, failed === 1 ? [] : [{ index: 1 }]);
    assert.equal(p.activity.at(-1), false);
  });
}

test('a synchronous failure returns the original rejection and releases busy', async () => {
  const failure = Error('unavailable');
  const states = [];
  const search = createSearch(() => { throw failure; }, assert.fail, value => states.push(value));
  await assert.rejects(search('a'), err => err === failure);
  assert.deepEqual(states, [true, false]);
});
