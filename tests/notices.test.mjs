import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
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
});

test('native plugin command emits only a user-facing message and honors the opt-out', t => {
  const { root, cache, env } = fixture(t);
  env.CLAUDE_PLUGIN_ROOT = path.resolve(import.meta.dirname, '..');
  const config = JSON.parse(fs.readFileSync(new URL('../hooks/hooks.json', import.meta.url)));
  const { command } = config.hooks.SessionStart[0].hooks[0];
  fs.mkdirSync(cache, { recursive: true });
  fs.writeFileSync(path.join(cache, 'github.json'), JSON.stringify({ time: Date.now(), version: '99.0.0' }));
  const run = () => {
    const result = spawnSync(command, { cwd: root, env, shell: true, encoding: 'utf8', timeout: 5000 });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  };
  env.POLISHUP_NO_NOTICES = '1';
  assert.equal(run(), '');
  env.POLISHUP_NO_NOTICES = '0';
  const message = JSON.parse(run());
  assert.deepEqual(Object.keys(message), ['systemMessage']);
  assert.match(message.systemMessage, /99\.0\.0.*plugin manager/);
  assert.equal(run(), '');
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
      { cwd: dest.configRoot, shell: Boolean(entries), env, encoding: 'utf8', timeout: 5000 });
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
