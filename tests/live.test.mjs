import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { execFile, execFileSync } from 'node:child_process';
import { syncLive } from '../cli/live.mjs';
import { acquire, fingerprint, launch, liveRoot, readState } from '../cli/live-runtime.mjs';
import { localURL } from '../cli/live-session.mjs';

test('Live accepts explicit local web origins without credentials or private URL parameters', () => {
  for (const url of ['http://localhost:3000/', 'http://127.0.0.1:8000/about', 'https://[::1]:443']) {
    assert.equal(localURL(url).origin, new URL(url).origin);
  }
  for (const url of ['file:///tmp/test', 'http://localhost.example', 'http://localhost@remote.example/',
    'http://secret@localhost/', 'http://localhost/?token=abc', 'http://localhost/#token', 'http://0.0.0.0']) {
    assert.throws(() => localURL(url));
  }
});

const metadata = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url)));
function fixture(t) {
  const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'polishup live ')));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const root = liveRoot(home);
  const standalone = { scope: 'user', agent: 'opencode', skillDir: path.join(home, 'skills') };
  const native = { scope: 'user', agent: 'codex', skillDir: path.join(home, 'native'), native: true };
  const sync = (action, targets, pkg = metadata) => syncLive(targets, action, pkg, home);
  return { root, home, standalone, native, sync };
}

test('personal consumers share a verified release and a running browser keeps the old files', async t => {
  const { home, root, standalone, native, sync } = fixture(t);
  sync('install', [{ ...standalone, scope: 'project' }, { ...standalone, agent: 'manual' }]);
  assert.ok(!fs.existsSync(root));
  sync('install', [standalone]);
  const active = acquire(home);
  const status = file => execFileSync(process.execPath,[file,'status'],{
    encoding:'utf8',env:{...process.env,USERPROFILE:home,HOME:home}
  });
  const launcher = path.join(active.dir,'live-runtime.mjs');
  assert.match(status(launcher),/Launcher modules [a-f0-9]{12} \(installed\)/);
  const bundled = status(path.resolve(import.meta.dirname,'../cli/live-runtime.mjs'));
  assert.match(bundled,/\(matching\)/);
  assert.match(bundled,/Receipt protocol 1 .* Node .*Workspace [a-f0-9]{12}/s);
  const alternate = path.join(home,'alternate');
  fs.mkdirSync(alternate);
  for (const name of fs.readdirSync(active.dir).filter(name=>/\.(mjs|css)$/.test(name)))
    fs.copyFileSync(path.join(active.dir,name),path.join(alternate,name));
  fs.appendFileSync(path.join(alternate,'live.css'),'\n/* same version, changed UI */');
  assert.match(status(path.join(alternate,'live-runtime.mjs')),/\(different\)/);
  assert.equal(sync('install', [native, standalone]).consumers, 2);
  assert.equal(readState(root).id, active.id);
  const upgrade = { ...metadata, version: '99.0.0' };
  assert.throws(() => sync('update', [standalone], { ...upgrade, dependencies: {} }), /pinned/);
  assert.equal(readState(root).id, active.id);
  const preview = (action, targets, pkg = metadata) =>
    syncLive(targets, action, pkg, home, { dryRun: true });
  assert.deepEqual(preview('update', [native], upgrade), { kind: 'Replace', consumers: 2 });
  assert.deepEqual(preview('uninstall', [native]), { kind: 'Keep', consumers: 1 });
  assert.deepEqual(preview('uninstall', [standalone, native]), { kind: 'Release', consumers: 0 });
  assert.equal(readState(root).id, active.id);
  assert.equal(readState(root).consumers.length, 2);
  sync('update', [native], upgrade);
  assert.deepEqual(preview('install', [native]), { kind: 'Reuse', consumers: 2 });
  assert.notEqual(readState(root).id, active.id);
  const installed = await import(pathToFileURL(path.join(active.dir, 'live-session.mjs')));
  assert.equal(typeof installed.attach, 'function');
  const colors = await import(pathToFileURL(path.join(active.dir, 'live-color.mjs')));
  assert.equal(colors.checkPair('#777777','#ffffff').result,'fail');
  assert.ok(fs.existsSync(path.join(active.dir,'live-color-NOTICE.txt')));
  assert.ok(fs.existsSync(path.join(active.dir, 'driver', 'LICENSE')));
  active.release();
  assert.ok(!fs.existsSync(active.dir));
  assert.equal(sync('install', [standalone]).version, upgrade.version);
  assert.equal(sync('uninstall', [native]).consumers, 1);
  const last = acquire(home);
  sync('uninstall', [standalone]);
  assert.equal(readState(root), null);
  assert.ok(fs.existsSync(last.dir));
  last.release();
  assert.deepEqual(fs.readdirSync(root), []);
});

