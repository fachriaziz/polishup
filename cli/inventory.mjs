import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { PLUGIN_HOSTS, pluginCommands, pluginInvocation, repository } from './plugins.mjs';
import { getTarget, projectRootFor } from './hosts.mjs';
import { stableVersion } from '../hooks/notify.mjs';

const execute = promisify(execFile);
const id = 'polishup@polishup-local';

export function nativeRows(agent, data, project) {
  const rows = agent === 'codex' ? data.installed : data;
  if (!Array.isArray(rows)) throw new Error('Unrecognized plugin list');
  return rows.flatMap(row => {
    if (agent === 'copilot' && (row.name !== 'polishup' || row.marketplace !== 'polishup-local' || row.source !== 'installed')) return [];
    if (agent === 'codex' && (row.pluginId !== id || row.installed !== true)) return [];
    if (agent === 'claude' && (row.id !== id || !['project', 'user'].includes(row.scope))) return [];
    if (agent === 'claude' && row.scope === 'project' &&
      (!row.projectPath || path.relative(project, row.projectPath))) return [];
    if (agent === 'antigravity' && (row.name !== 'polishup' || !row.skills?.includes('polishup'))) return [];
    return [{ agent, scope: agent === 'claude' ? row.scope : 'user',
      version: stableVersion(row.version) ? row.version : undefined, disabled: row.enabled === false }];
  });
}

function marketplaceRegistered(agent, data) {
  const list = agent === 'codex' ? data.marketplaces : data;
  if (!Array.isArray(list)) throw new Error('Unrecognized marketplace list');
  const existing = list.find(item => item.name === 'polishup-local');
  if (!existing) return false;
  const source = agent === 'codex' ? existing.marketplaceSource?.source :
    existing.source === 'github' ? existing.repo : existing.url;
  if (![repository, 'https://github.com/' + repository, 'https://github.com/' + repository + '.git',
    'git@github.com:' + repository + '.git'].includes(source)) throw new Error('Marketplace source mismatch');
  return true;
}

// Only probe a fresh manager when planning a selected installation.
export async function nativeInventory({ home = os.homedir(), env = process.env, cwd = process.cwd(),
  run = execute, resolve = pluginInvocation, agents = [], scope, profile, probe = false, preview = false } = {}) {
  const project = projectRootFor(cwd, home);
  const roots = {
    copilot: path.join(env.COPILOT_HOME || path.join(home, '.copilot'), 'installed-plugins'),
    codex: path.join(env.CODEX_HOME || path.join(home, '.codex'), 'plugins', 'cache', 'polishup-local', 'polishup'),
    claude: path.join(env.CLAUDE_CONFIG_DIR || path.join(home, '.claude'), 'plugins'),
    antigravity: path.join(home, '.gemini', 'config', 'plugins', 'polishup'),
  };
  const warnings = [], unknown = [], available = [], registered = [];
  const result = { entries: [], warnings, unknown, available, registered };
  const warn = (agent, message) => {
    unknown.push(agent);
    warnings.push(agent + ': ' + message);
  };
  function trustedLauncher(agent) {
    const launcher = resolve(agent, { env });
    for (const file of [launcher.executable, ...launcher.prefix]) {
      const relative = path.relative(project, fs.realpathSync(file));
      if (!relative.startsWith('..' + path.sep) && !path.isAbsolute(relative)) throw new Error('Project launcher');
    }
    return launcher;
  }
  const groups = await Promise.all(Object.entries(roots).map(async ([agent, root]) => {
    if ((agents.length && !agents.includes(agent)) || (scope === 'project' && agent !== 'claude') || (!probe && !fs.existsSync(root))) return [];
    let launcher;
    try { launcher = trustedLauncher(agent); }
    catch {
      if (agent === 'copilot' && fs.existsSync(root)) {
        try {
          if (!fs.readdirSync(root).length) return [];
        } catch { /* Keep the warning if the directory cannot be inspected. */ }
      }
      if (fs.existsSync(root)) warn(agent, 'native status unknown. Check the host plugin list.');
      return [];
    }
    try {
      const { executable, prefix } = launcher;
      // Some CLIs initialize their config even on list. Never bootstrap them for a preview.
      if (preview && !fs.existsSync(root)) {
        available.push(agent);
        return [];
      }
      const query = async (...args) => {
        const filter = agent === 'codex' && !args.length && registered.includes(agent) ? ['--marketplace', 'polishup-local'] : [];
        const { stdout } = await run(executable, [...prefix, 'plugin', ...args, 'list', '--json', ...filter], {
          env, cwd, timeout: 5000, killSignal: 'SIGKILL', maxBuffer: 1024 * 1024, windowsHide: true,
        });
        return JSON.parse(stdout);
      };
      // Codex can contact remote catalogs even for a plain plugin list.
      // A fresh install needs only the local marketplace registry.
      if (agent === 'codex') {
        const registeredHere = marketplaceRegistered(agent, await query('marketplace'));
        if (registeredHere) registered.push(agent);
        const cache = path.dirname(path.dirname(root));
        const otherCopy = fs.existsSync(cache) && fs.readdirSync(cache).some(name =>
          name !== 'polishup-local' && fs.existsSync(path.join(cache, name, 'polishup')));
        if (otherCopy) throw new Error('Marketplace source mismatch');
        if (!registeredHere && !fs.existsSync(root)) {
          available.push(agent);
          return [];
        }
      }
      const data = await query();
      const rows = nativeRows(agent, data, project);
      const list = agent === 'codex' ? data.installed : data;
      if (list.some(row => agent === 'codex' ? row.name === 'polishup' && row.pluginId !== id :
        agent === 'claude' ? row.id?.startsWith('polishup@') && row.id !== id :
        agent === 'copilot' && row.name === 'polishup' && row.source === 'installed' && row.marketplace !== 'polishup-local')) {
        throw new Error('Marketplace source mismatch');
      }
      if (agent === 'codex' && rows.length && !registered.includes(agent)) throw new Error('Marketplace source mismatch');
      if (agent === 'claude' && (probe || rows.length)) {
        if (marketplaceRegistered(agent, await query('marketplace'))) registered.push(agent);
        else if (rows.length) throw new Error('Marketplace source mismatch');
      }
      if (agent === 'copilot') {
        const commands = pluginCommands(agent, 'install', 'user', env);
        if (rows.length && commands.length > 1) throw new Error('Marketplace source mismatch');
      }
      available.push(agent);
      return rows;
    } catch (error) {
      warn(agent, /source/.test(error.message) ? 'verify the polishup-local marketplace source.' :
        'native status unknown. Check the host plugin list.');
      return [];
    }
  }));
  result.entries = groups.flat();
  if (profile || scope === 'project' || (agents.length && !agents.includes('hermes'))) return result;
  try {
    const { configRoot } = getTarget({ agent: 'hermes', scope: 'user', home, env, cwd });
    if (probe) {
      try { trustedLauncher('hermes'); available.push('hermes'); }
      catch { /* The Hub lock is still useful without the CLI. */ }
    }
    const lock = path.join(configRoot, 'skills', '.hub', 'lock.json');
    if (fs.existsSync(lock)) {
      const item = JSON.parse(fs.readFileSync(lock, 'utf8')).installed.polishup;
      if (item?.identifier === repository + '/skills/polishup') result.entries.push({ agent: 'hermes', scope: 'user' });
      else if (item) warn('hermes', 'another source owns the polishup skill.');
    }
  } catch { warn('hermes', 'unable to inspect the active Skills Hub profile.'); }
  return result;
}

