import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { detectHarnesses } from './detection.mjs';
import { projectRootFor } from './hosts.mjs';

export const PLUGIN_HOSTS = { codex: 'Codex / ChatGPT desktop', claude: 'Claude Code', antigravity: 'Antigravity CLI', hermes: 'Hermes Skills Hub', copilot: 'GitHub Copilot CLI' };
export const marketplaceId = 'polishup';
export const pluginId = 'polishup@' + marketplaceId;
export const repository = 'fachriaziz/polishup';

export function pluginCommands(agent, action, scope = 'user', env = process.env, registered = false) {
  if (!Object.hasOwn(PLUGIN_HOSTS, agent)) throw new Error(`Native setup supports ${Object.values(PLUGIN_HOSTS).join(', ')}.`);
  if (!['install', 'update', 'uninstall'].includes(action)) throw new Error('Invalid plugin action.');
  if (!['user', 'project'].includes(scope)) throw new Error('Invalid plugin scope.');
  if (agent === 'copilot') {
    if (scope !== 'user') throw new Error('Copilot CLI plugins require user scope.');
    const commands = [['plugin', action, pluginId]];
    const settings = path.join(env.COPILOT_HOME || path.join(os.homedir(), '.copilot'), 'settings.json');
    const marketplace = fs.existsSync(settings) && JSON.parse(fs.readFileSync(settings, 'utf8')).extraKnownMarketplaces?.[marketplaceId];
    if (marketplace && (marketplace.source?.source !== 'github' || marketplace.source.repo !== repository)) {
      throw new Error('The PolishUp marketplace in Copilot points to a different source.');
    }
    if (action === 'install' && !marketplace) commands.unshift(['plugin', 'marketplace', 'add', repository]);
    return commands;
  }
  if (agent === 'hermes' || agent === 'antigravity') {
    if (scope !== 'user') throw new Error('Use --scope user for native setup or omit --native for project skills.');
    if (agent === 'hermes') return [['skills', action, action === 'install' ? repository + '/skills/polishup' : 'polishup']];
    if (action === 'update') throw new Error('Antigravity CLI has no plugin update command. Check agy plugin list and manage the plugin in Antigravity.');
    return [['plugin', action, action === 'install' ? 'https://github.com/' + repository : 'polishup']];
  }
  if (agent === 'codex' && scope !== 'user') throw new Error('The native Codex CLI manages personal plugins. Use --scope user, or install a project-scoped skill without --plugin.');
  if (registered && action === 'install') {
    return [agent === 'codex' ? ['plugin', 'add', pluginId] : ['plugin', 'install', pluginId, '--scope', scope]];
  }
  if (agent === 'codex') {
    if (action === 'uninstall') return [['plugin', 'remove', pluginId]];
    return [action === 'install' ? ['plugin', 'marketplace', 'add', repository]
      : ['plugin', 'marketplace', 'upgrade', marketplaceId], ['plugin', 'add', pluginId]];
  }
  if (action === 'uninstall') return [['plugin', 'uninstall', pluginId, '--scope', scope]];
  return [action === 'install' ? ['plugin', 'marketplace', 'add', repository]
    : ['plugin', 'marketplace', 'update', marketplaceId], ['plugin', action, pluginId, '--scope', scope]];
}

