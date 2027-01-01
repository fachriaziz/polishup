// Run from a disposable directory with the copied checkout fixture.
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { once } from 'node:events';
import { isDeepStrictEqual } from 'node:util';
import { fileURLToPath } from 'node:url';
import { mount } from './overlay.mjs';
import { createProject, measure, readProject, rule } from './checkout.mjs';

const [command, id] = process.argv.slice(2);
// Keep the fixture and credentials together even when invoked by absolute path.
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const connection = '.probe-session.json';

if (command === 'start' || command === 'smoke') await start(command === 'smoke');
else if (['wait', 'approve', 'verify', 'stop'].includes(command)) {
  const { port, token } = JSON.parse(readFileSync(connection, 'utf8'));
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Invalid session port');
  const response = await fetch(`http://127.0.0.1:${port}/${command}`, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(12000),
    headers: { authorization: 'Bearer ' + token, 'draft-id': id ?? '' },
  });
  console.log(await response.text());
  if (!response.ok) process.exitCode = 1;
} else throw Error('Use start, smoke, wait, approve <draft-id>, verify <draft-id> or stop');

async function start(smoke) {
  if (existsSync(connection) || existsSync('project.html')) throw Error('Use a fresh probe directory');
  const source = createProject();
  let html = source;
  const token = randomUUID();
  let draft, listener, page, session, registered = false, closing = false;
  let baseline, lock, approved, phase = 'editing';
  const server = createServer(handle);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  const host = '127.0.0.1:' + port;
  const url = 'http://' + host + '/';
  const expiry = setTimeout(close, 300000);
  process.once('SIGINT', close);
  process.once('SIGTERM', close);

  async function close() {
    if (closing) return;
    closing = true;
    clearTimeout(expiry);
    listener?.finish('Stopped');
    server.close();
    if (registered && existsSync(connection)) unlinkSync(connection);
    await session?.close();
  }

  function status(text) {
    if (page && !page.isClosed() && !closing) void page.locator('aside span').evaluate(
      (element, label) => { element.textContent = label; }, text, { timeout: 1000 }
    ).catch(() => {});
  }

  function describe() {
    return `Draft ${draft.id}\nScope: project.html, #${draft.region} only\nGap: ${draft.gap}px\nPreserve the other action and all existing rules.\n${rule(draft)}`;
  }

  async function approve(res) {
    phase = 'checking';
    const candidate = draft;
    const expected = structuredClone(baseline);
    expected[candidate.region].gap = candidate.gap;
    const preview = await measure(page);
    if (!isDeepStrictEqual(preview, expected) || !await lock.evaluate((freeze, data) => freeze(data), candidate) ||
        draft !== candidate || closing || readProject() !== source) {
      phase = 'stale';
      return res.writeHead(409).end('Draft or source changed. Restart the probe.');
    }
    approved = preview;
    phase = 'approved';
    res.end(`Approved for one external edit. Insert before </style> in project.html:\n${rule(candidate)}\nThen run verify ${candidate.id}`);
  }

  async function verify(res) {
    phase = 'verifying';
    const actual = readProject();
    if (actual !== source.replace('</style>', rule(draft) + '\n</style>')) {
      phase = 'stale';
      return res.writeHead(409).end('Unverified. Source differs from the approved edit. Inspect the diff.');
    }
    // Serve only the exact reviewed bytes. A full navigation drops the overlay and its styles.
    html = actual;
    const response = await page.reload({ waitUntil: 'load' });
    const result = await measure(page);
    const clean = await page.locator('aside, style[data-live-preview]').count() === 0;
    phase = 'finished';
    if (!response?.ok() || response.url() !== url || !clean || readProject() !== actual ||
        !isDeepStrictEqual(approved, result)) {
      return res.writeHead(409).end('Applied but unverified. Check page state and geometry.');
    }
    res.end(JSON.stringify({ status: 'verified', overlayRemoved: clean, before: baseline, approved, result }));
  }

  function handle(req, res) {
    const { headers, method } = req;
    res.setHeader('Cache-Control', 'no-store');
    const reject = code => res.writeHead(code).end('Rejected');
    if (closing || headers.host !== host) return reject(403);
    if (req.url === '/' && method === 'GET') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.end(html);
    }
    if (method !== 'POST' || headers.origin || headers['sec-fetch-site'] ||
        headers.authorization !== 'Bearer ' + token || headers['transfer-encoding'] ||
        Number(headers['content-length'] ?? 0) !== 0) return reject(403);
    if (req.url === '/stop') {
      res.end('Stopped');
      return void close();
    }
    if (req.url === '/wait') {
      if (listener || phase !== 'editing') return reject(409);
      if (draft) return res.end(describe());
      status('Agent listening');
      const timer = setTimeout(() => finish('Paused'), 5000);
      function finish(message) {
        if (listener?.finish !== finish) return;
        clearTimeout(timer);
        listener = undefined;
        status('Agent paused');
        if (!res.destroyed) res.end(message);
      }
      listener = { finish };
      res.once('close', () => finish('Disconnected'));
      return;
    }
    if (req.url !== '/approve' && req.url !== '/verify') return reject(404);
    if (!draft || headers['draft-id'] !== draft.id || page.url() !== url) return reject(409);
    const applying = req.url === '/approve';
    if (phase !== (applying ? 'editing' : 'approved')) return reject(409);
    (applying ? approve(res) : verify(res)).catch(() => {
      phase = 'stale';
      res.writeHead(409).end('Unverified. Inspect the file and page before restarting.');
    });
  }

  try {
    if (id === '--managed') {
      const { openBrowser } = await import('./live-runtime.mjs');
      session = await openBrowser();
    } else {
      const { chromium } = await import('playwright-core');
      const channel = process.env.PROBE_BROWSER ?? 'msedge';
      if (!['chrome', 'msedge'].includes(channel)) throw Error('Choose chrome or msedge');
      const browser = await chromium.launch({ channel, headless: false, chromiumSandbox: true });
      session = { browser, channel, close: () => browser.close() };
    }
    const { browser, channel } = session;
    const context = await browser.newContext({ serviceWorkers: 'block', bypassCSP: false });
    page = await context.newPage();
    page.setDefaultTimeout(4000);
    await context.route('**/*', route => route.request().url() === url ? route.continue() : route.abort());
    await page.exposeBinding('submitDraft', ({ frame, page: sender }, region, gap) => {
      if (closing || sender !== page || frame !== page.mainFrame() || frame.url() !== url) return false;
      if (phase !== 'editing' && !(phase === 'checking' && region === null)) return false;
      if (region === null) {
        draft = undefined;
        return true;
      }
      if (!['payment', 'comparison'].includes(region) || !Number.isInteger(gap) || gap < 0 || gap > 48) return false;
      draft = { id: randomUUID(), region, gap };
      listener?.finish(describe());
      return true;
    });
    await page.goto(url);
    page.on('framenavigated', frame => {
      if (frame === page.mainFrame() && (phase !== 'verifying' || frame.url() !== url)) void close();
    });
    page.on('close', close);
    browser.on('disconnected', close);
    baseline = await measure(page);
    lock = await page.evaluateHandle(mount);
    if (smoke) {
      const { exercise } = await import('./smoke.mjs');
      await exercise(page, url, token);
      if (readProject() !== source) throw Error('Preview changed project source');
    }
    writeFileSync(connection, JSON.stringify({ port, token }), { flag: 'wx', mode: 0o600 });
    registered = true;
    console.log('Ready', channel, browser.version(), '· expires in five minutes');
  } catch (error) {
    await close();
    throw error;
  }
}
