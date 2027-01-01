// Optional, repository-only browser probe. Run only with the trusted synthetic fixture.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { chromium } = require('playwright-core');

const original = fs.readFileSync(path.join(__dirname, 'fixtures/checkout.html'), 'utf8');
const faults = {
  pending: ["'Memproses pembayaran'", "'Pembayaran berhasil'"],
  clipping: ['</style>', '@media (max-width: 480px) { .actions button { width: 480px } } </style>'],
  duplicate: ['window.charge(key)', 'window.charge(pay.textContent)'],
  shared: ['</style>', 'button { visibility: hidden } #payment button { visibility: visible } </style>'],
};

async function observe(browser, html, width) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, offline: true });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(3000);
    const effects = new Set();
    const failures = [];
    let requests = 0;
    const first = Promise.withResolvers();
    const committed = Promise.withResolvers();
    await page.exposeFunction('charge', key => {
      effects.add(key);
      if (++requests === 1) {
        committed.resolve();
        return first.promise;
      }
    });
    await page.setContent(html);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const pay = page.getByRole('button', { name: 'Bayar dengan saldo dompet digital' });
    const status = page.getByRole('status');
    assert.ok(await page.getByText('Total Rp185.000', { exact: true }).isVisible());
    const clipped = await pay.evaluate(button => {
      const bounds = button.getBoundingClientRect();
      const parent = button.parentElement;
      return getComputedStyle(parent).overflowX === 'hidden' &&
        bounds.right > parent.getBoundingClientRect().right + 1;
    });
    if (clipped) failures.push('clipping');
    await page.keyboard.press('Tab');
    assert.ok(await pay.evaluate(button => button === document.activeElement));
    await page.keyboard.press('Enter');
    await committed.promise;
    assert.ok(await pay.isDisabled());
    if (await status.innerText() !== 'Memproses pembayaran') failures.push('pending');
    first.reject(new Error('Confirmation lost'));
    const retry = page.getByRole('button', { name: 'Coba lagi' });
    await retry.waitFor();
    assert.equal(await status.innerText(), 'Belum ada konfirmasi pembayaran');
    await retry.press('Enter');
    await page.getByText('Pembayaran berhasil', { exact: true }).waitFor();
    assert.equal(requests, 2);
    if (effects.size !== 1) failures.push('duplicate');

    const history = await context.newPage();
    await history.goto('about:blank#history');
    await history.setContent(html);
    assert.ok(await history.locator('#history').isVisible());
    if (!await history.getByRole('button', { name: 'Kembali ke pembayaran' }).isVisible()) failures.push('shared');
    return failures;
  } finally {
    await context.close();
  }
}

