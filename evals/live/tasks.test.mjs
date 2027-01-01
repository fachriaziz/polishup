// Deterministic pilot of the task comparison. No model, source edits or billing.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import fs from 'node:fs';
import { createServer } from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import * as playwright from 'playwright-core';
import { launch } from '../../cli/live-runtime.mjs';
import { attach } from '../../cli/live-session.mjs';
import { connectAgent, requestAgent } from '../../cli/live-agent.mjs';

import { checkout as html } from './trial-pages.mjs';

const tasks = [
  {name:'typo',prompt:'Fix Checkuot to Checkout in the page heading.',selector:'h1',
    tab:'Text',field:'Content',value:'Checkout'},
  {name:'repeated',prompt:'Set only the Package B Pay button radius to 12px.',selector:'section:last-child button',
    tab:'Style',field:'Radius px',property:'border-radius',value:'12'},
  {name:'spacing',prompt:'Set only the Package B row gap to 16px.',selector:'section:last-child',
    tab:'Layout',field:'Row gap px',property:'row-gap',value:'16'},
  {name:'mobile',prompt:'Set only the Package B row gap to 12px on mobile. Preserve desktop.',selector:'section:last-child',
    tab:'Layout',field:'Row gap px',property:'row-gap',value:'12',mobile:true}
];

test('task pilot compares reviewed Live intent with four explicit prompt examples', async t => {
  const home = fs.mkdtempSync(path.join(process.platform === 'win32' ? os.tmpdir() : '/tmp','pu-tasks-'));
  fs.mkdirSync(path.join(home,'.polishup','live'),{recursive:true});
  const server = createServer((_,res)=>res.end(html));
  let browser;
  t.after(async ()=>{
    await browser?.close();
    server.close();
    fs.rmSync(home,{recursive:true,force:true});
  });
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  const url = new URL('http://127.0.0.1:'+server.address().port);
  browser = (await launch(playwright,process.env.POLISHUP_TEST_BROWSER)).browser;
  const reference = await browser.newPage();
  const measure = main=>main.evaluate(el=>({
    heading:el.querySelector('h1').textContent,
    gaps:Array.from(el.querySelectorAll('section'),s=>getComputedStyle(s).rowGap),
    corners:Array.from(el.querySelectorAll('button'),b=>getComputedStyle(b).borderRadius)
  }));
  for (const task of tasks) {
    const bridge = {};
    const session = await connectAgent(bridge,home);
    const send = (args,data)=>requestAgent(session.id,args,data,home);
    try {
      const page = bridge.page = await attach(browser,url,bridge);
      page.setDefaultTimeout(5000);
      await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{}}}));
      const root = page.locator('[data-polishup-live]');
      const app = page.frameLocator('#polishup-preview');
      const click = name=>root.getByRole('button',{name,exact:true}).click();
      if (task.mobile) {
        await click('More');
        await root.getByRole('menuitem',{name:'Viewport'}).click();
        await click('Mobile');
        await root.locator('#viewport-size[data-preset=mobile]').waitFor();
      }
      const main = app.locator('main');
      const before = await measure(main);
      await click('Select');
      const box = await app.locator(task.selector).boundingBox();
      await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
      await click(task.tab);
      const field = root.getByLabel(task.field,{exact:true});
      await field.fill(task.value);
      await field.press('Tab');
      const preview = await measure(main);
      assert.notDeepEqual(preview,before,task.name);
      await click('Review code changes');
      if (task.mobile) await root.getByLabel('Preserve layouts at other breakpoints').check();
      await click('Queue for agent');
      const {request,untrustedPageData:q} = await send(['claim']);
      assert.equal(q.targets.length,1);
      assert.equal(q.operation,'Implement');
      assert.equal(!!q.viewportOnly,!!task.mobile);
      assert.equal(q.brief,undefined);
      const [target] = q.targets;
      assert.equal(await app.locator(target.path).count(),1);
      assert.ok(await app.locator(target.path).evaluate((el,selector)=>el.matches(selector),task.selector));
      if (task.property) assert.deepEqual(target.after,{[task.property]:task.value+'px'});
      else assert.deepEqual(target.text,{before:'Checkuot',after:task.value});
      assert.deepEqual(await measure(main),before);
      // Predefined expected result on a separate page. No generated CSS from the request.
      await reference.setViewportSize({width:q.width,height:q.height});
      await reference.setContent(html);
      if (task.property) {
        const rule = task.selector+'{'+task.property+':'+task.value+'px}';
        await reference.addStyleTag({content:task.mobile?'@media(max-width:600px){'+rule+'}':rule});
      } else await reference.locator('h1').evaluate(el=>el.textContent='Checkout');
      assert.deepEqual(await measure(reference.locator('main')),preview);
      if (task.mobile) {
        assert.equal(q.width,390);
        await reference.setViewportSize({width:1280,height:800});
        assert.deepEqual(await measure(reference.locator('main')),before);
      }
      t.diagnostic(JSON.stringify({task:task.name,promptBytes:Buffer.byteLength(task.prompt),
        liveBytes:Buffer.byteLength(JSON.stringify(q)),fieldCharacters:task.value.length}));
      await send(['cancel',request]);
      // No worker or source write in this disposable fixture.
      await send(['resolve',request]);
    } finally {
      session.close();
      await bridge.page?.context().close();
    }
  }
});
