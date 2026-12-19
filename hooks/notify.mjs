// Also installed standalone. Keep this module independent of npm dependencies.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';

export const stableVersion = value => typeof value === 'string' && /^(0|[1-9]\d{0,14})(\.(0|[1-9]\d{0,14})){2}$/.test(value);

export function compareVersions(a, b) {
  const left = a.split('.').map(Number), right = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (left[i] !== right[i]) return left[i] > right[i] ? 1 : -1;
  return 0;
}

export async function latestVersion(fetchImpl, timeout, noticesOnly = false, plugin = false) {
  const url = plugin ? 'https://raw.githubusercontent.com/fachriaziz/polishup/main/package.json'
    : 'https://registry.npmjs.org/polishup-cli/latest';
  const response = await fetchImpl(url, {
    signal: AbortSignal.timeout(timeout), redirect: 'error',
  });
  if (!response.ok) throw new Error(`Update registry returned HTTP ${response.status}.`);
  const data = await response.json();
  if (data?.name !== 'polishup-cli' || !stableVersion(data.version)) throw new Error('Invalid update package identity or version.');
  if (noticesOnly && stableVersion(data.polishupRuntime) && compareVersions(data.polishupRuntime, data.version) <= 0) {
    return data.polishupRuntime;
  }
  return data.version;
}

function read(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}

function save(file, data) {
  const temp = file + '.' + randomUUID();
  fs.writeFileSync(temp, JSON.stringify(data), { flag: 'wx', mode: 0o600 });
  fs.renameSync(temp, file);
}

// Share the registry result across projects. Never store project paths or session data.
async function cachedVersion(dir, fetchImpl, plugin) {
  const file = path.join(dir, plugin ? 'github.json' : 'latest.json');
  const cached = read(file);
  const age = Date.now() - cached?.time;
  if (age >= 0 && age < 86400000) return cached.version;
  const lock = file + '.lock';
  const stat = fs.statSync(lock, { throwIfNoEntry: false });
  if (stat && Date.now() - stat.mtimeMs > 60000) fs.unlinkSync(lock);
  fs.writeFileSync(lock, '', { flag: 'wx' });
  try {
    const time = Date.now();
    save(file, { time });
    const version = await latestVersion(fetchImpl, 1200, true, plugin);
    save(file, { time, version });
    return version;
  } finally { fs.unlinkSync(lock); }
}

export async function notify(agent, scope, send, {
  root = path.dirname(import.meta.dirname), cache = path.join(os.homedir(), '.polishup', 'notifications'), fetchImpl = fetch,
} = {}) {
  if (process.env.POLISHUP_NO_NOTICES === '1' || process.env.CI && process.env.CI !== '0' && process.env.CI !== 'false') return;
  try {
    const plugin = agent === 'plugin';
    const skill = path.join(root, 'skills', 'polishup');
    const record = read(plugin ? path.join(root, 'package.json') : path.join(skill, '.polishup-install.json'));
    if (record?.private || !stableVersion(record?.version)) return;
    if (!plugin && !record.consumers?.some(c => c.agent === agent && c.scope === scope)) return;
    fs.mkdirSync(cache, { recursive: true, mode: 0o700 });
    const key = createHash('sha256').update(root + ':' + agent).digest('hex');
    const file = path.join(cache, key + '.json');
    const required = ['SKILL.md', 'references/writing/rules.md', 'references/code/rules.md',
      'references/ui-ux/rules.md', 'references/ui-ux/visual-defaults.md'];
    const missing = required.find(name => !fs.statSync(path.join(skill, name), { throwIfNoEntry: false })?.isFile());
    const seen = read(file);
    if (missing) {
      if (seen?.missing !== missing) {
        await send(`PolishUp is missing ${missing}. Reinstall it with the original installer.`);
        save(file, { ...seen, missing });
      }
      return;
    }
    if (seen?.missing) save(file, { ...seen, missing: false });
    const version = await cachedVersion(cache, fetchImpl, plugin);
    if (!stableVersion(version) || compareVersions(version, record.version) <= 0 || seen?.version === version) return;
    const action = plugin ? 'Use your plugin manager or run npx polishup-cli update.' : `Run npx polishup-cli update --agent ${agent} --scope ${scope}`;
    await send(`PolishUp ${version} available (installed ${record.version}). ${action}`);
    save(file, { version });
  } catch { /* Offline, busy or read-only. A notice must never prevent a session. */ }
}

export function start(agent, scope) {
  return notify(agent, scope, systemMessage => console.log(JSON.stringify({ systemMessage })));
}
