import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { apply, getManualTarget, getTarget, inspect, loadPayload, plan } from '../cli/installations.mjs';

const payload = loadPayload(path.resolve(import.meta.dirname, '..'));
const next = { ...payload, version: '999.0.0' };

function fixture(t) {
  const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'polishup-lifecycle-')));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  const cwd = path.join(base, 'one');
  const other = path.join(base, 'two');
  for (const dir of [cwd, other]) fs.mkdirSync(path.join(dir, '.git'), { recursive: true });
  const destination = path.join(base, 'custom', 'polishup');
  const manual = project => getManualTarget({ cwd: project, scope: 'project', destination });
  return { cwd, other, manual, target: manual(cwd), opencode: getTarget({ cwd, agent: 'opencode', scope: 'project' }) };
}

for (const schema of [1, 2]) {
  test(`OpenCode command status and replacement decisions for receipt schema ${schema}`, t => {
    const { opencode: target } = fixture(t);
    assert.equal(inspect(target).commandStatus, 'absent');
    apply(plan(target, payload));
    if (schema === 1) {
      const file = path.join(target.skillDir, '.polishup-install.json');
      const { name, version, files, consumers } = JSON.parse(fs.readFileSync(file));
      fs.writeFileSync(file, JSON.stringify({ schema, name, version, files, ...consumers[0] }));
    }
    assert.equal(inspect(target).commandStatus, 'managed');
    fs.writeFileSync(target.commandFile, 'local command');
    assert.equal(inspect(target).commandStatus, 'modified');
    assert.throws(() => apply(plan(target, payload, 'uninstall')), /conflict/i);
    fs.unlinkSync(target.commandFile);
    assert.equal(inspect(target).commandStatus, 'missing');
    for (const action of ['install', 'update']) {
      const op = plan(target, payload, action);
      assert.match(apply(op, { dryRun: true }).conflicts.join(), /missing.*command/i);
      assert.throws(() => apply(op), /missing.*command/i);
      assert.equal(fs.existsSync(target.commandFile), false);
    }
    apply(plan(target, payload, 'uninstall'));
    assert.equal(fs.existsSync(target.skillDir), false);
    fs.writeFileSync(target.commandFile, 'unowned');
    assert.equal(inspect(target).commandStatus, 'unmanaged');
    assert.throws(() => apply(plan(target, payload)), /conflict/i);
  });
}

test('noninteractive install skips a missing tracked command until explicit replacement', t => {
  const { cwd, opencode } = fixture(t);
  apply(plan(opencode, payload));
  fs.unlinkSync(opencode.commandFile);
  const run = (...flags) => spawnSync(process.execPath, [path.join(payload.packageRoot, 'cli/index.mjs'),
    'install', '--agent', 'opencode', '--scope', 'project', '--no-input', ...flags], { cwd, encoding: 'utf8' });
  const result = run();
  assert.equal(result.status, 1);
  assert.match(result.stdout, /missing.*command/i);
  assert.equal(fs.existsSync(opencode.commandFile), false);
  assert.equal(run('--replace').status, 0);
  assert.equal(inspect(opencode).commandStatus, 'managed');
});

test('manual targets share one sibling lock across projects and honor the old lock', t => {
  const { target, manual, other } = fixture(t);
  const second = manual(other);
  assert.equal(target.stateRoot, second.stateRoot);
  assert.equal(path.dirname(target.stateRoot), path.dirname(target.skillDir));
  const op = plan(target, payload);
  apply(op, { dryRun: true });
  assert.equal(fs.existsSync(path.dirname(target.skillDir)), false);
  fs.mkdirSync(target.legacyStateRoot, { recursive: true });
  const oldLock = path.join(target.legacyStateRoot, 'lock');
  fs.writeFileSync(oldLock, '');
  assert.throws(() => apply(op), /interrupted/);
  fs.unlinkSync(oldLock);
  fs.mkdirSync(target.stateRoot, { recursive: true });
  fs.writeFileSync(path.join(target.stateRoot, 'lock'), '');
  assert.throws(() => plan(second, payload), /interrupted/);
  assert.throws(() => apply(op), /interrupted/);
});

test('manual installs reject a destination created after inspection and retain custom backups', t => {
  const { target } = fixture(t);
  const op = plan(target, payload);
  fs.mkdirSync(target.skillDir, { recursive: true });
  assert.throws(() => apply(op), /changed after inspection/);
  fs.writeFileSync(path.join(target.skillDir, 'custom'), 'keep');
  const { backup } = apply(plan(target, payload), { replace: true });
  apply(plan(target, next, 'update'));
  apply(plan(target, next, 'uninstall'));
  assert.equal(fs.readFileSync(path.join(backup, 'skill/custom'), 'utf8'), 'keep');
});

test('manual preflight rejects an unwritable parent without creating transaction files', t => {
  const { target } = fixture(t);
  fs.mkdirSync(target.configRoot);
  const access = fs.accessSync;
  t.mock.method(fs, 'accessSync', (dir, flags) => {
    if (dir === target.configRoot) throw Object.assign(new Error('permission denied'), { code: 'EACCES' });
    return access(dir, flags);
  });
  assert.throws(() => plan(target, payload), /permission denied/);
  assert.deepEqual(fs.readdirSync(target.configRoot), []);
});

test('manual staging cannot use a junction or nest inside a transaction or source', t => {
  const { target, cwd, other } = fixture(t);
  const nested = parent => getManualTarget({ cwd, scope: 'project', destination: path.join(parent, 'polishup') });
  assert.throws(() => plan(nested(payload.skillRoot), payload), /source skill/i);
  assert.throws(() => plan(nested(target.stateRoot), payload), /transaction directory/i);
  const op = plan(target, payload);
  fs.mkdirSync(target.configRoot);
  fs.symlinkSync(other, target.stateRoot, process.platform === 'win32' ? 'junction' : 'dir');
  assert.throws(() => apply(op), /link|junction/i);
  assert.deepEqual(fs.readdirSync(other), ['.git']);
});

for (const failure of ['backup', 'commit', 'recovery']) {
  test(`manual EXDEV during ${failure} retains the original or reports a locked recovery path`, t => {
    const { target } = fixture(t);
    apply(plan(target, payload));
    const original = inspect(target).signature;
    const rename = fs.renameSync;
    t.mock.method(fs, 'renameSync', (from, to) => {
      if (failure === 'backup' ? from === target.skillDir
        : to === target.skillDir && (failure === 'recovery' || from.includes('staging-'))) {
        throw Object.assign(new Error('EXDEV'), { code: 'EXDEV' });
      }
      return rename(from, to);
    });
    const update = () => apply(plan(target, next, 'update'));
    const lock = path.join(target.stateRoot, 'lock');
    if (failure === 'recovery') {
      assert.throws(update, error => {
        const backups = path.join(target.stateRoot, 'backups');
        const backup = path.join(backups, fs.readdirSync(backups)[0]);
        assert.ok(error.message.includes(backup) && error.message.includes(lock));
        assert.equal(inspect({ ...target, skillDir: path.join(backup, 'skill') }).signature, original);
        return true;
      });
      assert.throws(update, /interrupted/);
    } else {
      assert.throws(update, /EXDEV/);
      assert.equal(inspect(target).signature, original);
      assert.equal(fs.existsSync(lock), false);
    }
  });
}
