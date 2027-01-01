// Browser and transport checks only. Scripted replies do not score model judgement.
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

import { pages, fixture } from './trial-pages.mjs';

// Fixed responses from the independent screenshot review.
const reviews = [[{
  number:2,kind:'observation',
  evidence:'“Everything in one place” repeats the promise of both neighboring cards. Only the top edge of the button is visible below them.',
  impact:'Readers get no additional reason to join and must scroll to see the action.',
  suggestion:'Combine the three statements into one concise benefit and place the action directly below it.'
}],[],[]];

test('audit a nested view, inspect the right finding, try a scoped edit and undo', t=>audit(t,false));
test('replay reviewed findings at the participant viewport', t=>audit(t,true));

async function audit(t,short) {
  const home = fs.mkdtempSync(path.join(process.platform === 'win32' ? os.tmpdir() : '/tmp','pu-audit-'));
  fs.mkdirSync(path.join(home,'.polishup','live'),{recursive:true});
  const server = createServer((req,res)=>{
    const html = fixture(pages[Number(req.url.slice(1))] ?? pages[0]);
    if (short) return res.end(html);
    res.end(html.replace('</main>',`
      <article data-private>Do not share</article>
      <div style="opacity:0"><article>Hidden</article></div>
      </main><style>body{min-height:200vh}</style>`));
  });
  const bridge = {};
  let browser, session;
  t.after(async ()=>{
    session?.close();
    await browser?.close();
    server.close();
    fs.rmSync(home,{recursive:true,force:true});
  });
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  session = await connectAgent(bridge,home);
  const send = (args,data)=>requestAgent(session.id,args,data,home);
  browser = (await launch(playwright,process.env.POLISHUP_TEST_BROWSER)).browser;
  const url = new URL('http://127.0.0.1:'+server.address().port+'/0');
  const page = bridge.page = await attach(browser,url,bridge);
  page.setDefaultTimeout(4500);
  await page.setViewportSize({width:1120,height:650});
  const root = page.locator('[data-polishup-live]');
  const app = page.frameLocator('#polishup-preview');
  const click = name=>root.getByRole('button',{name,exact:true}).click();
  const marker = root.locator('#finding-box');
  const cards = root.locator('.critique');
  for (const [index,scene] of pages.entries()) {
    if (index) await page.mainFrame().childFrames()[0].goto(new URL('/'+index,url).href);
    await root.locator('#bar').waitFor();
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{}}}));
    if (!index) {
      await click('More');
      await root.getByRole('menuitem',{name:'Viewport'}).click();
      if (short) {
        const custom = root.getByRole('dialog',{name:'Viewport'});
        await custom.getByLabel('Width',{exact:true}).fill('390');
        await custom.getByLabel('Height',{exact:true}).fill('320');
        await custom.getByText('Apply').click();
        await root.locator('#viewport-size[data-preset="custom:390x320"]').waitFor();
      } else {
        await click('Mobile');
        await root.locator('#viewport-size[data-preset=mobile]').waitFor();
      }
    }
    if (short && !index) {
      await click('Inspector');
      await click('Audit current view');
    } else {
      await click('More');
      await root.getByRole('menuitem',{name:'Audit current view'}).click();
    }

    const {request,untrustedPageData:data} = await send(['claim']);
    assert.equal(data.operation,'Review');
    assert.doesNotMatch(JSON.stringify(data),/Do not share|Hidden|Everything in one place/);
    const targets = data.targets || [data];
    assert.ok(targets.length >= 1 && targets.length <= 5);
    const scope = 'View audit (' + targets.length + (targets.length === 1 ? ' target)' : ' targets)');
    assert.ok((await root.locator('strong').allTextContents()).some(text => text.startsWith(scope)));
    const paths = targets.map(t=>t.path);
    const articles = paths.filter(p=>p.includes('article:'));
    assert.equal(articles.length,scene.length-1,JSON.stringify(paths));
    assert.equal(paths.some(p=>p.endsWith('section:nth-of-type(1)')),false);
    if (short) {
      assert.deepEqual([data.width,data.height],[390,320]);
      const [top,bottom] = await app.locator('button').evaluate(el=>{
        const r = el.getBoundingClientRect();
        return [r.top,r.bottom];
      });
      assert.ok(index ? bottom <= 320 : top < 320 && bottom > 320);
      const findings = reviews[index];
      if (!index) assert.equal(paths[findings[0].number-1],articles[1]);
      await send(['reply',request],{message:'Visible view reviewed.',findings});
      assert.ok((await root.locator('#feedback').textContent()).includes(scope));
      assert.equal(await cards.count(),findings.length);
      if (!findings.length) assert.equal(await marker.isVisible(),false);
      for (const [i,finding] of findings.entries()) {
        const card = cards.nth(i);
        await card.getByRole('button',{name:'Show target'}).click();
        await marker.waitFor();
        const expected = await app.locator(paths[finding.number-1]).boundingBox();
        const actual = await marker.boundingBox();
        for (const key of ['x','y','width','height']) assert.ok(Math.abs(actual[key]-expected[key])<2,key);
        await marker.getByRole('button').click();
        assert.ok(await card.evaluate(el=>el.matches(':focus-within')));
      }
      assert.equal(await app.locator('body').evaluate(()=>!!window.paid),false);
      continue;
    }
    if (index) {
      await send(['reply',request],{message:'No issue in the visible view.',findings:[]});
      assert.equal(await cards.count(),0);
      assert.equal(await marker.isVisible(),false);
      continue;
    }
    const number = paths.indexOf(articles[1])+1;
    const finding = {number,kind:'observation',evidence:'The second card repeats the first.',
      impact:'It delays the next step.',suggestion:'Reduce the emphasis of this card.'};
    await send(['reply',request],{message:'Check repeated claims.',findings:[
      finding,{...finding,kind:'hypothesis',evidence:'Three cards compete with Continue.'}
    ]});
    await marker.waitFor();
    const selected = app.locator(articles[1]);
    assert.equal(data.width,390);
    assert.ok((await page.locator('#polishup-preview').boundingBox()).width < data.width);
    const expected = await selected.boundingBox(), actual = await marker.boundingBox();
    for (const key of ['x','y','width','height']) assert.ok(Math.abs(actual[key]-expected[key])<2,key);
    await cards.last().hover();
    await marker.getByRole('button').click();
    assert.ok(await cards.last().evaluate(el=>el.matches(':focus-within')));
    await selected.evaluate(()=>window.scrollTo(0,480));
    await marker.waitFor({state:'hidden'});
    await cards.last().getByRole('button',{name:'Show target'}).click();
    await marker.waitFor();
    await cards.last().getByRole('button',{name:'Try change'}).click();
    await click('Style');
    const radius = root.getByLabel('Radius px',{exact:true});
    await radius.fill('18');
    await radius.press('Tab');
    const radii = ()=>app.locator('article').evaluateAll(nodes=>nodes.slice(0,3).map(el=>getComputedStyle(el).borderRadius));
    assert.deepEqual(await radii(),['8px','18px','8px']);
    await click('Original');
    assert.deepEqual(await radii(),['8px','8px','8px']);
    await click('Preview');
    await click('Undo');
    assert.deepEqual(await radii(),['8px','8px','8px']);
    await click('Agent');
    assert.equal(await cards.count(),2);
    assert.equal(await app.locator('body').evaluate(()=>!!window.paid),false);
    await assert.rejects(send(['claim']),/No pending/);
  }
}