test('reinstalling an unchanged Live consumer leaves the receipt untouched', t => {
  const { root, standalone, native, sync } = fixture(t);
  sync('install', [standalone]);
  const receipt = path.join(root, 'runtime.json');
  fs.utimesSync(receipt, 1, 1);
  const before = fs.statSync(receipt).mtimeMs;
  assert.equal(sync('install', [standalone]).consumers, 1);
  assert.equal(fs.statSync(receipt).mtimeMs, before);
  sync('install', [native]);
  assert.equal(readState(root).consumers.length, 2);
  sync('uninstall', [native]);
  assert.equal(readState(root).consumers.length, 1);
});

test('the driver pin is checked even when a modified runtime matches its receipt', t => {
  const { root, home, standalone, sync } = fixture(t);
  sync('install', [standalone]);
  const state = readState(root);
  const dir = path.join(root, state.id);
  fs.appendFileSync(path.join(dir, 'driver', 'LICENSE'), '\n');
  const id = fingerprint(dir);
  fs.renameSync(dir, path.join(root, id));
  fs.writeFileSync(path.join(root, 'runtime.json'), JSON.stringify({ ...state, id }));
  assert.throws(() => acquire(home), /driver changed/);
  assert.throws(() => sync('install', [standalone]), /driver changed/);
});

test('retirement recovers an abandoned lease but preserves an unknown owner', t => {
  const { home, root, standalone, sync } = fixture(t);
  sync('install', [standalone]);
  const runtime = new URL('../cli/live-runtime.mjs', import.meta.url);
  execFileSync(process.execPath, ['--input-type=module','-e',
    'import { acquire } from ' + JSON.stringify(runtime.href) + '; acquire(process.argv[1]);', home]);
  const abandoned = fs.readdirSync(root).find(name => name.includes('.active-'));
  assert.ok(abandoned);
  const active = acquire(home);
  sync('uninstall', [standalone]);
  assert.ok(fs.existsSync(active.dir));
  active.release();
  assert.deepEqual(fs.readdirSync(root), []);

  sync('install', [standalone]);
  const unknown = acquire(home);
  const lease = path.join(root, fs.readdirSync(root).find(name => name.includes('.active-')));
  fs.writeFileSync(lease, 'invalid');
  sync('uninstall', [standalone]);
  assert.ok(fs.existsSync(unknown.dir));
  assert.equal(fs.readFileSync(lease,'utf8'),'invalid');
});

test('modified runtime trees cannot be launched or recursively removed', t => {
  const { home, root, standalone, sync } = fixture(t);
  sync('install', [standalone]);
  const custom = path.join(root, readState(root).id, 'custom.txt');
  fs.writeFileSync(custom, 'keep');
  assert.throws(() => acquire(home), /changed/);
  const older = { ...metadata, version: '0.0.1' };
  assert.throws(() => syncLive([standalone], 'install', older, home, { dryRun: true }), /Newer Live runtime/);
  assert.throws(() => sync('install', [standalone], older), /Newer Live runtime/);
  assert.throws(() => sync('uninstall', [standalone]), /preserved/);
  assert.equal(fs.readFileSync(custom, 'utf8'), 'keep');
});

test('browser selection tries local channels in order and never downloads on failure', async () => {
  const calls = [];
  const driver = { async launch(options) {
    assert.equal(options.chromiumSandbox, true);
    assert.ok(options.args.includes('--start-maximized'));
    assert.equal(options.headless, false);
    calls.push(options.channel);
    if (options.channel !== 'msedge') throw Error('unavailable');
    return {};
  } };
  assert.equal((await launch(driver)).channel, 'msedge');
  assert.deepEqual(calls, ['chrome', 'msedge']);
  await assert.rejects(launch({ launch() { throw Error('none'); } }), /optional Chromium download/);
});

