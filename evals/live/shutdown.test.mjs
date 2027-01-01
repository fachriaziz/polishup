// Headed regression for the installed editor. Keep signal handlers in a child process.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import { createServer } from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { syncLive } from '../../cli/live.mjs';
import { liveRoot, readState } from '../../cli/live-runtime.mjs';

test('interrupting a running Live editor releases its browser lease and session key', async t => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(),'pu-stop-'));
  t.after(()=>fs.rmSync(home,{recursive:true,force:true}));
  const pkg = JSON.parse(fs.readFileSync(new URL('../../package.json',import.meta.url)));
  const consumer = {scope:'user',agent:'codex',skillDir:path.join(home,'skills')};
  syncLive([consumer],'install',pkg,home);
  const root = liveRoot(home);
  const launcher = pathToFileURL(path.join(root,readState(root).id,'live-runtime.mjs'));
  const initial = fs.readdirSync(root);
  const server = createServer((_,res)=>res.end('<main>Disposable page</main>'));
  server.listen(0,'127.0.0.1');
  t.after(()=>server.close());
  await once(server,'listening');
  const script = `
    import {runLive} from ${JSON.stringify(launcher.href)};
    const log = console.log;
    console.log = (...args) => {
      log(...args);
      if (String(args[0]).includes('Ctrl+C')) setImmediate(()=>process.emit('SIGINT','SIGINT'));
    };
    await runLive(['start',process.argv[1],'--browser',process.env.POLISHUP_TEST_BROWSER || 'auto']);
    log('Editor returned');
  `;
  const env = {...process.env,HOME:home,USERPROFILE:home};
  if (process.platform === 'win32') {
    env.APPDATA = path.join(home,'AppData','Roaming');
    env.LOCALAPPDATA = path.join(home,'AppData','Local');
    for (const dir of [env.APPDATA,env.LOCALAPPDATA]) fs.mkdirSync(dir,{recursive:true});
  }
  const result = await new Promise(resolve=>execFile(process.execPath,
    ['--input-type=module','-e',script,'http://127.0.0.1:'+server.address().port],
    {env,timeout:30000},
    (error,stdout,stderr)=>resolve({code:error?.code,stdout,stderr})));
  assert.equal(result.code,130,result.stderr);
  assert.match(result.stdout,/Live session /);
  assert.match(result.stdout,/Editor returned/);
  assert.deepEqual(fs.readdirSync(root),initial);
});
