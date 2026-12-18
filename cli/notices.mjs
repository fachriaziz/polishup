import fs from 'node:fs';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { assertSafePath } from './installations.mjs';

const digest = text => createHash('sha256').update(text).digest('hex');
const read = file => fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function write(file, before, after) {
  if (before === after) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temp = file + '.' + randomUUID();
  try {
    if (after !== null) fs.writeFileSync(temp, after, { flag: 'wx', mode: 0o600 });
    if (read(file) !== before) throw new Error(`Changed during setup: ${file}`);
    if (after === null) fs.unlinkSync(file);
    else fs.renameSync(temp, file);
  } finally { fs.rmSync(temp, { force: true }); }
}

function managed(file, source, remove) {
  const before = read(file);
  if (before !== null) {
    const body = before.slice(before.indexOf('\n') + 1);
    if (!before.startsWith(`// PolishUp ${digest(body)}\n`)) throw new Error(`Preserved custom file: ${file}`);
  }
  return [file, before, remove ? null : `// PolishUp ${digest(source)}\n${source}`];
}

function registration(target, script, remove) {
  const { agent, scope, hookRoot } = target;
  const file = assertSafePath(path.join(hookRoot, agent === 'codex' ? 'hooks.json' :
    agent === 'claude' && scope === 'project' ? 'settings.local.json' : 'settings.json'));
  const before = read(file);
  const config = JSON.parse(before ?? '{}');
  if (!object(config) || ('hooks' in config && !object(config.hooks))) throw new Error(`Unexpected settings in ${file}`);
  const entries = config.hooks && 'SessionStart' in config.hooks ? config.hooks.SessionStart : [];
  if (!Array.isArray(entries)) throw new Error(`Unexpected SessionStart in ${file}`);
  const location = (scope === 'project' ? path.relative(target.projectRoot, script) : script).replaceAll('\\', '/');
  if (/["$`%!\r\n]/.test(location)) throw new Error('Unsupported shell characters in hook path');
  const command = `node "${location}"`;
  const entry = { matcher: 'startup|resume', hooks: [{ type: 'command', command, timeout: agent === 'gemini' ? 4000 : 4 }] };
  const index = entries.findIndex(item => isDeepStrictEqual(item, entry));
  if (entries.some((item, i) => i !== index && JSON.stringify(item).includes('polishup-hooks/notify.mjs'))) {
    throw new Error(`Preserved custom PolishUp hook in ${file}`);
  }
  if (remove ? index < 0 : index >= 0) return [file, before, before];
  if (remove) {
    entries.splice(index, 1);
    if (!entries.length) delete config.hooks.SessionStart;
    if (!Object.keys(config.hooks).length) delete config.hooks;
  } else {
    config.hooks ??= {};
    config.hooks.SessionStart = [...entries, entry];
  }
  return [file, before, Object.keys(config).length ? JSON.stringify(config, null, 2) + '\n' : null];
}

function extension({ agent, configRoot, scope }, remove) {
  const folder = agent === 'omp' ? 'extensions' : 'plugins';
  const entry = agent === 'omp' ? 'index.js' : 'tui.js';
  const file = assertSafePath(path.join(configRoot, folder, 'polishup', entry));
  return managed(file, agent === 'omp' ? `
import { notify } from '../../polishup-hooks/notify.mjs';
export default function (pi) {
  pi.on('session_start', (_event, ctx) => {
    if (ctx.hasUI) void notify('omp', '${scope}', message => ctx.ui.notify(message, 'info'));
  });
}
` : `
import { notify } from '../../polishup-hooks/notify.mjs';
export default {
  id: 'polishup.notices',
  setup({ ui }) {
    void notify('opencode', '${scope}', message => ui.toast.show({ message, variant: 'info', duration: 10000 }));
  }
};
`, remove);
}

export function syncNotices(target, remove = false, preview = false) {
  const { agent, scope, configRoot } = target;
  const usesExtension = agent === 'opencode' || agent === 'omp';
  if (!usesExtension && !['claude', 'codex', 'gemini'].includes(agent)) return;
  const file = assertSafePath(path.join(configRoot, 'polishup-hooks', 'notify.mjs'));
  const source = fs.readFileSync(new URL('../hooks/notify.mjs', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  const script = managed(file, usesExtension ? source : source + `\nawait start('${agent}', '${scope}');\n`, remove);
  const hook = usesExtension ? extension(target, remove) : registration(target, file, remove);
  const [first, second] = remove ? [hook, script] : [script, hook];
  if (!preview) {
    write(...first);
    try { write(...second); }
    catch (error) { write(first[0], first[2], first[1]); throw error; }
    if (remove) for (const item of usesExtension ? [script, hook] : [script]) {
      if (item[1] !== null) try { fs.rmdirSync(path.dirname(item[0])); } catch { /* Keep non-empty folders. */ }
    }
  }
  return hook[0];
}
