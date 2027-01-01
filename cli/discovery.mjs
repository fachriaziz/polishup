import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assertSafePath, getTarget, readSkill, revision } from './installations.mjs';

// Compatibility paths supplement the install destination. A project alias
// need not be a personal alias or be searched from nested workspaces.
const aliases = {
  pi: { ancestors: ['.agents'], user: ['.agents'] },
  devin: { project: ['.agents', '.windsurf'], user: ['.agents'] },
  cline: { project: ['.clinerules', '.claude'] },
  gemini: { project: ['.agents'], user: ['.agents'] },
  opencode: { ancestors: ['.opencode', '.agents', '.claude'], user: ['.agents', '.claude'] },
  codex: { ancestors: ['.agents'], user: ['.agents'] },
  claude: { ancestors: ['.claude'] },
  copilot: { project: ['.agents', '.claude'], ancestors: ['.github'], user: ['.agents'] },
  cursor: { project: ['.agents', '.claude', '.codex'], user: ['.agents', '.claude', '.codex'] },
  antigravity: { ancestors: ['.agent', '.agents'], user: ['.agents'] },
  hermes: { project: ['.hermes'] },
  omp: { ancestors: ['.omp', '.claude', '.agents', '.agent'], cwd: ['.codex', '.opencode'], user: ['.agents', '.agent'] },
};

function priority(target, scope, folder) {
  if (target.agent === 'gemini') {
    if (scope !== target.scope) return { lower: scope === 'user', reason: 'Workspace takes precedence over user skills.' };
    return { reason: '.agents takes precedence over .gemini within this scope.' };
  }
  if (target.agent === 'opencode') return {
    lower: folder === '.agents' || folder === '.claude' || (scope === 'user' && target.scope === 'project'),
    reason: 'Default OpenCode paths outrank compatibility paths. Explicit configuration can override both.',
  };
  if (target.agent === 'codex') return { reason: 'Both copies may appear in Codex. Native plugins were not checked.' };
  return { reason: 'Selection depends on the host and configuration.' };
}

// These paths are advisory only. They never contribute consumers to a plan.
export function discover(target, hashes, { cwd = process.cwd(), home = os.homedir(), env = process.env } = {}) {
  const { agent, projectRoot } = target;
  if (agent === 'manual') return [];
  const seen = new Set([target.skillDir]);
  const candidates = [];
  const expected = revision(hashes);
  function add(scope, configRoot) {
    const skillDir = path.join(configRoot, 'skills', 'polishup');
    if (seen.has(skillDir)) return;
    seen.add(skillDir);
    const candidate = { scope, skillDir, ...priority(target, scope, path.basename(configRoot)) };
    if (agent === 'opencode' && env.OPENCODE_CONFIG_DIR && configRoot === path.resolve(env.OPENCODE_CONFIG_DIR)) {
      candidate.lower = false;
      candidate.reason = 'Explicit OPENCODE_CONFIG_DIR detected. Verify selection in OpenCode.';
    }
    try {
      const copy = readSkill(skillDir);
      if (!Object.hasOwn(copy.hashes, 'SKILL.md')) return;
      // The exporter marker describes the copy, not the skill payload.
      delete copy.hashes['.polishup-export.json'];
      const digest = revision(copy.hashes);
      candidates.push({ ...candidate, version: copy.receipt?.version, revision: digest, identical: digest === expected });
    } catch (error) {
      if (error.code === 'ENOTDIR' && path.basename(configRoot) === '.clinerules') return;
      candidates.push({ ...candidate, error: error.message });
    }
  }
  const scope = target.scope === 'project' ? 'user' : 'project';
  try { add(scope, getTarget({ agent, scope, cwd, home, env }).configRoot); }
  catch (error) { candidates.push({ scope, error: error.message, reason: 'Location unresolved.' }); }
  if (agent === 'opencode' && env.OPENCODE_CONFIG_DIR) {
    add('user', path.join(env.XDG_CONFIG_HOME || path.join(home, '.config'), 'opencode'));
  }
  const { user = [], project = [], cwd: launch = [], ancestors = [] } = aliases[agent] ?? {};
  for (const folder of user) add('user', path.join(home, folder));
  if (agent === 'gemini' && env.GEMINI_CLI_HOME) add('user', path.resolve(cwd, env.GEMINI_CLI_HOME, '.agents'));
  for (const folder of [...project, ...ancestors]) add('project', path.join(projectRoot, folder));
  for (const folder of launch) add('project', path.resolve(cwd, folder));
  if (ancestors.length) {
    for (let dir = path.resolve(cwd); dir !== projectRoot && path.dirname(dir) !== dir; dir = path.dirname(dir)) {
      for (const folder of ancestors) add('project', path.join(dir, folder));
    }
  }
  return candidates;
}

export function recoveryPaths(target) {
  const paths = [];
  for (const root of [target.stateRoot, target.legacyStateRoot].filter(Boolean)) {
    try {
      for (const name of fs.readdirSync(assertSafePath(root))) {
        if (name === 'lock' || name === 'backups' || name.startsWith('staging-')) paths.push(path.join(root, name));
      }
    } catch (error) {
      if (error.code !== 'ENOENT') paths.push(error.message);
    }
  }
  return paths;
}