test('explicit Live browsers never switch engines or accept arbitrary paths', async () => {
  const calls = [];
  const chromium = { launch(options) { calls.push(options.channel); throw Error('missing'); } };
  await assert.rejects(launch({ chromium }, 'edge'), /--browser auto/);
  assert.deepEqual(calls, ['msedge']);
  const firefox = { launch(options) { assert.equal(options.chromiumSandbox, undefined); return {}; } };
  assert.equal((await launch({ firefox }, 'firefox')).channel, 'firefox');
  const { runLive } = await import('../cli/live-runtime.mjs');
  for (const args of [['check','--browser','./chrome'], ['start','http://localhost','--browser','edge','--browser','chrome'],
    ['install-browser','chrome'], ['check','--browser'], ['check','--browser','toString']]) {
    await assert.rejects(runLive(args), /browser/i);
  }
});

test('managed Live exits through cleanup even if interrupted during launch', async () => {
  const driver = {chromium:{launch:async options=>options}};
  const managed = (await launch(driver,'chrome',true)).browser;
  assert.equal(managed.handleSIGINT,false);
  assert.equal(managed.handleSIGTERM,false);
  assert.equal((await launch(driver,'chrome')).browser.handleSIGINT,undefined);
  const script = `
    import {runEditor} from './cli/live-session.mjs';
    await runEditor(async ()=>{
      process.emit('SIGINT','SIGINT');
      return { close:async()=>console.log('released') };
    },'http://localhost');
    console.log(process.listenerCount('SIGINT'),process.listenerCount('SIGTERM'));
  `;
  assert.throws(()=>execFileSync(process.execPath,['--input-type=module','-e',script],
    {cwd:path.resolve(import.meta.dirname,'..'),encoding:'utf8'}),error=>
      error.status === 130 && /released\s+0 0/.test(error.stdout));
});

test('paint proposals respect locks, alpha, equivalent colors and literal limits', async () => {
  const { proposal } = await import('../cli/live-agent.mjs');
  const q = { id: crypto.randomUUID(), operation: 'Refine', count: 1, path: 'div:nth-of-type(1)',
    brief: '', width: 800, height: 600, draft: {}, values: { 'background-color': 'rgba(255, 0, 0, 0.5)' }, locked: [] };
  const paint = value => proposal(q, { message: 'Preview', options: [{ label: 'Tint', styles: { 'background-color': value } }] });
  assert.ok(paint('#ff000081'));
  for (const value of ['#ff000080', 'currentColor', 'var(--red)', 'url(a)', '#fff', '#ffffff;display:none']) assert.throws(() => paint(value));
  q.locked.push('background-color');
  assert.throws(() => paint('#000000'));
  const preview = (key,value) => proposal({...q,locked:[],values:{[key]:'0px'}},
    {message:'Preview',options:[{label:'Try',styles:{[key]:value}}]});
  assert.ok(preview('border-top-left-radius','9999px'));
  assert.ok(preview('font-weight','600'));
  assert.ok(preview('line-height','19.25px'));
  assert.ok(preview('column-gap','1.5px'));
  for (const invalid of ['0.00px','-1.5px','200.01px','12.555px','1e2px']) {
    assert.throws(()=>preview('column-gap',invalid));
  }
  assert.throws(()=>preview('border-top-left-radius','10000px'));
  assert.throws(()=>preview('font-weight','bolder'));
});

