// Optional browser fixture. Pass an isolated React dependency directory and, if needed, a Chromium executable.
// Design contract: centered 640px panel with >=16px gutters, inline at >=480px, stacked below.
// Filtering must reflect changed props, preserve keyboard focus and expose an empty state.
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';

const [, , modules, executablePath, captureDirectory] = process.argv;
if (!modules) throw new Error('Pass the path to an isolated node_modules containing react and react-dom.');

const browser = await chromium.launch({ executablePath });
try {
  console.log('Chromium', browser.version());
  for (const revised of [false, true]) {
    const result = await build({
      bundle: true, write: false, minify: true,
      stdin: { loader: 'jsx', resolveDir: resolve(modules, '..'), contents: `
        import React, { useState } from 'react';
        import { createRoot } from 'react-dom/client';
        function Panel({ names }) {
          const [term, setTerm] = useState('');
          const filter = q => names.filter(name => name.includes(q));
          ${revised ? 'const rows = filter(term);' : 'const [rows, setRows] = useState(names);'}
          return <main data-first={names[0]}>
            <label>Filter <input type="search" value={term} onChange={e => {
              setTerm(e.target.value);
              ${revised ? '' : 'setRows(filter(e.target.value));'}
            }}/></label>
            <output>{rows.join(', ') || 'No matches'}</output>
          </main>;
        }
        const root = createRoot(document.getElementById('app'));
        window.show = names => root.render(<Panel names={names}/>);
        window.show(['red', 'green']);
      ` },
    });
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', err => errors.push(err));
    await page.setContent(`<!doctype html><style>
      body { margin: 0; padding: 16px; font: 16px system-ui }
      main { display: flex; gap: 16px; margin: auto; width: 640px; align-items: baseline }
      label { flex: none }
      input { font: inherit; width: 150px }
      ${revised ? 'main { max-width: 100% } output { overflow-wrap: anywhere } @media(max-width:479px){main{flex-direction:column}}' : ''}
    </style><div id="app"></div>`);
    await page.addScriptTag({ content: result.outputFiles[0].text });
    const field = page.getByRole('searchbox', { name: 'Filter' });
    await field.waitFor({ timeout: 5000 });
    await page.keyboard.press('Tab');
    assert.ok(await field.evaluate(el => el.matches(':focus-visible')));
    await page.keyboard.type('red');
    const output = page.locator('output');
    await page.getByText('red', { exact: true }).waitFor({ timeout: 3000 });
    await page.evaluate(() => window.show(['green', 'blue']));
    // Check the real render after the prop change by observing an independent commit marker.
    await page.locator('main[data-first="green"]').waitFor({ timeout: 3000 });
    const changed = await output.textContent();
    assert.equal(changed, revised ? 'No matches' : 'red');
    assert.ok(await field.evaluate(el => el === document.activeElement));
    await field.fill('');
    await page.getByText('green, blue', { exact: true }).waitFor({ timeout: 3000 });
    const overflow = [];
    for (const width of [320, 479, 480, 768, 1280]) {
      await page.setViewportSize({ width, height: 600 });
      const box = await page.locator('main').boundingBox();
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) overflow.push(width);
      if (captureDirectory && [320, 768].includes(width)) {
        await page.screenshot({ path: resolve(captureDirectory, (revised ? 'after' : 'before') + width + '.png'),
          clip: { x: 0, y: 0, width, height: 125 } });
      }
      if (revised) {
        assert.equal(box.width, Math.min(640, width - 32));
        assert.equal(box.x, (width - box.width) / 2);
        const label = await page.locator('label').boundingBox();
        const status = await output.boundingBox();
        assert.equal(status.y >= label.y + label.height + 16, width < 480);
      }
    }
    assert.deepEqual(overflow, revised ? [] : [320, 479, 480]);
    if (revised) {
      await page.evaluate(() => window.show(['x'.repeat(120)]));
      await page.getByText('x'.repeat(120), { exact: true }).waitFor({ timeout: 3000 });
      for (const width of [320, 480]) {
        await page.setViewportSize({ width, height: 600 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      }
    }
    assert.deepEqual(errors, []);
    console.log(revised ? 'Revised' : 'Baseline', { changed, overflow });
    await page.close();
  }
} finally {
  await browser.close();
}
