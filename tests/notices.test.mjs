import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { exec, spawnSync } from 'node:child_process';
import { promisify } from 'node:util';
import { test } from 'node:test';
import { getTarget } from '../cli/hosts.mjs';
import { syncNotices } from '../cli/notices.mjs';
import { notify } from '../hooks/notify.mjs';

function installFiles(dir) {
  fs.cpSync(new URL('../skills/polishup/', import.meta.url), dir, { recursive: true });
}

function fixture(t) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'notice test ')));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, '.git'));
  const cache = path.join(root, '.polishup', 'notifications');
  const env = { ...process.env, USERPROFILE: root, HOME: root, CI: '0', POLISHUP_NO_NOTICES: '0' };
  const target = (agent, scope = 'project') => getTarget({ agent, scope, home: root, cwd: root, env: {} });
  return { root, cache, env, target };
}

test('startup shares one lookup, suppresses repeats and reports a missing file without fetching', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ name: 'polishup-cli', version: '1.10.0' }));
  const original = process.env;
  const { root, cache, env } = fixture(t);
  process.env = env;
  t.after(() => { process.env = original; });
  const skill = path.join(root, 'skills', 'polishup');
  fs.mkdirSync(skill, { recursive: true });
  fs.writeFileSync(path.join(skill, '.polishup-install.json'), '{"version":"1.9.0","consumers":[{"agent":"codex","scope":"user"}]}');
  const messages = [];
  const check = () => notify('codex', 'user', message => messages.push(message), { root, cache });
  await check();
  await check();
  assert.equal(messages.length, 1);
  assert.match(messages[0], /missing SKILL/);
  assert.equal(fetch.mock.callCount(), 0);
  installFiles(skill);
  await Promise.all([check(), check()]);
  await check();
  assert.equal(messages.length, 2);
  assert.match(messages[1], /1\.10\.0.*--agent codex/);
  assert.equal(fetch.mock.callCount(), 1);
  fs.rmSync(path.join(cache, 'latest.json'));
  await notify('codex', 'user', message => messages.push(message), { root, cache, fetchImpl: async () => { throw Error('offline'); } });
  await check();
  assert.equal(fetch.mock.callCount(), 1);
  assert.equal(messages.length, 2);
  fs.unlinkSync(path.join(skill,'references/live-replies.md'));
  await check();
  await check();
  assert.equal(messages.length,3);
  assert.match(messages[2], /missing references\/live-replies\.md/);
  assert.equal(fetch.mock.callCount(),1);
});

function nativeFixture(t) {
  const { root, cache, env } = fixture(t);
  const original = process.env;
  process.env = env;
  t.after(() => { process.env = original; });
  installFiles(path.join(root, 'skills', 'polishup'));
  fs.writeFileSync(path.join(root, 'package.json'), '{"version":"1.0.0"}');
  fs.mkdirSync(cache, { recursive: true });
  const file = path.join(cache, 'github.json');
  const check = (send, fetchImpl) => notify('plugin', 'user', send, { root, cache, fetchImpl });
  return { file, check, cache };
}

test('two installations starting together share a cold lookup but receive separate notices', async t => {
  const { root, cache, env } = fixture(t);
  const original = process.env;
  process.env = env;
  t.after(() => { process.env = original; });
  const fetchImpl = t.mock.fn(async () => Response.json({ name: 'polishup-cli', version: '2.0.0' }));
  const messages = [];
  const checks = ['first', 'second'].map(name => {
    const dir = path.join(root, name);
    installFiles(path.join(dir, 'skills', 'polishup'));
    fs.writeFileSync(path.join(dir, 'package.json'), '{"version":"1.0.0"}');
    return () => notify('plugin', 'user', () => messages.push(name), { root: dir, cache, fetchImpl });
  });
  await Promise.all(checks.map(check => check()));
  assert.deepEqual(messages.sort(), ['first', 'second']);
  assert.equal(fetchImpl.mock.callCount(), 1);
});

test('warm sessions share delivery and a failed send can be retried', async t => {
  const { file, check, cache } = nativeFixture(t);
  fs.writeFileSync(file, JSON.stringify({ time: Date.now(), version: '2.0.0' }));
  const messages = [];
  const send = message => messages.push(message);
  await check(() => { throw Error('UI unavailable'); });
  await Promise.all([check(send), check(send), check(send)]);
  assert.equal(messages.length, 1);
  assert.deepEqual(fs.readdirSync(cache).filter(name => name.endsWith('.lock')), []);
});