test('mixed review rejects unsafe proposals and invalid note references', async () => {
  const { proposal } = await import('../cli/live-agent.mjs');
  const element = { kind: 'element', number: 1, path: 'button:nth-of-type(1)' };
  const area = { kind: 'area', number: 2, bounds:[0,0,48,64] };
  const q = { id: crypto.randomUUID(), operation: 'Review', count: 0, path: 'selection', targets: [element, area],
    brief: 'Compare', width: 800, height: 600, draft: {}, values: {}, locked: [] };
  const review = changes => proposal({ ...q, ...changes }, { message: 'Checked', options: [] });
  assert.ok(review({}));
  const text = {before:'Pay',after:'Place order'};
  assert.ok(review({targets:[{...element,text},area]}));
  assert.throws(()=>review({targets:[element,{...area,text}]}));
  const single = {targets:undefined,path:element.path,text};
  assert.ok(review(single));
  assert.throws(()=>review({...single,keepWording:true}),/wording/);
  assert.throws(()=>review({...single,operation:'Refine',count:1}),/wording/);
  for (const after of ['', 'Pay', 'x'.repeat(1201), null])
    assert.throws(()=>review({targets:[{...element,text:{...text,after}},area]}),/wording/);
  assert.ok(review({scroll:[-20,790]}));
  assert.ok(review({targets:[{...element,draft:{'align-items':'flex-end'}},area]}));
  for (const draft of [{copy:'private'},{width:'calc(1px)'},{opacity:'2'},{background:'url(image)'}])
    assert.throws(()=>review({targets:[{...element,draft},area]}));
  for (const scroll of [[],[1],[0,1,2],['0',1],[0,1.5]]) assert.throws(()=>review({scroll}),/scroll offset/);
  const finding = {number:2,kind:'observation',evidence:'Measured gap',impact:'Actions appear detached',suggestion:'Reduce the gap'};
  const critique = findings => proposal(q,{message:'Spacing',options:[],findings});
  assert.deepEqual(proposal(q,{message:'Spacing',findings:[finding]}),critique([finding]));
  assert.deepEqual(proposal(q,{message:'Spacing'}),critique([]));
  for (const options of [null,{},['edit']]) assert.throws(()=>proposal(q,{message:'Spacing',options}));
  for (const bounds of [[-1,0,1,1],[0,0,0,1],[0,0,1],[0,0,802,11],[0,0,4,4.5]]) {
    assert.throws(()=>review({targets:[element,{...area,bounds}]}));
  }
  assert.deepEqual(critique([finding]).findings,[finding]);
  assert.deepEqual(critique([]).findings,[]);
  for (const patch of [{number:0},{number:3},{number:1.1},{kind:'fact'},{impact:''},
    {suggestion:'x'.repeat(201)},{evidence:null},{styles:{color:'#fff'}}]) {
    assert.throws(()=>critique([{...finding,...patch}]));
  }
  assert.throws(()=>critique(Array(6).fill(finding)));
  const note = {number:2, mark:1, text:'Check contrast'};
  assert.ok(review({notes:[note]}));
  const brief = 'Periksa jarak tombol / Check spacing \u{1F44D}';
  const notes = Array.from({length:5},(_,i)=>({...note,mark:i+1,text:'OK'}));
  const remaining = 3000 - JSON.stringify({...q,brief,notes}).length;
  for (let i=0; i<notes.length; i++) {
    notes[i].text += 'x'.repeat(Math.floor(remaining/5) + Number(i < remaining%5));
  }
  assert.equal(JSON.stringify({...q,brief,notes}).length,3000);
  assert.ok(review({brief,notes}));
  assert.throws(()=>review({brief:brief+'!',notes}),/Invalid Live request/);
  assert.ok(review({notes:[{...note,text:'\u{1F44D}'.repeat(400)}]}));
  assert.throws(()=>review({notes:[{...note,text:'x'.repeat(801)}]}),/Invalid selected notes/);
  for (const bad of [{number:3},{text:'a'.repeat(801)},{text:' '},{mark:0},{script:'extra'}]) {
    assert.throws(() => review({notes:[{...note,...bad}]}));
  }
  assert.throws(() => review({notes:Array(6).fill(note)}));
  assert.throws(() => review({reference:{color:'url(unsafe)'}}));
  for (const change of [{ operation: 'Apply' }, { operation: 'Refine' }, { extra: true }, { regions: [] },
    { targets: [element, { ...element, number: 2 }] }, { targets: [element, { ...area, x: -1 }] },
    { targets: [element, { ...area, script: 'extra' }] }, { targets: Array(6).fill(element) }]) {
    assert.throws(() => review(change), /Invalid selection review/);
  }
});

