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
  const legacy = `node "${location}"`;
  // A relative path alone resolves against the session's subfolder in Codex.
  const command = scope === 'project' && fs.existsSync(path.join(target.projectRoot, '.git'))
    ? `node -e "const fs=require('node:fs'),p=require('node:path');let d=process.cwd();while(!fs.existsSync(p.join(d,'.git'))){if(d===p.dirname(d))process.exit(0);d=p.dirname(d)}import(require('node:url').pathToFileURL(p.join(d,'${location}'))).catch(()=>{})"`
    : legacy;
  const entry = { matcher: 'startup|resume', hooks: [{ type: 'command', command, timeout: agent === 'gemini' ? 4000 : 4 }] };
  const previous = { ...entry, hooks: [{ ...entry.hooks[0], command: legacy }] };
  const index = entries.findIndex(item => isDeepStrictEqual(item, entry) || isDeepStrictEqual(item, previous));
  if (entries.some((item, i) => i !== index && JSON.stringify(item).includes('polishup-hooks/notify.mjs'))) {
    throw new Error(`Preserved custom PolishUp hook in ${file}`);
  }
  if (remove ? index < 0 : isDeepStrictEqual(entries[index], entry)) return [file, before, before];
  if (remove) {
    entries.splice(index, 1);
    if (!entries.length) delete config.hooks.SessionStart;
    if (!Object.keys(config.hooks).length) delete config.hooks;
  } else {
    config.hooks ??= {};
    if (index < 0) config.hooks.SessionStart = [...entries, entry];
    else entries[index] = entry;
  }
  return [file, before, Object.keys(config).length ? JSON.stringify(config, null, 2) + '\n' : null];
}

function extension({ agent, configRoot, scope }, remove) {
  const folder = agent === 'opencode' ? 'plugins' : 'extensions';
  const entry = agent === 'opencode' ? 'tui.js' : 'index.js';
  const file = assertSafePath(path.join(configRoot, folder, 'polishup', entry));
  return managed(file, agent !== 'opencode' ? `
import { notify } from '../../polishup-hooks/notify.mjs';
export default function (pi) {
  pi.on('session_start', (_event, ctx) => {
    if (ctx.hasUI) void notify('${agent}', '${scope}', message => ctx.ui.notify(message, 'info'));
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

export function noticeStatus(target) {
  try {
    const changes = noticeFiles(target, false);
    if (!changes) return 'not supported';
    return changes.slice(0, 2).some(([, before, after]) => before !== after) ? 'needs repair' : 'configured';
  } catch { return 'check local configuration'; }
}

function noticeFiles(target, remove) {
  const { agent, scope, configRoot } = target;
  const usesExtension = ['opencode', 'omp', 'pi'].includes(agent);
  if (!usesExtension && !['claude', 'codex', 'gemini'].includes(agent)) return;
  const file = assertSafePath(path.join(configRoot, 'polishup-hooks', 'notify.mjs'));
  const source = fs.readFileSync(new URL('../hooks/notify.mjs', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  const script = managed(file, usesExtension ? source : source + `\nawait start('${agent}', '${scope}');\n`, remove);
  const hook = usesExtension ? extension(target, remove) : registration(target, file, remove);
  return [script, hook, usesExtension];
}

export function syncNotices(target, remove = false, preview = false, onChange) {
  const changes = noticeFiles(target, remove);
  if (!changes) return;
  const [script, hook, usesExtension] = changes;
  const [first, second] = remove ? [hook, script] : [script, hook];
  if (!preview) {
    write(...first);
    try { write(...second); }
    catch (error) { write(first[0], first[2], first[1]); throw error; }
    if (remove) for (const item of usesExtension ? [script, hook] : [script]) {
      if (item[1] !== null) try { fs.rmdirSync(path.dirname(item[0])); } catch { /* Keep non-empty folders. */ }
    }
    if (first[1] !== first[2] || second[1] !== second[2]) onChange?.();
  }
  return hook[0];
}
