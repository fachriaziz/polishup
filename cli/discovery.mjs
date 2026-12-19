import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assertSafePath, getTarget, readSkill, revision } from './installations.mjs';

const aliases = {
  pi: ['.agents'], devin: ['.agents', '.windsurf'], cline: ['.claude'],
  gemini: ['.agents'],
  opencode: ['.agents', '.claude'],
  codex: ['.agents'],
  copilot: ['.agents', '.claude'],
  cursor: ['.agents'],
  antigravity: ['.agent', '.agents'],
  hermes: ['.hermes'],
  omp: ['.omp'],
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
      candidates.push({ ...candidate, error: error.message });
    }
  }
  for (const scope of ['project', 'user']) {
    if (scope !== target.scope) {
      try { add(scope, getTarget({ agent, scope, cwd, home, env }).configRoot); }
      catch (error) { candidates.push({ scope, error: error.message, reason: 'Location unresolved.' }); }
    }
    if (agent === 'opencode' && scope === 'user' && env.OPENCODE_CONFIG_DIR) {
      add(scope, path.join(env.XDG_CONFIG_HOME || path.join(home, '.config'), 'opencode'));
    }
    const bases = [scope === 'project' ? projectRoot : home];
    if (scope === 'user' && agent === 'gemini' && env.GEMINI_CLI_HOME) bases.push(path.resolve(cwd, env.GEMINI_CLI_HOME));
    if (scope === 'project' && ['codex', 'opencode', 'omp', 'antigravity'].includes(agent)) {
      for (let dir = path.resolve(cwd); dir !== projectRoot && path.dirname(dir) !== dir; dir = path.dirname(dir)) {
        bases.push(dir);
        if (agent === 'opencode') add(scope, path.join(dir, '.opencode'));
      }
    }
    for (const base of bases) for (const folder of aliases[agent] || []) {
      if (scope === 'user' && (agent === 'omp' || agent === 'hermes' || folder === '.agent' ||
          (agent === 'copilot' && folder === '.claude'))) continue;
      add(scope, path.join(base, folder));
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
