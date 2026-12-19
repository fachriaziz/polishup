import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { compareVersions, PACKAGE_NAME } from './installations.mjs';
import { projectRootFor } from './hosts.mjs';
import { stableVersion, latestVersion } from '../hooks/notify.mjs';

const REGISTRY = 'https://registry.npmjs.org/';

export async function checkUpdate(metadata, { fetchImpl = fetch, env = process.env } = {}) {
  if (metadata.private) return { kind: 'local' };
  if (env.POLISHUP_UPDATE_HANDOFF === metadata.version) return { kind: 'current' };
  let version;
  try { version = await latestVersion(fetchImpl, 8000); }
  catch (error) { throw new Error(`Could not check for updates: ${error.message}. The installation was not changed. Retry when the registry is available.`); }
  return compareVersions(version, metadata.version) > 0 ? { kind: 'newer', version } : { kind: 'current' };
}

export function updateInvocation(version, args, npmCli) {
  if (!stableVersion(version)) throw new Error('Invalid update version.');
  return { executable: process.execPath, args: [npmCli, 'exec', '--yes', '--ignore-scripts', `--registry=${REGISTRY}`,
    `--package=${PACKAGE_NAME}@${version}`, '--', 'polishup', 'update', ...args] };
}

export function forwardedTargetArgs({ agent, agents, scope, profile, destination, replace = false, plain = false, noInput = false }) {
  const selected = agents ?? (agent ? [agent] : []);
  return ['--agent', selected.join(','), '--scope', scope, ...(profile ? ['--profile', profile] : []),
    ...(destination ? ['--destination', destination] : []), ...(replace ? ['--replace'] : []),
    ...(plain ? ['--plain'] : []), ...(noInput ? ['--no-input'] : [])];
}

export function findNpmCli(env, cwd = process.cwd()) {
  const candidates = [
    path.join(path.dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js'),
    path.resolve(path.dirname(process.execPath), '../lib/node_modules/npm/bin/npm-cli.js'),
    env.npm_execpath && path.isAbsolute(env.npm_execpath) && path.join(path.dirname(env.npm_execpath), 'npm-cli.js'),
  ].filter(Boolean);
  const project = fs.realpathSync(projectRootFor(cwd));
  for (const file of candidates) {
    try {
      const entry = fs.realpathSync(file);
      const relative = path.relative(project, entry);
      if (!relative.startsWith('..' + path.sep) && !path.isAbsolute(relative)) continue;
      const npm = JSON.parse(fs.readFileSync(path.resolve(path.dirname(entry), '..', 'package.json'), 'utf8'));
      if (npm.name === 'npm' && fs.statSync(entry).isFile()) return entry;
    } catch { /* Try the next supported npm location. */ }
  }
  throw new Error(`npm-cli.js could not be located outside the project. Run npx ${PACKAGE_NAME}@latest update instead.`);
}

export async function runNewVersion(version, args, { cwd = process.cwd(), env = process.env, resolve = findNpmCli } = {}) {
  const invocation = updateInvocation(version, args, resolve(env, cwd));
  return new Promise((resolve, reject) => {
    const child = spawn(invocation.executable, invocation.args, {
      cwd, env: { ...env, POLISHUP_UPDATE_HANDOFF: version }, stdio: 'inherit', shell: false, windowsHide: true,
      timeout: 180000,
    });
    child.once('error', reject);
    child.once('close', (code, signal) => {
      if (code === 0) resolve();
      else reject(new Error(`The newer installer did not complete (${signal || `exit ${code}`}). Inspect its output before retrying.`));
    });
  });
}