test('disabled startup does not touch the cache or suppress the next enabled session', async t => {
  const { cache, check } = nativeFixture(t);
  const fetchImpl = t.mock.fn(async () => Response.json({ name: 'polishup-cli', version: '2.0.0' }));
  const send = t.mock.fn();
  process.env.POLISHUP_NO_NOTICES = '1';
  await check(send, fetchImpl);
  process.env.POLISHUP_NO_NOTICES = '0';
  process.env.CI = 'true';
  await check(send, fetchImpl);
  assert.deepEqual(fs.readdirSync(cache), []);
  assert.equal(fetchImpl.mock.callCount(), 0);
  assert.equal(send.mock.callCount(), 0);
  process.env.CI = '0';
  await check(send, fetchImpl);
  await check(send, fetchImpl);
  assert.equal(fetchImpl.mock.callCount(), 1);
  assert.equal(send.mock.callCount(), 1);
});

test('a clock rollback cannot trigger another lookup or trust a future result', async t => {
  const { file, check } = nativeFixture(t);
  const time = Date.now();
  t.mock.method(Date, 'now', () => time);
  fs.writeFileSync(file, JSON.stringify({ time: time + 60000, version: '9.0.0' }));
  const send = t.mock.fn();
  const online = t.mock.fn(async () => Response.json({ name: 'polishup-cli', version: '2.0.0' }));
  await check(send, online);
  await check(send, online);
  assert.equal(online.mock.callCount(), 0);
  assert.equal(send.mock.callCount(), 0);
  Date.now.mock.mockImplementation(() => time + 86400000);
  await check(send, online);
  assert.equal(online.mock.callCount(), 1);
  assert.equal(send.mock.callCount(), 1);
});

test('unwritable cache destinations leave no temporary files or claims', async t => {
  const { file, cache, check } = nativeFixture(t);
  fs.mkdirSync(file);
  const send = t.mock.fn();
  const online = t.mock.fn();
  await check(send, online);
  assert.equal(online.mock.callCount(), 0);
  assert.equal(send.mock.callCount(), 0);
  assert.deepEqual(fs.readdirSync(cache), ['github.json']);
});

test('a busy cache skips delivery and an abandoned claim expires', async t => {
  const { file, check } = nativeFixture(t);
  const lock = file + '.lock';
  fs.writeFileSync(lock, '');
  const messages = [];
  const send = message => messages.push(message);
  const online = t.mock.fn(async () => Response.json({ name: 'polishup-cli', version: '2.0.0' }));
  await check(send, online);
  assert.equal(online.mock.callCount(), 0);
  assert.deepEqual(messages, []);
  fs.utimesSync(lock, new Date(0), new Date(0));
  await check(send, online);
  assert.equal(online.mock.callCount(), 1);
  assert.equal(messages.length, 1);
  assert.ok(!fs.existsSync(lock));
});

test('failed refresh preserves the last result without announcing it or retrying within a day', async t => {
  const { file, check } = nativeFixture(t);
  const old = { time: Date.now() - 90000000, version: '2.0.0' };
  fs.writeFileSync(file, JSON.stringify(old));
  const messages = [];
  const send = message => messages.push(message);
  let requests = 0;
  const online = async () => {
    requests++;
    return Response.json({ name: 'polishup-cli', version: '3.0.0' });
  };
  await check(send, async () => { requests++; throw Error('offline'); });
  await check(send, online);
  assert.equal(requests, 1);
  assert.deepEqual(messages, []);
  const failed = JSON.parse(fs.readFileSync(file));
  assert.deepEqual(failed.lastSuccess, old);
  assert.equal(failed.version, undefined);
  assert.ok(failed.time > old.time);
  fs.writeFileSync(file, JSON.stringify({ ...failed, time: old.time }));
  await check(send, online);
  assert.equal(requests, 2);
  assert.match(messages[0], /3\.0\.0/);
});

