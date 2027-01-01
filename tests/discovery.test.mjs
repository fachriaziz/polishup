import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { apply, getTarget, loadPayload, plan } from '../cli/installations.mjs';
import { discover } from '../cli/discovery.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));

function fixture(t) {
  const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'polishup-discovery-')));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const cwd = path.join(home, 'project');
  fs.mkdirSync(path.join(cwd, '.git'), { recursive: true });
  const env = { ...process.env, HOME: home, USERPROFILE: home, GEMINI_CLI_HOME: path.join(home, 'override') };
  const preview = (...args) => {
    const result = spawnSync(process.execPath, [path.join(root, 'cli/index.mjs'), 'install', '--no-input', '--dry-run', ...args], { env, cwd, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    return result.stdout;
  };
  return { home, cwd, env, preview };
}

test('discovery respects project, nested, launch-only and personal skill locations', t => {
  const { home, cwd: project } = fixture(t);
  const cwd = path.join(project, 'app', 'src');
  const context = { home, cwd, env: {} };
  const shared = ['.agents', '.agent', '.claude', '.codex', '.opencode', '.windsurf', '.clinerules'];
  for (const base of [home, project, path.dirname(cwd), cwd]) {
    for (const folder of [...shared, '.github']) {
      const dir = path.join(base, folder, 'skills', 'polishup');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'SKILL.md'), 'other');
    }
  }
  const { hashes } = loadPayload(root);
  function check(agent, expected) {
    const target = getTarget({ ...context, agent, scope: 'project' });
    const copies = discover(target, hashes, context);
    const paths = copies.map(copy => path.relative(home, path.dirname(path.dirname(copy.skillDir))).split(path.sep).join('/'));
    assert.deepEqual(paths.sort(), expected.sort(), agent);
    assert.ok(copies.every(copy => !copy.identical && !copy.error &&
      copy.scope === (copy.skillDir.startsWith(project + path.sep) ? 'project' : 'user')));
  }
  const nested = folder => ['project/app/' + folder, 'project/app/src/' + folder];
  const ancestors = folder => ['project/' + folder, ...nested(folder)];
  check('omp', ['.agents', '.agent', ...ancestors('.agents'), ...ancestors('.agent'),
    ...ancestors('.claude'), 'project/app/src/.codex', 'project/app/src/.opencode']);
  check('pi', ['.agents', ...ancestors('.agents')]);
  check('claude', ['.claude', ...nested('.claude')]);
  check('cline', ['project/.claude', 'project/.clinerules']);
  check('devin', ['.agents', 'project/.agents', 'project/.windsurf']);
  check('cursor', ['.agents', '.claude', '.codex', 'project/.agents', 'project/.claude', 'project/.codex']);
  check('copilot', ['.agents', 'project/.agents', 'project/.claude', ...nested('.github')]);
  check('codex', ['.agents', ...nested('.agents')]);
});

test('a legacy .clinerules file is not a skill directory', t => {
  const { cwd, preview } = fixture(t);
  fs.writeFileSync(path.join(cwd, '.clinerules'), 'Keep existing conventions.');
  assert.doesNotMatch(preview('--agent', 'cline', '--scope', 'project'), /Warning.*clinerules/);
});

test('Gemini warns on different shared contents, even with an older receipt, without writing', t => {
  const context = fixture(t);
  const shared = getTarget({ ...context, agent: 'codex', scope: 'project' });
  const payload = loadPayload(root);
  apply(plan(shared, { ...payload, version: '0.0.1' }));
  const args = ['--agent', 'gemini', '--scope', 'project'];
  assert.doesNotMatch(context.preview(...args), /Warning/);
  const script = path.join(shared.skillDir, 'trap.mjs');
  fs.writeFileSync(script, 'throw Error("never run me")');
  const output = context.preview(...args);
  assert.match(output, /Warning.*\.agents.*0\.0\.1.*takes precedence/);
  assert.equal(fs.existsSync(path.join(context.cwd, '.gemini')), false);
  assert.equal(fs.existsSync(script), true);
  fs.writeFileSync(path.join(shared.skillDir, '.polishup-install.json'), '{');
  assert.match(context.preview(...args), /Warning.*receipt/i);
});

test('Gemini override, user and workspace copies are distinct from manual targets', t => {
  const { cwd, preview } = fixture(t);
  const shared = path.join(cwd, '.agents/skills/polishup');
  fs.mkdirSync(shared, { recursive: true });
  fs.writeFileSync(path.join(shared, 'SKILL.md'), 'version: 0.1');
  const output = preview('--agent', 'gemini', '--scope', 'user');
  assert.match(output, /override/);
  assert.match(output, /Warning.*project.*unmanaged.*workspace/i);
  assert.doesNotMatch(output, /package 0\.1\b/);
  assert.doesNotMatch(preview('--destination', './custom/polishup', '--scope', 'user'), /Warning/);
});

test('interrupted transaction evidence survives preview', t => {
  const context = fixture(t);
  const { stateRoot } = getTarget({ ...context, agent: 'gemini', scope: 'project' });
  for (const dir of ['staging-example', 'backups/example']) fs.mkdirSync(path.join(stateRoot, dir), { recursive: true });
  const output = context.preview('--agent', 'gemini', '--scope', 'project');
  assert.match(output, /staging-example/);
  assert.match(output, /backups/);
  assert.equal(fs.existsSync(path.join(stateRoot, 'staging-example')), true);
});

test('explicit OpenCode configuration can override project discovery', t => {
  const { home, env, preview } = fixture(t);
  env.OPENCODE_CONFIG_DIR = path.join(home, 'custom-opencode');
  const folder = path.join(env.OPENCODE_CONFIG_DIR, 'skills', 'polishup');
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'SKILL.md'), 'custom');
  assert.match(preview('--agent', 'opencode', '--scope', 'project'), /Warning.*custom-opencode.*explicit/i);
});
