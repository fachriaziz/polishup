import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { compareVersions } from './installations.mjs';
import { driverDigest, fingerprint, hash, liveRoot, locked, protocol, readState, retire } from './live-runtime.mjs';
const assets = ['live-runtime.mjs', 'live-session.mjs', 'live-editor.mjs', 'live-agent.mjs', 'live-verification.mjs', 'live-color.mjs', 'live-color-NOTICE.txt', 'live.css',
  'mark.svg', 'plus-jakarta-sans.woff2', 'plus-jakarta-sans-OFL.txt'];
const sources = {
  'mark.svg': '../assets/readme/mark.svg',
  'live-color.mjs': '../skills/polishup/scripts/color.mjs',
  'live-color-NOTICE.txt': '../skills/polishup/scripts/NOTICE.txt'
};
const asset = name => fileURLToPath(new URL(sources[name] ?? name, import.meta.url));

function provision(root, version, driver) {
  const source = path.dirname(fileURLToPath(import.meta.resolve('playwright-core/package.json')));
  const pkg = JSON.parse(fs.readFileSync(path.join(source, 'package.json'), 'utf8'));
  if (pkg.name !== 'playwright-core' || pkg.version !== driver || fingerprint(source) !== driverDigest) {
    throw Error('Playwright driver did not match the pinned package.');
  }
  const stage = fs.mkdtempSync(path.join(root, '.stage-'));
  try {
    for (const name of assets) fs.copyFileSync(asset(name), path.join(stage, name));
    fs.writeFileSync(path.join(stage, 'version'), version);
    const copy = path.join(stage, 'driver');
    // The package and personal runtime can be on different Windows drives.
    // Copy the verified tree without resolving one drive relative to the other.
    fs.mkdirSync(copy);
    for (const child of fs.readdirSync(source, { recursive: true })) {
      const from = path.join(source, child);
      const to = path.join(copy, child);
      const stat = fs.lstatSync(from);
      if (stat.isDirectory()) fs.mkdirSync(to);
      else if (stat.isFile()) fs.copyFileSync(from, to);
      else throw Error('Unexpected file in Live driver.');
    }
    const id = fingerprint(stage, { verifyDriver: true });
    const dest = path.join(root, id);
    if (!fs.existsSync(dest)) fs.renameSync(stage, dest);
    else if (fingerprint(dest) !== id) throw Error('Existing Live files changed. Inspect ' + dest);
    return id;
  } finally {
    fs.rmSync(stage, { recursive: true, force: true });
  }
}

function consumerKey({ agent, skillDir, profile, native }) {
  const dir = process.platform === 'win32' ? skillDir.toLowerCase() : skillDir;
  return hash(JSON.stringify([agent, dir, profile ?? null, Boolean(native)]));
}

// Preview and commit use the same decision. Commit always reads again under the lock.
function runtimePlan(root, keys, action, metadata) {
  const old = readState(root);
  const removing = action === 'uninstall';
  const consumers = new Set(old?.consumers);
  for (const key of keys) removing ? consumers.delete(key) : consumers.add(key);
  if (removing && (!old || old.consumers.length === consumers.size)) return;

  let kind = removing ? (consumers.size ? 'Keep' : 'Release') : 'Reuse';
  if (!removing && old && compareVersions(metadata.version, old.version) < 0) {
    const dir = path.join(root, old.id);
    if (!fs.existsSync(dir) || fingerprint(dir) !== old.id) {
      throw Error('Newer Live runtime has missing or changed files. Check it with the newer installer.');
    }
  } else if (!removing) {
    const dir = old && path.join(root, old.id);
    if (!old) kind = 'Install';
    else if (old.version !== metadata.version || old.driver !== metadata.dependencies['playwright-core'] ||
      !fs.existsSync(dir) || fingerprint(dir, { verifyDriver: true }) !== old.id ||
      assets.some(name => !fs.existsSync(path.join(dir, name)) ||
        !fs.readFileSync(path.join(dir, name)).equals(fs.readFileSync(asset(name))))) kind = 'Replace';
  }
  return { kind, old, consumers: [...consumers] };
}

export function syncLive(targets, action, metadata, home, { dryRun = false } = {}) {
  const keys = targets.filter(t => t.scope === 'user' && t.agent !== 'manual').map(consumerKey);
  if (!keys.length) return;
  const root = liveRoot(home);
  if (dryRun) {
    const plan = runtimePlan(root, keys, action, metadata);
    if (plan) return { kind: plan.kind, consumers: plan.consumers.length };
    return;
  }
  if (action === 'uninstall' && !fs.existsSync(root)) return;
  fs.mkdirSync(root, { recursive: true, mode: 0o700 });
  return locked(root, () => {
    const plan = runtimePlan(root, keys, action, metadata);
    if (!plan) return;
    const { kind, old, consumers } = plan;
    const receipt = path.join(root, 'runtime.json');
    let next = old;
    if (kind === 'Install' || kind === 'Replace') {
      const { version, dependencies: { 'playwright-core': driver } } = metadata;
      if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error('Invalid runtime version.');
      next = { protocol, version, driver, id: provision(root, version, driver) };
    }
    if (!consumers.length) fs.unlinkSync(receipt);
    else if (next !== old || consumers.length !== old.consumers.length ||
        consumers.some((key, index) => key !== old.consumers[index])) {
      const temp = path.join(root, '.receipt-' + randomUUID());
      try {
        fs.writeFileSync(temp, JSON.stringify({ ...next, consumers }), { flag: 'wx', mode: 0o600 });
        fs.renameSync(temp, receipt);
      } catch (error) {
        fs.rmSync(temp, { force: true });
        if (next !== old && next.id !== old?.id) retire(root, next.id);
        throw error;
      }
    }
    if (old && (!consumers.length || old.id !== next.id)) retire(root, old.id);
    return { version: next.version, consumers: consumers.length,
      launcher: consumers.length ? path.join(root, next.id, 'live-runtime.mjs') : undefined };
  });
}
