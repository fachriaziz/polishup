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
  const limit = 1024 * 1024;
  const chunks = [];
  let bytes = 0;
  for await (const chunk of response.body) {
    bytes += chunk.byteLength;
    if (bytes > limit) throw new Error('Update metadata is too large.');
    chunks.push(chunk);
  }
  const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if (data?.name !== 'polishup-cli' || !stableVersion(data.version)) throw new Error('Invalid update package identity or version.');
  if (noticesOnly && stableVersion(data.polishupRuntime) && compareVersions(data.polishupRuntime, data.version) <= 0) {
    return data.polishupRuntime;
  }
  return data.version;
}

function read(file) {
  try {
    const stat = fs.lstatSync(file);
    if (!stat.isFile() || stat.size > 128 * 1024) return null;
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch { return null; }
}

function save(file, data) {
  const temp = file + '.' + randomUUID();
  const fd = fs.openSync(temp, 'wx', 0o600);
  try {
    try { fs.writeFileSync(fd, JSON.stringify(data)); }
    finally { fs.closeSync(fd); }
    fs.renameSync(temp, file);
  } catch (error) {
    fs.unlinkSync(temp);
    throw error;
  }
}

async function withClaim(file, work) {
  const lock = file + '.lock';
  const stat = fs.lstatSync(lock, { throwIfNoEntry: false });
  if (stat && !stat.isFile()) throw new Error('Unexpected notice lock type.');
  if (stat && Date.now() - stat.mtimeMs > 60000) fs.unlinkSync(lock);
  const claim = randomUUID();
  fs.writeFileSync(lock, JSON.stringify(claim), { flag: 'wx', mode: 0o600 });
  try { return await work(); }
  finally { if (read(lock) === claim) fs.unlinkSync(lock); }
}

function recent(cached) {
  const age = Date.now() - cached?.time;
  return age >= 0 && age < 86400000;
}

// Another installation may be fetching. Bound the wait to about one lookup timeout.
async function pendingVersion(file) {
  for (let delay = 20; delay <= 640 && fs.existsSync(file + '.lock'); delay *= 2) {
    await new Promise(resolve => setTimeout(resolve, delay));
  }
  const result = read(file);
  if (recent(result)) return result.version;
}

// Share the registry result across projects. A failed attempt still counts against the daily limit.
async function cachedVersion(dir, fetchImpl, plugin) {
  const file = path.join(dir, plugin ? 'github.json' : 'latest.json');
  const shared = read(file);
  if (recent(shared)) {
    if (shared.version || Date.now() - shared.time > 2000) return shared.version;
    return pendingVersion(file);
  }
  return withClaim(file, async () => {
    const cached = read(file);
    if (recent(cached)) return cached.version;
    const time = Date.now();
    // Older hooks also use time to throttle requests and version to decide delivery.
    const lastSuccess = stableVersion(cached?.version)
      ? { time: cached.time, version: cached.version } : cached?.lastSuccess;
    save(file, { time, lastSuccess });
    // Restart the daily window after a clock rollback without issuing a second request.
    if (cached?.time > time) return;
    const version = await latestVersion(fetchImpl, 1200, true, plugin);
    save(file, { time, version });
    return version;
  }).catch(error => {
    if (error?.code !== 'EEXIST') throw error;
    return pendingVersion(file);
  });
}

export function noticesDisabled() {
  return process.env.POLISHUP_NO_NOTICES === '1' || Boolean(process.env.CI && !['0', 'false'].includes(process.env.CI));
}

export async function notify(agent, scope, send, {
  root = path.dirname(import.meta.dirname), cache = path.join(os.homedir(), '.polishup', 'notifications'), fetchImpl = fetch,
} = {}) {
  if (noticesDisabled()) return;
  try {
    const plugin = agent === 'plugin';
    const skill = path.join(root, 'skills', 'polishup');
    const record = read(plugin ? path.join(root, 'package.json') : path.join(skill, '.polishup-install.json'));
    if (record?.private || !stableVersion(record?.version)) return;
    if (!plugin && !record.consumers?.some(c => c.agent === agent && c.scope === scope)) return;
    for (const dir of [path.dirname(cache), cache]) {
      fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
      if (!fs.lstatSync(dir).isDirectory()) return;
    }
    const key = createHash('sha256').update(root + ':' + agent).digest('hex');
    const file = path.join(cache, key + '.json');
    const required = ['SKILL.md', 'references/writing/rules.md', 'references/code/rules.md',
      'references/ui-ux/rules.md', 'references/ui-ux/visual-defaults.md',
      'references/live.md', 'references/live-editor.md', 'references/live-replies.md'];
    const missing = required.find(name => !fs.statSync(path.join(skill, name), { throwIfNoEntry: false })?.isFile());
    await withClaim(file, async () => {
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
    });
  } catch { /* Offline, busy or read-only. A notice must never prevent a session. */ }
}

export function start(agent, scope) {
  return notify(agent, scope, systemMessage => console.log(JSON.stringify({ systemMessage })));
}
