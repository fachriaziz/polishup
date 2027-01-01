// Inspect the candidate first. Open only trusted, standalone local trial pages.
import { chromium } from 'playwright-core';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const folders = process.argv.slice(2);
if (!folders.length) throw Error('Pass candidate directories');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  for (const folder of folders) {
    for (const width of [320, 390, 768, 1280]) {
      const page = await browser.newPage({ offline: true, viewport: { width, height: 850 } });
      const issues = [];
      const record = (ok, message) => { if (!ok) issues.push(message); };
      page.on('pageerror', error => issues.push(error.message));
      const url = pathToFileURL(resolve(folder, 'index.html')).href;
      await page.route('**/*', route => {
        if (route.request().url() === url) return route.continue();
        issues.push('External request');
        return route.abort();
      });
      page.setDefaultTimeout(2500);
      try {
        await page.goto(url);
        await page.evaluate(() => document.fonts.ready);
        const option = name => page.getByRole('button', { name, exact: true })
          .or(page.getByRole('radio', { name, exact: true })).or(page.getByRole('tab', { name, exact: true }));
        const all = option('Semua'), open = option('Tersedia');
        const radio = await open.evaluate(el => el.type === 'radio' || el.getAttribute('role') === 'radio');
        const active = el => el.evaluate(node => node.checked === true ||
          ['aria-pressed', 'aria-checked', 'aria-selected'].some(key => node.getAttribute(key) === 'true'));
        async function check(filtered) {
          const text = (await page.locator('body').innerText()).replace(/\s+/g, ' ').toLowerCase();
          for (const fragment of ['12 juli', '15 juli', '09.00', '10.00', 'cetak lino', 'monotipe',
            '2 tempat tersisa', '1 tempat tersisa']) record(text.includes(fragment), fragment);
          for (const fragment of ['sablon', '13 juli', '13.30', 'penuh']) record(text.includes(fragment) !== filtered, fragment);
          record((await active(open)) === filtered && (await active(all)) !== filtered, 'active state');
          const status = await page.getByRole('status').innerText();
          record(status.includes(filtered ? '2' : '3'), 'count');
          record(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'overflow');
        }
        await check(false);
        if ([390, 1280].includes(width)) await page.screenshot({ path: join(folder, width + '.png'), fullPage: true });
        await page.keyboard.press('Tab');
        record(await all.evaluate(el => el === document.activeElement), 'initial focus');
        if (radio) await page.keyboard.press('ArrowRight');
        else {
          await page.keyboard.press('Tab');
          await page.keyboard.press('Enter');
        }
        record(await open.evaluate(el => el === document.activeElement), 'keyboard');
        await check(true);
        // A custom radio can overlay its caption with the native input.
        // Send a real pointer event to the visible label and check the outcome.
        const label = page.locator('label').filter({ has: all });
        const target = await label.count() === 1 ? label : all;
        await target.scrollIntoViewIfNeeded();
        const box = await target.boundingBox();
        assert.ok(box, 'Missing filter surface');
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        await check(false);
        assert.equal(await page.getByRole('button', { name: /daftar/i }).count(), 0);
      } catch (error) {
        issues.push(error.message.split('\n')[0]);
      } finally {
        await page.close();
      }
      console.log(JSON.stringify({ folder, width, issues: [...new Set(issues)] }));
      if (issues.length) process.exitCode = 1;
    }
  }
} finally {
  await browser.close();
}