test('implementation requests carry reviewed intent and accept only a host report', async () => {
  const { proposal } = await import('../cli/live-agent.mjs');
  const target = { number:1, kind:'element', path:'section:nth-of-type(1)', bounds:[10,20,240,120],
    before:{'row-gap':'32px'}, after:{'row-gap':'16px'} };
  const request = { id:crypto.randomUUID(), operation:'Implement', width:800, height:600,
    brief:'', locked:{color:'rgb(0, 0, 0)'}, targets:[target] };
  const report = { outcome:'implemented', message:'Changed the gap.' };
  assert.deepEqual(proposal(request,report),report);
  assert.deepEqual(proposal({...request,styleGuide:true,viewportOnly:true},report),report);
  for (const patch of [{styleGuide:'yes'},{viewportOnly:1}]) assert.throws(()=>proposal({...request,...patch},report));
  for (const patch of [{file:'page.html'}, {operation:'Apply'}, {operation:'Text'}, {targets:[]},
    {locked:target.before}, {targets:[target,target]}, {width:0}, {brief:'x'.repeat(481)}]) {
    assert.throws(() => proposal({...request,...patch},report));
  }
  for (const patch of [{before:{}}, {before:target.after}, {after:{'row-gap':'url(example)'}},
    {bounds:[0,0,0,0]}, {text:{before:'Old',after:'Old'}}, {selector:'#cart'}]) {
    assert.throws(() => proposal({...request,targets:[{...target,...patch}]},report));
  }
  for (const patch of [{options:[]},{outcome:'verified'},{message:''}]) {
    assert.throws(() => proposal(request,{...report,...patch}));
  }
});

test('manual intent accepts typed changes without expanding executable preview properties', async () => {
  const { proposal } = await import('../cli/live-agent.mjs');
  const target = {number:1,kind:'element',path:'button:nth-of-type(1)',bounds:[0,0,160,40]};
  const q = {id:crypto.randomUUID(),operation:'Implement',width:800,height:600,brief:'',locked:{}};
  const result = {outcome:'blocked',message:'Check scope'};
  const review = (after,text) => proposal({...q,targets:[{...target,after,text,
    before:Object.fromEntries(Object.keys(after).map(k=>[k,'0px']))}]},result);
  const changes = {width:'118.25px',height:'54px',opacity:'0.8','font-weight':'700',
    'letter-spacing':'-2px','border-width':'1px','border-style':'solid','border-radius':'12px',
    'flex-direction':'column','align-items':'center','justify-content':'space-evenly'};
  const text = [{segment:1,before:'One',after:'First'},{segment:2,before:'Two',after:'Second'}];
  assert.deepEqual(review(changes,text),result);
  assert.deepEqual(review({'line-height':'21.5px','row-gap':'8.25px','column-gap':'0.5px'}),result);
  assert.throws(()=>review(changes,text.reverse()));
  for (const invalid of [{'line-height':'7.9px'},{'line-height':'240.1px'},{'row-gap':'200.1px'},
    {width:'4097px'},{opacity:'2'},{'font-weight':'heavy'},
    {'border-width':'65px'},{'border-radius':'16px','border-top-left-radius':'4px'},
    {'letter-spacing':'-6px'},{position:'fixed'},{'background-image':'url(example)'}]) {
    assert.throws(()=>review(invalid));
  }
  const refine = {...q,operation:'Refine',path:target.path,locked:[],draft:{},count:1,values:{color:'rgb(0, 0, 0)'}};
  assert.throws(()=>proposal(refine,{message:'Test',options:[{label:'Preview',styles:changes}]}));
  const area = {number:1,kind:'area',bounds:[4,8,40,20]};
  const instruction = {...q,brief:'Reduce the gap',targets:[area]};
  assert.deepEqual(proposal(instruction,result),result);
  for (const patch of [{bounds:[4,8,800,20]},{after:changes},{container:target.path}]) {
    assert.throws(()=>proposal({...instruction,targets:[{...area,...patch}]},result));
  }
});

test('Unix Live sockets reject oversized paths before writing session keys', { skip: process.platform === 'win32' }, async t => {
  const { connectAgent } = await import('../cli/live-agent.mjs');
  const { home } = fixture(t);
  const longHome = path.join(home, 'a'.repeat(100));
  fs.mkdirSync(longHome);
  const root = liveRoot(longHome);
  fs.mkdirSync(root, { recursive: true });
  await assert.rejects(connectAgent({}, longHome), { code: 'ENAMETOOLONG' });
  assert.deepEqual(fs.readdirSync(root), []);
});

