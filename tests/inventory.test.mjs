import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { nativeRows, nativeInventory, managementGroups, installChoices } from '../cli/inventory.mjs';
import { latestVersion } from '../hooks/notify.mjs';
import { pluginCommands } from '../cli/plugins.mjs';

test('guided defaults depend on each host, scope and existing installation', t => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'methods-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const context = { home, cwd: home, env: {} };
  const agents = ['codex', 'claude', 'copilot', 'opencode', 'hermes', 'antigravity'];
  const inventory = { available: agents, unknown: [], entries: [] };
  const choose = (scope, standalone = false) => installChoices(agents, scope, inventory, { context, standalone });
  assert.deepEqual(choose('user').map(row => row.method),
    ['native', 'native', 'native', 'standalone', 'standalone', 'standalone']);
  assert.ok(choose('user', true).every(row => row.method === 'standalone'));
  assert.deepEqual(choose('project').filter(row => row.customizable).map(row => row.agent), ['claude']);
  fs.mkdirSync(path.join(home, '.agents', 'skills', 'polishup'), { recursive: true });
  assert.equal(choose('user')[0].method, 'standalone');
  inventory.entries.push({ agent: 'claude', scope: 'user', disabled: true });
  assert.equal(choose('user')[1].method, 'keep');
  assert.throws(() => choose('user', true), /before switching/);
  inventory.entries.push({ agent: 'codex', scope: 'user' });
  assert.throws(() => choose('user'), /native and standalone/);
});

test('an empty Copilot folder without a CLI is quiet, an unverified plugin is not', async t => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'pu-copilot-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const root = path.join(home, '.copilot', 'installed-plugins');
  fs.mkdirSync(root, { recursive: true });
  const probe = () => nativeInventory({ home, cwd: home, env: {}, agents: ['copilot'],
    resolve: () => { throw new Error('Missing CLI'); } });
  assert.deepEqual((await probe()).warnings, []);
  fs.mkdirSync(path.join(root, 'polishup-local'));
  assert.deepEqual((await probe()).unknown, ['copilot']);
});

test('fresh Codex probe avoids listing remote catalogs and protects other cached copies', async t => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'codex-probe-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const calls = [];
  const probe = () => nativeInventory({ home, cwd: home, env: {}, agents: ['codex'], probe: true,
    resolve: () => ({ executable: process.execPath, prefix: [] }),
    run: async (_, args) => { calls.push(args); return { stdout: '{"marketplaces":[]}' }; } });
  assert.deepEqual((await probe()).available, ['codex']);
  assert.deepEqual(calls, [['plugin', 'marketplace', 'list', '--json']]);
  fs.mkdirSync(path.join(home, '.codex', 'plugins', 'cache', 'another', 'polishup'), { recursive: true });
  assert.deepEqual((await probe()).unknown, ['codex']);
});

test('native setup verifies the marketplace and reuses only a matching registration', async t => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'source-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  for (const agent of ['codex', 'claude']) {
    const probe = repo => nativeInventory({ home, cwd: home, env: {}, agents: [agent], probe: true,
      resolve: () => ({ executable: process.execPath, prefix: [] }),
      run: async (_, args) => {
        const market = args.includes('marketplace');
        const entry = { name: 'polishup-local', source: 'github', repo, marketplaceSource: { source: 'https://github.com/' + repo + '.git' } };
        const data = agent === 'codex' ? (market ? { marketplaces: [entry] } : { installed: [] }) : market ? [entry] : [];
        return { stdout: JSON.stringify(data) };
      } });
    const good = await probe('fachriaziz/polishup');
    assert.deepEqual(good.registered, [agent]);
    assert.equal(pluginCommands(agent, 'install', 'user', {}, true).length, 1);
    const bad = await probe('other/polishup');
    assert.deepEqual(bad.unknown, [agent]);
    assert.throws(() => installChoices([agent], 'user', bad), /source/);
  }
});

test('notices check the native Git source separately from npm', async () => {
  const urls = [];
  const fetch = async url => {
    urls.push(url);
    return Response.json({ name: 'polishup-cli', version: '1.2.1' });
  };
  await latestVersion(fetch, 1000, true, true);
  await latestVersion(fetch, 1000, true);
  assert.deepEqual(urls, ['https://raw.githubusercontent.com/fachriaziz/polishup/main/package.json',
    'https://registry.npmjs.org/polishup-cli/latest']);
});

test('Copilot reuses only the matching marketplace and filters unrelated plugins', t => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'copilot-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const commands = () => pluginCommands('copilot', 'install', 'user', { COPILOT_HOME: home });
  assert.equal(commands().length, 2);
  const write = repo => fs.writeFileSync(path.join(home, 'settings.json'), JSON.stringify({
    extraKnownMarketplaces: { 'polishup-local': { source: { source: 'github', repo } } },
  }));
  write('fachriaziz/polishup');
  assert.deepEqual(commands(), [['plugin', 'install', 'polishup@polishup-local']]);
  write('another/repository');
  assert.throws(commands, /different source/);
  const item = { name: 'polishup', source: 'installed', marketplace: 'polishup-local' };
  assert.equal(nativeRows('copilot', [item, { ...item, marketplace: '' }]).length, 1);
});

test('native discovery matches the marketplace, scope and project', () => {
  const id = 'polishup@polishup-local';
  const project = process.cwd();
  const plugin = { id, scope: 'project', projectPath: project, version: '0.5.1' };
  assert.equal(nativeRows('claude', [plugin, { ...plugin, projectPath: path.dirname(project) },
    { ...plugin, id: 'polishup@other' }], project).length, 1);
  assert.equal(nativeRows('codex', { installed: [{ pluginId: id, installed: true, enabled: false }] }, project)[0].disabled, true);
  assert.equal(nativeRows('antigravity', [{ name: 'polishup', skills: ['other'] }], project).length, 0);
  assert.throws(() => nativeRows('codex', {}, project));
});

test('Hub ownership and host probe failures are reported separately', async t => {
  const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'inventory-')));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const hub = path.join(home, 'skills', '.hub');
  fs.mkdirSync(hub, { recursive: true });
  fs.mkdirSync(path.join(home, '.claude', 'plugins'), { recursive: true });
  fs.writeFileSync(path.join(hub, 'lock.json'), JSON.stringify({ installed: { polishup: { identifier: 'fachriaziz/polishup/skills/polishup' } } }));
  const found = await nativeInventory({ home, cwd: home, env: { HERMES_HOME: home },
    resolve: () => ({ executable: process.execPath, prefix: [] }),
    run: async () => { throw Error('timeout'); } });
  assert.equal(found.entries[0].agent, 'hermes');
  assert.match(found.warnings[0], /claude.*unknown/);
});

test('shared directories group consumers while profiles and native managers stay separate', () => {
  const rows = ['codex','antigravity'].map(agent => ({ target: { agent, scope: 'project', skillDir: '/shared' } }));
  rows.push({ target: { agent: 'codex', scope: 'user' }, native: true });
  const groups = managementGroups(rows);
  assert.deepEqual(groups[0].agents, ['codex', 'antigravity']);
  assert.equal(groups.length, 2);
});

test('documentation releases are available manually without a new runtime notice', async () => {
  const fetch = async () => Response.json({ name: 'polishup-cli', version: '1.2.1', polishupRuntime: '1.2.0' });
  assert.equal(await latestVersion(fetch, 1000, true), '1.2.0');
  assert.equal(await latestVersion(fetch, 1000), '1.2.1');
});
