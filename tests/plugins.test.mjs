import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../cli/index.mjs', import.meta.url));
const api = () => import('../cli/plugins.mjs');

test('mutating native operations reject launchers inside the active project', async t => {
  const { runPlugins } = await api();
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'polishup-launcher-check-'));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  fs.mkdirSync(path.join(project, '.git'));
  const launcher = path.join(project, 'native-cli.cjs');
  fs.writeFileSync(launcher, '// fixture');
  await assert.rejects(runPlugins({ agents: ['codex'], action: 'update' }, {
    cwd: project,
    resolve: () => ({ executable: process.execPath, prefix: [launcher] }),
    run: () => assert.fail('The host must not start'),
  }), /launcher is inside/);
});

test('native Antigravity and Hermes use their own user-level managers', async () => {
  const { pluginCommands, pluginInvocation } = await api();
  for (const agent of ['antigravity', 'hermes']) {
    assert.throws(() => pluginCommands(agent, 'install', 'project'), /scope user/);
    const result = spawnSync(process.execPath, [cli, 'install', '--native', '--agent', agent, '--dry-run', '--no-input'], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.ok(result.stdout.includes(agent === 'hermes' ? 'hermes skills install fachriaziz/polishup/skills/polishup' :
      'agy plugin install https://github.com/fachriaziz/polishup'));
    assert.doesNotMatch(result.stdout, /check npm daily/);
  }
  assert.throws(() => pluginInvocation('antigravity', { launcher: 'antigravity.exe' }), /agy CLI/);
  assert.throws(() => pluginCommands('antigravity', 'update'), /no plugin update/);
  assert.deepEqual(pluginCommands('antigravity', 'uninstall'), [['plugin', 'uninstall', 'polishup']]);
  for (const action of ['update', 'uninstall']) assert.deepEqual(pluginCommands('hermes', action), [['skills', action, 'polishup']]);
});

test('an interrupted native process cancels remaining steps and releases the listener', async t => {
  const { runPlugins } = await api();
  const before = process.listenerCount('SIGINT');
  const events = [];
  const script = process.platform === 'win32' ? 'process.exit(130)' : "process.kill(process.pid, 'SIGINT')";
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'polishup-native-cancel-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const entry = path.join(root, 'fixture.cjs');
  fs.writeFileSync(entry, script);
  await assert.rejects(runPlugins({ agents: ['codex'], action: 'install' }, {
    resolve: () => ({ executable: process.execPath, prefix: [entry] }),
    report: (_agent, _args, status) => events.push(status),
  }), /Cancelled/);
  assert.deepEqual(events, ['cancelled', 'not run']);
  assert.equal(process.listenerCount('SIGINT'), before);
});

test('native plugin operations use host managers and a durable Git source', async () => {
  const { pluginCommands } = await api();
  assert.deepEqual(pluginCommands('codex', 'install', 'user'), [
    ['plugin', 'marketplace', 'add', 'fachriaziz/polishup'],
    ['plugin', 'add', 'polishup@polishup'],
  ]);
  assert.deepEqual(pluginCommands('codex', 'update', 'user'), [
    ['plugin', 'marketplace', 'upgrade', 'polishup'], ['plugin', 'add', 'polishup@polishup'],
  ]);
  assert.deepEqual(pluginCommands('codex', 'uninstall', 'user'), [['plugin', 'remove', 'polishup@polishup']]);
  assert.deepEqual(pluginCommands('claude', 'install', 'project'), [
    ['plugin', 'marketplace', 'add', 'fachriaziz/polishup'],
    ['plugin', 'install', 'polishup@polishup', '--scope', 'project'],
  ]);
  assert.deepEqual(pluginCommands('claude', 'update', 'user'), [
    ['plugin', 'marketplace', 'update', 'polishup'],
    ['plugin', 'update', 'polishup@polishup', '--scope', 'user'],
  ]);
  assert.deepEqual(pluginCommands('claude', 'uninstall', 'user'), [
    ['plugin', 'uninstall', 'polishup@polishup', '--scope', 'user'],
  ]);
  assert.throws(() => pluginCommands('codex', 'install', 'project'), /personal|user/);
  assert.throws(() => pluginCommands('opencode', 'install', 'user'), /Codex|Claude/);
  assert.throws(() => pluginCommands('codex', 'anything', 'user'), /action/);
});

test('native execution preserves argument boundaries, stops after failure and keeps the marketplace on removal', async () => {
  const { runPlugins } = await api();
  const request = { agents: ['codex'], action: 'install', scope: 'user' };
  const resolve = () => ({ executable: process.execPath, prefix: [] });
  const calls = [];
  await runPlugins(request, {
    resolve,
    run: async (file, args) => { calls.push([file, args]); },
  });
  assert.equal(calls.length, 2);
  assert.equal(calls[0][0], fs.realpathSync(process.execPath));
  assert.equal(calls[0][1].at(-1), 'fachriaziz/polishup');
  let count = 0;
  await assert.rejects(runPlugins(request, {
    resolve, run: async () => { count++; throw new Error('native failed'); },
  }), /native failed/);
  assert.equal(count, 1);
});

test('Windows npm launchers use Node directly without a shell or PowerShell execution-policy change', async t => {
  const { pluginInvocation } = await api();
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'polishup plugin ü '));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const pkg = path.join(root, 'node_modules/@openai/codex');
  fs.mkdirSync(path.join(pkg, 'bin'), { recursive: true });
  fs.writeFileSync(path.join(pkg, 'package.json'), JSON.stringify({ name: '@openai/codex', bin: { codex: 'bin/codex.js' } }));
  fs.writeFileSync(path.join(pkg, 'bin/codex.js'), '');
  const launcher = path.join(root, 'codex.cmd'); fs.writeFileSync(launcher, '');
  const resolved = pluginInvocation('codex', { platform: 'win32', launcher });
  assert.equal(resolved.executable, process.execPath);
  assert.deepEqual(resolved.prefix, [fs.realpathSync(path.join(pkg, 'bin/codex.js'))]);
  fs.writeFileSync(path.join(pkg, 'package.json'), JSON.stringify({ name: '@openai/codex', bin: { codex: '../outside.js' } }));
  assert.throws(() => pluginInvocation('codex', { platform: 'win32', launcher }), /launcher|entry|outside/);
});

