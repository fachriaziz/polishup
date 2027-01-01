import assert from 'node:assert/strict';
import { measure } from './checkout.mjs';

export async function exercise(page, url, token) {
  const request = (path, headers) => fetch(url + path, {
    method: 'POST', headers: { authorization: 'Bearer ' + token, ...headers },
  });
  const pay = page.getByRole('button', { name: 'Bayar dengan saldo dompet digital', exact: true });
  assert.equal(await pay.count(), 2);
  await page.evaluate(() => {
    window.charges = 0;
    window.charge = () => { window.charges++; };
  });
  const button = name => page.getByRole('button', { name, exact: true });
  const gaps = async () => {
    const { payment, comparison } = await measure(page);
    return [payment.gap, comparison.gap];
  };
  const pick = async (region, n) => {
    await button('Select').click();
    await page.locator('#' + region + ' button').click();
    await page.getByRole('slider').press('Home');
    for (let i = 0; i < n; i++) await page.getByRole('slider').press('ArrowRight');
  };

  assert.deepEqual(await gaps(), [18, 18]);
  await pick('comparison', 8);
  assert.deepEqual(await gaps(), [18, 8]);
  const box = await page.getByRole('slider').boundingBox();
  await page.mouse.move(box.x + 20, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + 75, box.y + box.height / 2, { steps: 8 });
  await page.mouse.up();
  const dragged = await gaps();
  assert.ok(dragged[1] > 8);
  await button('Undo').click();
  assert.deepEqual(await gaps(), [18, 8]);
  await button('Redo').click();
  assert.deepEqual(await gaps(), dragged);
  await button('Undo').click();
  await page.getByRole('slider').press('ArrowRight');
  assert.equal(await button('Redo').isDisabled(), true);
  await button('Discard').click();
  assert.deepEqual(await gaps(), [18, 18]);
  assert.equal(await button('Undo').isDisabled(), true);
  await pick('payment', 12);
  assert.deepEqual(await gaps(), [12, 18]);
  assert.equal(await page.evaluate(() => window.charges), 0);
  assert.equal(await page.evaluate(() => window.submitDraft('payment', 49)), false);
  assert.equal(await page.evaluate(() => window.submitDraft('approve', 12)), false);
  assert.equal(await page.evaluate(async () => {
    const frame = document.createElement('iframe');
    document.body.append(frame);
    try { return await frame.contentWindow.submitDraft('payment', 12); }
    finally { frame.remove(); }
  }), false);
  assert.equal((await fetch(url + 'approve', { method: 'POST', headers: { origin: url } })).status, 403);
  const pending = request('wait');
  await page.getByText('Agent listening').waitFor();
  await button('Send draft').click();
  const response = await pending;
  assert.equal(response.status, 200);
  const first = (await response.text()).match(/^Draft ([\da-f-]{36})\n/);
  assert.ok(first);
  await page.getByText('Agent paused').waitFor();
  await page.getByRole('slider').press('ArrowRight');
  assert.equal((await request('approve', { 'draft-id': first[1] })).status, 409);
  await page.getByRole('slider').press('ArrowLeft');
  await button('Send draft').click();
  await button('Queued').waitFor();
  console.log('PASS: isolated gap, drag undo/redo, branch reset, discard, no payment, rejected stale draft');
}