// A host can support explicit native setup without being a safe automatic default.
export function installChoices(agents, scope, inventory, { profile, standalone = false, context = {} } = {}) {
  return agents.map(agent => {
    const choice = { agent, method: 'standalone', reason: 'Skill folder' };
    if (!Object.hasOwn(PLUGIN_HOSTS, agent) ||
        (agent === 'hermes' && profile) || (scope === 'project' && agent !== 'claude')) return choice;
    if (inventory.unknown.includes(agent)) throw new Error(inventory.warnings.find(line => line.startsWith(agent + ':')));
    const installed = inventory.entries.find(entry => entry.agent === agent && entry.scope === scope);
    const folder = getTarget({ ...context, agent, scope }).skillDir;
    const exists = Boolean(fs.lstatSync(folder, { throwIfNoEntry: false }));
    if (installed) {
      if (exists && agent !== 'hermes') throw new Error(agent + ': native and standalone copies found. Review status before installing.');
      if (standalone) throw new Error(agent + ': native installation found. Remove it before switching to standalone.');
      return { agent, method: 'keep', reason: installed.disabled ? 'Native disabled. Enable in the host.' : 'Native installed. Use Update to refresh.' };
    }
    if (exists) return { ...choice, reason: 'Existing skill folder' };
    if (!inventory.available.includes(agent)) return { ...choice, reason: 'Native manager unavailable' };
    if (standalone) return choice;
    const preferred = scope === 'user' && ['codex', 'claude', 'copilot'].includes(agent);
    return { agent, method: preferred ? 'native' : 'standalone', customizable: true,
      reason: preferred ? 'Host plugin manager' : scope === 'project' ? 'Project skill folder' : 'Managed updates via PolishUp CLI' };
  });
}

export function managementGroups(entries) {
  const groups = new Map();
  for (const { target, profile, native } of entries) {
    const key = native ? 'native:' + target.agent + ':' + target.scope : target.skillDir;
    if (!groups.has(key)) groups.set(key, { agents: [], scope: target.scope, profile, native });
    groups.get(key).agents.push(target.agent);
  }
  return [...groups.values()];
}