export function pluginInvocation(agent, { env = process.env, platform = process.platform, launcher } = {}) {
  if (!Object.hasOwn(PLUGIN_HOSTS, agent)) throw new Error('Unsupported plugin host.');
  const detected = launcher ? undefined : detectHarnesses({ env, platform })[agent];
  const executable = launcher || (detected?.status === 'detected' ? detected.evidence : undefined);
  if (!executable) throw new Error(`${PLUGIN_HOSTS[agent]} CLI was not found. Install or update the host CLI, or use its native plugin manager. No host software was installed.`);
  if (agent === 'copilot' && /[\\/]copilot-shim[\\/]/i.test(executable)) throw new Error('Install the GitHub Copilot CLI. The VS Code shim cannot manage plugins.');
  if (agent === 'antigravity' && !/^agy(\.exe)?$/i.test(path.basename(executable))) throw new Error('Install the agy CLI and add it to PATH.');
  if (platform !== 'win32' || !/\.(cmd|bat)$/i.test(executable)) return { executable, prefix: [] };
  // npm's Windows shims cannot be spawned directly. Resolve the declared Node entry instead.
  if (agent === 'hermes') throw new Error('Use the native hermes executable instead of a batch launcher.');
  const packageName = { codex: '@openai/codex', claude: '@anthropic-ai/claude-code', copilot: '@github/copilot' }[agent];
  for (const root of [path.join(path.dirname(executable), 'node_modules', packageName), path.join(path.dirname(executable), '..', packageName)]) {
    const manifest = path.join(root, 'package.json');
    if (!fs.existsSync(manifest)) continue;
    const pkg = JSON.parse(fs.readFileSync(manifest, 'utf8'));
    const relative = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin?.[agent];
    if (pkg.name !== packageName || typeof relative !== 'string') continue;
    const declared = path.resolve(root, relative);
    if (!fs.statSync(declared, { throwIfNoEntry: false })?.isFile()) continue;
    const entry = fs.realpathSync(declared);
    const contained = path.relative(fs.realpathSync(root), entry);
    if (!contained || contained.startsWith('..') || path.isAbsolute(contained)) throw new Error('Native CLI entry is outside its package.');
    return { executable: process.execPath, prefix: [entry] };
  }
  throw new Error('This Windows CLI launcher could not be resolved safely. Use the native plugin commands directly, or install the host native executable.');
}

export function checkedPluginInvocation(agent, { env, platform, project, resolve = pluginInvocation }) {
  const launcher = resolve(agent, { env, platform });
  const projectRoot = fs.realpathSync(project);
  const [executable, ...prefix] = [launcher.executable, ...launcher.prefix].map(file => {
    const absolute = fs.realpathSync(file);
    const relative = path.relative(projectRoot, absolute);
    if (!relative.startsWith('..' + path.sep) && !path.isAbsolute(relative)) throw new Error('Plugin launcher is inside the current project.');
    return absolute;
  });
  return { executable, prefix };
}

const runNative = (executable, args, { cwd = process.cwd(), env = process.env } = {}) => new Promise((resolve, reject) => {
  const child = spawn(executable, args, { cwd, env, stdio: 'inherit', shell: false, windowsHide: true });
  let cancelled = false;
  const cancel = () => {
    cancelled = true;
    child.kill('SIGINT');
  };
  process.once('SIGINT', cancel);
  child.once('error', error => reject(new Error(`Cannot run native plugin manager: ${error.message}`)));
  child.once('close', (code, signal) => {
    process.off('SIGINT', cancel);
    if (cancelled || code === 130 || signal === 'SIGINT') reject(new Error('Cancelled.'));
    else if (code === 0) resolve();
    else reject(new Error(`Native plugin manager failed (${signal || `exit ${code}`}). Check its output and host CLI version before retrying.`));
  });
});

export async function runPlugins({ agents, action, scope = 'user', registered = [] }, {
  resolve = pluginInvocation, run = runNative, report = () => {}, onComplete = () => {}, cwd, env = process.env, platform,
} = {}) {
  const steps = agents.flatMap(agent => pluginCommands(agent, action, scope, env, registered.includes(agent)).map(args => ({ agent, args })));
  let index = 0;
  try {
    // Resolve every launcher before allowing any host to change its state.
    const project = projectRootFor(cwd ?? process.cwd());
    const hosts = new Map(agents.map(agent => [agent, checkedPluginInvocation(agent, { env, platform, project, resolve })]));
    while (index < steps.length) {
      const { agent, args } = steps[index];
      const { executable, prefix } = hosts.get(agent);
      try { await run(executable, [...prefix, ...args], { cwd, env }); }
      catch (error) {
        report(agent, args, error.message === 'Cancelled.' ? 'cancelled' : 'failed');
        index++;
        throw error;
      }
      index++;
      report(agent, args, 'completed');
      if (steps[index]?.agent !== agent) onComplete(agent);
    }
  } finally {
    for (const { agent, args } of steps.slice(index)) report(agent, args, 'not run');
  }
}
