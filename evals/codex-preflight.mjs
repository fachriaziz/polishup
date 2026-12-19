// Optional prompt assembly check. No account, model inference or saved request body.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { test } from 'node:test';

test('Codex includes the explicitly selected local skill only with a workspace environment', { timeout: 30000 }, async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'polishup-prompt-'));
  let child, server;
  t.after(async () => {
    if (child?.pid && child.exitCode === null && !child.signalCode) {
      const closed = once(child, 'close');
      child.stdin.end();
      const timer = setTimeout(() => child.kill(), 3000);
      try { await closed; } finally { clearTimeout(timer); }
    }
    server?.close();
    await fs.promises.rm(root, { recursive: true, force: true, maxRetries: 8 });
  });
  const cwd = path.join(root, 'workspace');
  const home = path.join(root, 'config');
  const skill = path.join(cwd, '.agents', 'skills', 'polishup');
  fs.mkdirSync(home);
  fs.mkdirSync(skill, { recursive: true });
  fs.mkdirSync(path.join(cwd, '.git'));
  fs.cpSync(new URL('../skills/polishup/', import.meta.url), skill, { recursive: true });
  const file = path.join(skill, 'SKILL.md');
  const marker = 'probe-' + crypto.randomUUID();
  fs.appendFileSync(file, '\n' + marker + '\n');

  const observed = [];
  server = http.createServer(async (req, res) => {
    if (req.method !== 'POST' || req.url !== '/v1/responses') return res.writeHead(404).end();
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = Buffer.concat(chunks);
    observed.push({ prompt: body.includes('Review this label'), skill: body.includes(marker) });
    res.writeHead(400).end('Local probe complete');
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');

  const env = { HOME: root, USERPROFILE: root, APPDATA: root, LOCALAPPDATA: root, CODEX_HOME: home, CI: '1' };
  for (const key of ['PATH', 'SYSTEMROOT', 'WINDIR', 'COMSPEC', 'PATHEXT', 'TMP', 'TEMP']) {
    if (process.env[key]) env[key] = process.env[key];
  }
  const args = ['app-server', '--stdio'];
  for (const feature of ['hooks', 'apps', 'plugins', 'remote_plugin', 'multi_agent', 'shell_tool', 'unified_exec', 'computer_use']) {
    args.push('--disable', feature);
  }
  const url = 'http://127.0.0.1:' + server.address().port + '/v1';
  for (const config of ['model_provider="fixture"', 'model_providers.fixture.name="Fixture"',
    'model_providers.fixture.wire_api="responses"', 'model_providers.fixture.base_url="' + url + '"',
    'model_providers.fixture.requires_openai_auth=false', 'model_providers.fixture.request_max_retries=0',
    'model_providers.fixture.stream_max_retries=0', 'web_search="disabled"']) args.push('-c', config);

  child = spawn(process.env.CODEX_BIN || 'codex', args, { cwd, env, windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'] });
  await once(child, 'spawn');
  const events = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  const send = (method, params, id) => child.stdin.write(JSON.stringify({ method, params, id }) + '\n');
  async function wait(match) {
    for (;;) {
      const { value, done } = await events.next();
      assert.ok(!done, 'Codex stopped before prompt capture');
      const event = JSON.parse(value);
      if (event.error) throw new Error(event.error.message);
      if (match(event)) return event.result;
    }
  }
  send('initialize', { clientInfo: { name: 'polishup_eval', version: '1' }, capabilities: { experimentalApi: true } }, 1);
  await wait(event => event.id === 1);
  send('initialized', {});
  send('skills/list', { cwds: [cwd], forceReload: true }, 2);
  const { data } = await wait(event => event.id === 2);
  const entries = data[0].skills.filter(s => s.enabled && s.name === 'polishup');
  assert.equal(entries.length, 1);
  assert.equal(fs.realpathSync(entries[0].path), fs.realpathSync(file));
  for (const [i, environments] of [[], undefined].entries()) {
    send('thread/start', { cwd, environments, ephemeral: true, sandbox: 'read-only', approvalPolicy: 'never' }, 3 + i);
    const { thread } = await wait(event => event.id === 3 + i);
    send('turn/start', { threadId: thread.id, input: [
      { type: 'text', text: 'Review this label' }, { type: 'skill', name: 'polishup', path: file },
    ] }, 5 + i);
    await wait(event => event.method === 'turn/completed' && event.params.threadId === thread.id);
    assert.deepEqual(observed.shift(), { prompt: true, skill: i === 1 });
  }
});