test('native plugin command emits one user-facing message across processes and honors the opt-out', async t => {
  const { root, cache, env } = fixture(t);
  env.CLAUDE_PLUGIN_ROOT = path.resolve(import.meta.dirname, '..');
  const config = JSON.parse(fs.readFileSync(new URL('../hooks/hooks.json', import.meta.url)));
  const { command } = config.hooks.SessionStart[0].hooks[0];
  fs.mkdirSync(cache, { recursive: true });
  fs.writeFileSync(path.join(cache, 'github.json'), JSON.stringify({ time: Date.now(), version: '99.0.0' }));
  const run = async () => (await promisify(exec)(command, { cwd: root, env, timeout: 5000 })).stdout;
  env.POLISHUP_NO_NOTICES = '1';
  assert.equal(await run(), '');
  env.POLISHUP_NO_NOTICES = '0';
  const messages = (await Promise.all([run(), run()])).filter(Boolean);
  assert.equal(messages.length, 1);
  const message = JSON.parse(messages[0]);
  assert.deepEqual(Object.keys(message), ['systemMessage']);
  assert.match(message.systemMessage, /99\.0\.0.*plugin manager/);
  assert.equal(await run(), '');
});

for (const agent of ['codex', 'claude', 'gemini', 'opencode', 'omp', 'pi']) {
  for (const scope of ['project', 'user']) test(`${agent} ${scope} notices install, display once and uninstall`, async t => {
    const { root, cache, env, target } = fixture(t);
    const dest = target(agent, scope);
    const file = syncNotices(dest, false, true);
    assert.ok(!fs.existsSync(file));
    fs.mkdirSync(dest.skillDir, { recursive: true });
    installFiles(dest.skillDir);
    fs.writeFileSync(path.join(dest.skillDir, '.polishup-install.json'), JSON.stringify({ version: '1.0.0', consumers: [dest.consumer] }));
    fs.mkdirSync(cache, { recursive: true });
    fs.writeFileSync(path.join(cache, 'latest.json'), JSON.stringify({ time: Date.now(), version: '1.1.0' }));
    syncNotices(dest);
    syncNotices(dest);
    const source = fs.readFileSync(file, 'utf8');
    const entries = ['opencode', 'omp', 'pi'].includes(agent) ? null : JSON.parse(source).hooks.SessionStart;
    if (entries) assert.equal(entries.length, 1);
    const cwd = entries && scope === 'project' ? path.join(root, 'nested ü', 'app') : dest.configRoot;
    fs.mkdirSync(cwd, { recursive: true });
    const run = (hasUI = true) => {
      const command = entries?.[0].hooks[0].command;
      const result = spawnSync(command || process.execPath, entries ?
        [] : agent === 'omp' || agent === 'pi' ?
        ['--input-type=module', '-e', `import plugin from './extensions/polishup/index.js';
          plugin({on(event, handler) {
            if (event !== 'session_start') throw Error(event);
            handler({}, {hasUI:${hasUI}, ui:{notify:message=>console.log(JSON.stringify({systemMessage:message}))}});
          }})`] :
        ['--input-type=module', '-e', `import plugin from './plugins/polishup/tui.js';plugin.setup({ui:{toast:{show:({message})=>console.log(JSON.stringify({systemMessage:message}))}}})`],
      { cwd, shell: Boolean(entries), env, encoding: 'utf8', timeout: 5000 });
      assert.equal(result.status, 0, result.stderr);
      return result.stdout;
    };
    if (agent === 'omp') assert.equal(run(false), '');
    assert.ok(JSON.parse(run()).systemMessage.includes(`--agent ${agent} --scope ${scope}`));
    assert.equal(run(), '');
    syncNotices(dest, true);
    assert.ok(!fs.existsSync(file));
    assert.ok(!fs.existsSync(path.join(dest.configRoot, 'polishup-hooks')));
  });
}

test('existing settings and locally modified hook files survive maintenance', t => {
  const dest = fixture(t).target('claude');
  const file = syncNotices(dest, false, true);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const existing = { theme: 'light', hooks: { SessionStart: [{ hooks: [{ command: 'other' }] }] } };
  fs.writeFileSync(file, JSON.stringify(existing));
  syncNotices(dest);
  syncNotices(dest, true);
  assert.deepEqual(JSON.parse(fs.readFileSync(file)), existing);
  fs.writeFileSync(file, '{broken');
  assert.throws(() => syncNotices(dest));
  assert.equal(fs.readFileSync(file, 'utf8'), '{broken');
  fs.rmSync(file);
  syncNotices(dest);
  const script = path.join(dest.configRoot, 'polishup-hooks', 'notify.mjs');
  fs.appendFileSync(script, '// custom');
  assert.throws(() => syncNotices(dest, true), /Preserved/);
  assert.ok(fs.readFileSync(script, 'utf8').endsWith('// custom'));
});