test('checkout controls and isolated faults', { timeout: 30000 }, async t => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  t.after(() => browser.close());
  await t.test('a wrapping change can precede visible overflow on a longer identifier', async () => {
    const { observe, compare } = await import('../skills/polishup/scripts/layout.mjs');
    const page = await browser.newPage({ offline: true, viewport: { width: 320, height: 560 } });
    try {
      await page.setContent('<div style="font:16px monospace;width:130px;overflow:hidden">S-42</div>');
      const id = page.locator('div');
      const capture = async revision => {
        await page.evaluate(() => document.fonts.ready.then(() => true));
        return observe(id, { target: 'shipment.id', state: 'open', theme: 'light', locale: 'en',
          content: 'identifier', zoom: 1, revision, styles: true });
      };
      for (const long of [false, true]) {
        if (long) await id.evaluate(el => { el.textContent = 'SHIPMENT20268810097770234209'; });
        const originalStyle = await page.addStyleTag({ content: 'div { overflow-wrap: anywhere }' });
        const base = await capture('base');
        await originalStyle.evaluate(el => el.remove());
        const result = compare(base, await capture('candidate'));
        assert.deepEqual(result.styleChanges, [{ property: 'overflowWrap', before: 'anywhere', after: 'normal' }]);
        assert.equal(result.changes.some(c => c.metric === 'overflowX' && c.trend === 'introduced'), long);
        if (!long) assert.deepEqual(result.changes, []);
      }
    } finally {
      await page.close();
    }
  });
  await t.test('layout comparison separates ancestor clipping from label overflow and scrolling', async () => {
    const { measure, compare, observe: capture } = await import('../skills/polishup/scripts/layout.mjs');
    const page = await browser.newPage({ offline: true });
    try {
      const pay = page.locator('#payment').getByRole('button');
      const metadata = { target: 'checkout.primary', state: 'idle',
        theme: 'light', locale: 'id', content: 'long', zoom: 1, variant: 'regular', styles: true };
      async function snapshot(html, revision) {
        await page.setContent(html);
        await page.evaluate(() => document.fonts.ready.then(() => true));
        return capture(pay, { ...metadata, revision });
      }
      const faulty = original.replace(...faults.clipping);
      for (const width of [390, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        const before = await snapshot(faulty, 'base');
        const after = await snapshot(original, 'fixed');
        const report = compare(before, after);
        assert.equal(report.status, 'comparable', JSON.stringify(report));
        assert.equal(before.measurement.metrics.overflowX, 0);
        if (width === 390) {
          assert.deepEqual(report.constraints.before.X, { depth: 1, mode: 'hidden' });
          assert.deepEqual(report.changes.find(c => c.metric === 'overhangX'),
            { metric: 'overhangX', before: 138, after: 0, trend: 'cleared' });
          assert.deepEqual(report.remaining, {});
          const scroll = await snapshot(faulty.replace('overflow: hidden', 'overflow: auto'), 'scroll');
          assert.equal(compare(before, scroll).constraints.after.X.mode, 'auto');
        } else assert.deepEqual(report.changes, []);
      }
      const base = await snapshot(original, 'base');
      const override = await snapshot(original.replace('</style>', 'button{padding-left:18px;font-weight:700}</style>'), 'override');
      const changes = compare(base, override).styleChanges;
      assert.deepEqual(changes.find(c => c.property === 'paddingLeft'),
        { property: 'paddingLeft', before: '16px', after: '18px' });
      assert.ok(changes.some(c => c.property === 'fontWeight' && c.after === '700'));
      assert.deepEqual(compare(base, { ...override, variant: 'dense' }).mismatch, ['variant']);
      assert.deepEqual(await page.locator('button').evaluateAll(measure), { unavailable: 'ambiguous' });
      await page.setContent('<main><button>Other</button><div id="payment"><button>Pay</button></div></main>');
      assert.equal((await capture(pay, metadata)).measurement.unavailable, undefined);
      await page.setContent('<main><button>Other</button></main>');
      assert.deepEqual(await pay.evaluateAll(measure), { unavailable: 'missing' });
    } finally {
      await page.close();
    }
  });
  await t.test('the same retry screen can follow either a committed or an uncommitted request', async () => {
    const outcomes = [];
    for (const commit of [false, true]) {
      const page = await browser.newPage({ offline: true });
      try {
        const ledger = [];
        await page.exposeFunction('charge', key => {
          if (commit) ledger.push(key);
          throw new Error('Connection lost');
        });
        await page.setContent(original);
        await page.getByRole('button', { name: 'Bayar dengan saldo dompet digital' }).click();
        await page.getByRole('button', { name: 'Coba lagi' }).waitFor();
        const feedback = await page.getByRole('status').innerText();
        outcomes.push({ feedback, ledger });
      } finally {
        await page.close();
      }
    }
    assert.equal(outcomes[0].feedback, 'Belum ada konfirmasi pembayaran');
    assert.equal(outcomes[1].feedback, outcomes[0].feedback);
    assert.deepEqual(outcomes[0].ledger, []);
    assert.deepEqual(outcomes[1].ledger, ['order-418']);
  });
  await t.test('palette previews fit long role names without hiding them', async () => {
    const { generatePalette, createPreview } = await import('../cli/palette.mjs');
    const foreground = 'checkout.' + 'primary.'.repeat(12) + 'foreground';
    const roles = { [foreground]: { color: '#fff', locked: true }, brand: { color: '#bbb' } };
    const pairs = [{ foreground, background: 'brand', minimum: 4.5, sample: 'تحقق من حالة الدفع' }];
    const page = await browser.newPage({ offline: true });
    try {
      await page.setContent(createPreview(generatePalette({ roles, pairs }), pairs));
      assert.ok(await page.getByText(foreground, { exact: true }).isVisible());
      const samples = page.getByText(pairs[0].sample, { exact: true });
      assert.equal(await samples.count(), 2);
      assert.equal(await samples.first().evaluate(el => getComputedStyle(el).direction), 'rtl');
      for (const width of [320, 390, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        const [first, second] = await samples.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().left));
        assert.equal(first === second, width < 600);
      }
    } finally {
      await page.close();
    }
  });
  await t.test('feedback follows a named instance and stops on stale or duplicate matches', async () => {
    const { inspectSelection, compare } = await import('../skills/polishup/scripts/layout.mjs');
    const page = await browser.newPage({ offline: true });
    try {
      const row = (name, width) => `<section aria-label="${name}"><button style="width:${width}px">Retry</button></section>`;
      const chosen = row('Private A', 142), other = row('Private B', 200);
      const hint = { within: { role: 'region', name: 'Private A' }, role: 'button', name: 'Retry' };
      async function inspect(html, revision) {
        await page.setContent(html);
        await page.evaluate(() => document.fonts.ready.then(() => true));
        const result = await inspectSelection(page, hint, { target: 'item.retry', state: 'failed',
          content: 'short', theme: 'light', locale: 'en', zoom: 1, revision });
        assert.doesNotMatch(JSON.stringify(result), /Private|Retry/);
        assert.equal(result.contrast, undefined);
        return result.snapshot;
      }
      const base = await inspect(chosen + other, 'base');
      const sorted = await inspect(other + chosen, 'sorted');
      assert.equal(sorted.measurement.metrics.width, 142);
      assert.deepEqual(compare(base, sorted).changes, []);
      assert.equal((await inspect(other, 'removed')).measurement.unavailable, 'missing');
      assert.equal((await inspect(chosen + chosen, 'duplicate')).measurement.unavailable, 'ambiguous');
      assert.equal((await inspect(chosen.replace('Retry', 'Retry all'), 'renamed')).measurement.unavailable, 'missing');
    } finally {
      await page.close();
    }
  });
  await t.test('resolved component colors retain a failure confined to one theme', async () => {
    const { inspectSelection } = await import('../skills/polishup/scripts/layout.mjs');
    const page = await browser.newPage({ offline: true });
    try {
      await page.setContent(original);
      await page.addStyleTag({ content: `
        :root { --brand: #145538; --action: var(--brand) }
        @media (prefers-color-scheme: dark) { :root { --brand: #bbb } }
        button { background: var(--action) }
      ` });
      const hint = { role: 'button', name: 'Bayar dengan saldo dompet digital' };
      const inspect = theme => inspectSelection(page, hint, { theme, target: 'checkout.primary',
        state: 'idle', content: 'long', locale: 'id', revision: 'base', zoom: 1, styles: true, contrastMinimum: 4.5 });
      for (const mode of ['light', 'dark']) {
        await page.emulateMedia({ colorScheme: mode });
        const { snapshot, contrast } = await inspect(mode);
        assert.equal(contrast.result, mode === 'light' ? 'pass' : 'fail');
        assert.equal(snapshot.measurement.styles.paddingLeft, '16px');
        assert.ok(!('pair' in snapshot.measurement));
      }
      for (const css of ['button { background:linear-gradient(white,black) }',
        'button { background:transparent }', 'main { opacity:0.7 }',
        'button { box-shadow: inset 0 0 0 100px white }', 'main { mask-image: linear-gradient(black, transparent) }']) {
        const style = await page.addStyleTag({ content: css });
        assert.equal((await inspect('dark')).contrast.result, 'incomplete');
        await style.evaluate(el => el.remove());
      }
    } finally {
      await page.close();
    }
  });
  for (const width of [390, 1280]) {
    await t.test('control ' + width, async () => assert.deepEqual(await observe(browser, original, width), []));
    for (const [fault, [from, to]] of Object.entries(faults)) {
      await t.test(fault + ' ' + width, async () => {
        const html = original.replace(from, to);
        assert.notEqual(html, original);
        const expected = fault === 'clipping' && width > 480 ? [] : [fault];
        assert.deepEqual(await observe(browser, html, width), expected);
      });
    }
  }
});