test('offline CLI carries a notification, scoped pickup and UTF-8 reply across local IPC', async t => {
  const { connectAgent } = await import('../cli/live-agent.mjs');
  const home = fs.mkdtempSync(path.join(process.platform === 'win32' ? os.tmpdir() : '/tmp', 'pu ipc '));
  fs.mkdirSync(liveRoot(home), { recursive:true, mode:0o700 });
  const q = {id:crypto.randomUUID(),operation:'Review',path:'button:nth-of-type(1)',brief:'Check spacing',
    width:800,height:600,values:{},draft:{},count:0,locked:[]};
  let answer;
  const editor = { evaluate: async (fn,[op,data] = []) => {
    if (op === 'wait') return q.id;
    if (op === 'claim') return q;
    if (op === 'reply') answer = data.result.message;
    return true;
  }};
  const session = await connectAgent({editor,page:{isClosed:()=>false,url:()=>'http://localhost/'}},home);
  t.after(()=>{ session.close(); fs.rmSync(home,{recursive:true,force:true}); });
  const run = (args,input='') => new Promise((resolve,reject)=>{
    const cli = path.resolve(import.meta.dirname,'../cli/live-runtime.mjs');
    const proc = execFile(process.execPath,[cli,'agent',session.id,...args],
      {env:{...process.env,HOME:home,USERPROFILE:home},timeout:10000},
      (error,stdout)=>error ? reject(error) : resolve(stdout));
    proc.stdin.end(input);
  }).then(JSON.parse);
  const notice = await run(['watch','2']);
  assert.deepEqual(notice,{pickup:q.id.slice(-12)});
  const request = await run(['pickup',notice.pickup]);
  assert.equal(request.untrustedPageData.brief,q.brief);
  const reply = await run(['reply',request.request],'\uFEFF{"message":"Periksa jarak 8 × 8 px"}\r\n');
  assert.equal(reply.status,'delivered');
  assert.equal(answer,'Periksa jarak 8 × 8 px');
});

test('bounded wait distinguishes idle, expiry, cancellation and IPC failure', async () => {
  const { waitForClaim } = await import('../cli/live-agent.mjs');
  for (const n of [0,3601,1.5,NaN]) await assert.rejects(waitForClaim('id',n), /seconds/);
  let calls = 0;
  assert.equal(await waitForClaim('id',3600,async (_,args)=>{
    calls++;
    assert.deepEqual(args,['wait','3600']);
    return {canceled:true};
  }),null);
  assert.equal(calls,1);
  assert.equal(await waitForClaim('id',5,async () => ({expired:true})),null);
  await assert.rejects(waitForClaim(crypto.randomUUID(),1), /unavailable/);
});

test('expiry retires the old key and never reconnects unbound or unresolved work', async t => {
  const {connectAgent,requestAgent} = await import('../cli/live-agent.mjs');
  const home = fs.mkdtempSync(path.join(process.platform === 'win32' ? os.tmpdir() : '/tmp','pu-r-'));
  const owner = process.env.CODEX_THREAD_ID;
  t.after(()=>{
    if (owner === undefined) delete process.env.CODEX_THREAD_ID;
    else process.env.CODEX_THREAD_ID = owner;
    fs.rmSync(home,{recursive:true,force:true});
  });
  fs.mkdirSync(liveRoot(home),{recursive:true});
  for (const mode of ['unbound','unresolved','bound']) {
    if (mode === 'unbound') delete process.env.CODEX_THREAD_ID;
    else process.env.CODEX_THREAD_ID = crypto.randomUUID();
    const bridge = mode === 'unresolved' ? {write:crypto.randomUUID()} : {};
    const session = await connectAgent(bridge,home);
    const key = path.join(liveRoot(home),session.id+'.key');
    try {
      const original = fs.readFileSync(key,'utf8');
      const send = op=>requestAgent(session.id,[op],undefined,home);
      bridge.expiresAt = Date.now()-1;
      await assert.rejects(send('status'),/expired/);
      if (mode === 'bound') {
        assert.ok(fs.readFileSync(key,'utf8') !== original);
        assert.ok((await send('status')).reconnectFor > 0);
        await assert.rejects(send('claim'),/expired/);
        bridge.recoveryUntil = Date.now()-1;
        await assert.rejects(send('reconnect'),/only available/);
      } else {
        assert.ok(!fs.existsSync(key));
        await assert.rejects(send('reconnect'),/unavailable/);
      }
    } finally {
      session.close();
    }
    assert.ok(!fs.existsSync(key));
  }
});
