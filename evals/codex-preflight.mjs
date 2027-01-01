// Optional prompt assembly check. No account, model inference or saved request body.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { test } from 'node:test';

for (const mode of ['project', 'plugin', 'both']) {
  test('Codex prompt assembly: ' + mode, { timeout: 30000 }, t => probe(t, mode));
}

async function probe(t, mode) {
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
  const native = mode !== 'project';
  const source = path.join(root, 'marketplace');
  const project = path.join(cwd, '.agents');
  fs.mkdirSync(home);
  fs.mkdirSync(path.join(cwd, '.git'), { recursive: true });
  const bundled = new URL('../skills/polishup/', import.meta.url);
  const description = fs.readFileSync(new URL('SKILL.md', bundled), 'utf8').match(/^description: (.+)$/m)[1];
  const reference = 'reference-' + crypto.randomUUID();
  const glossaryMarker = 'glossary' + crypto.randomUUID().replaceAll('-', '');
  const markers = new Map();
  function addSkill(base, name) {
    const skill = path.join(base, 'skills', 'polishup');
    fs.cpSync(bundled, skill, { recursive: true });
    const marker = 'probe-' + crypto.randomUUID();
    markers.set(name, marker);
    fs.appendFileSync(path.join(skill, 'SKILL.md'), '\n' + marker + '\n');
    fs.appendFileSync(path.join(skill, 'references/writing/rules.md'), '\n' + reference + '\n');
    const glossary = path.join(skill, 'scripts/search-terms.json');
    const terms = JSON.parse(fs.readFileSync(glossary, 'utf8'));
    terms.aliases[glossaryMarker] = 'probe';
    fs.writeFileSync(glossary, JSON.stringify(terms));
  }
  if (mode !== 'plugin') addSkill(project, 'polishup');
  if (native) addSkill(source, 'polishup:polishup');

  const cases = [];
  for (const name of markers.keys()) {
    // CLI 0.163.0 can read an installed plugin without a workspace environment.
    cases.push(
      { text: 'Review this label', select: name, environments: [], expected: name === 'polishup' ? [] : [name] },
      { text: 'Review this label', select: name, expected: [name] },
      { text: '$' + name + ' Tinjau teks tombol ini. “Bayar”', expected: [name] },
    );
  }
  cases.push(
    { text: 'Use PolishUp to review this label' },
    { text: 'Rapikan teks tombol “Unduh berkas sekarang”' },
    { text: 'What does the word polish mean?' },
  );
  let expectedPrompt;
  const observed = [];
  server = http.createServer(async (req, res) => {
    if (req.method !== 'POST' || req.url !== '/v1/responses') return res.writeHead(404).end();
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = Buffer.concat(chunks);
    observed.push({
      prompt: body.includes(expectedPrompt),
      path: /polishup[\\/]+SKILL\.md/.test(body.toString()),
      description: body.includes(description),
      skills: [...markers.keys()].filter(name => body.includes(markers.get(name))),
      reference: body.includes(reference),
      glossary: body.includes(glossaryMarker),
    });
    res.writeHead(400).end('Local probe complete');
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');

  const env = { HOME: root, USERPROFILE: root, APPDATA: root, LOCALAPPDATA: root, CODEX_HOME: home, CI: '1' };
  for (const key of ['PATH', 'SYSTEMROOT', 'WINDIR', 'COMSPEC', 'PATHEXT', 'TMP', 'TEMP']) {
    if (process.env[key]) env[key] = process.env[key];
  }
  const bin = process.env.CODEX_BIN || 'codex';
  const args = ['app-server', '--stdio'];
  if (native) {
    for (const item of ['.agents/plugins', '.codex-plugin', 'plugin.json', 'assets/readme/mark.svg']) {
      fs.cpSync(new URL('../' + item, import.meta.url), path.join(source, item), { recursive: true });
    }
    for (const cmd of [['marketplace', 'add', source], ['add', 'polishup@polishup']]) {
      const result = spawnSync(bin, ['plugin', ...cmd, '--disable', 'hooks', '--disable', 'remote_plugin'],
        { cwd, env, windowsHide: true, encoding: 'utf8', timeout: 10000 });
      assert.equal(result.status, 0, result.error?.message || result.stderr);
    }
  } else args.push('--disable', 'plugins');
  for (const feature of ['hooks', 'apps', 'remote_plugin', 'multi_agent', 'shell_tool', 'unified_exec', 'computer_use']) {
    args.push('--disable', feature);
  }
  const url = 'http://127.0.0.1:' + server.address().port + '/v1';
  for (const config of ['model_provider="fixture"', 'model_providers.fixture.name="Fixture"',
    'model_providers.fixture.wire_api="responses"', 'model_providers.fixture.base_url="' + url + '"',
    'model_providers.fixture.requires_openai_auth=false', 'model_providers.fixture.request_max_retries=0',
    'model_providers.fixture.stream_max_retries=0', 'web_search="disabled"']) args.push('-c', config);

  child = spawn(bin, args, { cwd, env, windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'] });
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
  const entries = data[0].skills.filter(s => s.enabled && ['polishup', 'polishup:polishup'].includes(s.name));
  assert.deepEqual(entries.map(entry => entry.name).sort(), [...markers.keys()].sort());
  for (const entry of entries) {
    assert.equal(entry.description, description);
    if (entry.name === 'polishup:polishup') assert.equal(entry.pluginId, 'polishup@polishup');
    else assert.equal(fs.realpathSync(entry.path), fs.realpathSync(path.join(project, 'skills/polishup/SKILL.md')));
  }
  for (const [i, { text, select, environments, expected = [] }] of cases.entries()) {
    const id = 3 + 2 * i;
    send('thread/start', { cwd, environments, ephemeral: true, sandbox: 'read-only', approvalPolicy: 'never' }, id);
    const { thread } = await wait(event => event.id === id);
    const input = [{ type: 'text', text }];
    expectedPrompt = text;
    if (select) input.push({ type: 'skill', name: select, path: entries.find(entry => entry.name === select).path });
    send('turn/start', { threadId: thread.id, input }, id + 1);
    await wait(event => event.method === 'turn/completed' && event.params.threadId === thread.id);
    assert.equal(observed.length, 1, text);
    const capture = observed.shift();
    assert.ok(capture.prompt, text);
    assert.deepEqual(capture.skills, expected,
      `${mode} case ${i + 1}: ${select || text}. Check skill selection and truncation of the end marker.`);
    assert.equal(capture.reference, false, text);
    assert.equal(capture.glossary, false, text);
    if (!environments && !expected.length) {
      assert.ok(capture.path, text);
      t.diagnostic(`Catalog for case ${i + 1}: path present, full description ${capture.description ? 'present' : 'absent'}`);
    }
  }
}