test('CLI plugin previews need no host executable, do not alter files and reject unsupported targets', t => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'polishup-plugin-preview-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  // The preview must not discover a developer's installed plugins or host CLI.
  const env = { HOME: cwd, USERPROFILE: cwd, PATH: cwd, SystemRoot: process.env.SystemRoot };
  const result = spawnSync(process.execPath, [cli, 'install', '--plugin', '--agent', 'codex', '--dry-run', '--no-input'], { cwd, env, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /codex plugin marketplace add fachriaziz\/polishup/);
  assert.deepEqual(fs.readdirSync(cwd), []);
  const invalid = spawnSync(process.execPath, [cli, 'install', '--plugin', '--agent', 'opencode', '--no-input'], { cwd, env, encoding: 'utf8' });
  assert.notEqual(invalid.status, 0);
  assert.match(invalid.stderr, /Codex|Claude/);
});

test('native batches retain completed work and report failed, cancelled and unstarted stages', async () => {
  const { runPlugins } = await api();
  for (const reason of ['Cancelled.', 'host error']) {
    const events = [];
    const completed = [];
    let calls = 0;
    await assert.rejects(runPlugins({ agents: ['codex', 'claude'], action: 'install' }, {
      resolve: () => ({ executable: process.execPath, prefix: [] }),
      run: async () => { if (++calls === (reason === 'Cancelled.' ? 1 : 4)) throw new Error(reason); },
      report: (agent, args, status) => events.push([agent, args[1], status]),
      onComplete: agent => completed.push(agent),
    }), error => error.message === reason);
    assert.deepEqual(completed, reason === 'Cancelled.' ? [] : ['codex']);
    assert.deepEqual(events.map(event => event[2]), reason === 'Cancelled.'
      ? ['cancelled', 'not run', 'not run', 'not run']
      : ['completed', 'completed', 'completed', 'failed']);
    assert.deepEqual(events[2].slice(0, 2), ['claude', 'marketplace']);
  }
});
