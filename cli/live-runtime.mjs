// This module also runs from a personal installation, without npm or a project.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

export const protocol = 1;
// Also pin the unpacked driver assets independently of the local receipt.
export const driverDigest = '97c6440b8e25e15ce2d00469249963410f21aaf91bf4d52be1cd311c907ea192';
export const hash = data => createHash('sha256').update(data).digest('hex');
const digest = /^[a-f0-9]{64}$/;
const version = /^\d+\.\d+\.\d+$/;

export function liveRoot(home = os.homedir()) {
  const base = fs.realpathSync(home);
  const root = path.join(base, '.polishup', 'live');
  for (const dir of [path.dirname(root), root]) {
    const stat = fs.lstatSync(dir, { throwIfNoEntry: false });
    if (stat && !stat.isDirectory()) throw Error('Unsafe Live runtime directory.');
  }
  return root;
}

// Include names and empty directories. A changed tree is never executed or deleted.
export function fingerprint(directory, { verifyDriver = false } = {}) {
  const entries = [];
  function visit(dir, prefix) {
    if (!fs.lstatSync(dir).isDirectory()) throw Error('Invalid Live directory.');
    for (const name of fs.readdirSync(dir).sort()) {
      const file = path.join(dir, name);
      const stat = fs.lstatSync(file);
      const key = prefix + name;
      if (stat.isDirectory()) {
        entries.push([key, 'dir']);
        visit(file, key + '/');
      } else if (stat.isFile() && stat.nlink === 1) {
        entries.push([key, hash(fs.readFileSync(file))]);
      } else throw Error('Unexpected link or special file in Live runtime.');
    }
  }
  visit(directory, '');
  if (verifyDriver) {
    // Reuse the same file hashes for the independent driver check. Its pinned
    // digest uses paths relative to the driver directory, without its root.
    const prefix = 'driver/';
    const driver = entries.filter(([name]) => name.startsWith(prefix))
      .map(([name, value]) => [name.slice(prefix.length), value]);
    if (hash(JSON.stringify(driver)) !== driverDigest) throw Error('Live driver changed or incompatible. Check the installed version before updating.');
  }
  return hash(JSON.stringify(entries));
}

export function readState(root) {
  const file = path.join(root, 'runtime.json');
  const stat = fs.lstatSync(file, { throwIfNoEntry: false });
  if (!stat) return null;
  if (!stat.isFile() || stat.nlink !== 1 || stat.size > 65536) throw Error('Invalid Live receipt.');
  const state = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (state?.protocol !== protocol || typeof state.version !== 'string' || !version.test(state.version) ||
      typeof state.driver !== 'string' || !version.test(state.driver) ||
      typeof state.id !== 'string' || !digest.test(state.id) || !Array.isArray(state.consumers) || !state.consumers.length ||
      state.consumers.some(key => typeof key !== 'string' || !digest.test(key))) {
    throw Error('Incompatible Live receipt. Check the installed CLI version.');
  }
  return state;
}

export function locked(root, run) {
  const lock = path.join(root, '.lock');
  // A closing browser may briefly overlap a staged update in another CLI process.
  const deadline = Date.now() + 3000;
  let fd;
  while (fd === undefined) {
    try { fd = fs.openSync(lock, 'wx', 0o600); }
    catch (error) {
      if (error.code !== 'EEXIST') throw error;
      if (Date.now() >= deadline) {
        if (deadOwner(lock)) throw Error('The previous installer stopped. Close Live and all installers before removing the abandoned lock at ' + lock);
        throw Error('Live runtime busy. Check the installer lock at ' + lock);
      }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
    }
  }
  try {
    fs.writeFileSync(fd, String(process.pid));
    return run();
  }
  finally { fs.closeSync(fd); fs.unlinkSync(lock); }
}

// A reused PID or an unreadable owner is
// ambiguous, so keep the lease. Signal zero checks existence without stopping it.
function deadOwner(file) {
  try {
    const stat = fs.lstatSync(file);
    if (!stat.isFile() || stat.nlink !== 1 || stat.size > 10) return false;
    const pid = fs.readFileSync(file, 'utf8');
    if (!/^[1-9]\d{0,9}$/.test(pid) || Number(pid) > 2147483647) return false;
    process.kill(Number(pid), 0);
  } catch (error) { return error.code === 'ESRCH'; }
  return false;
}

export function retire(root, id) {
  const prefix = id + '.active-';
  for (const name of fs.readdirSync(root)) {
    if (!name.startsWith(prefix)) continue;
    const file = path.join(root, name);
    if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(name.slice(prefix.length)) ||
        !deadOwner(file)) return;
    fs.unlinkSync(file);
  }
  const dir = path.join(root, id);
  if (!fs.existsSync(dir)) return;
  if (fingerprint(dir) !== id) throw Error('Changed Live files preserved at ' + dir);
  fs.rmSync(dir, { recursive: true });
}

function installed(root) {
  const state = readState(root);
  if (!state) throw Error('Live runtime missing. Use a personal PolishUp CLI installation.');
  const dir = path.join(root, state.id);
  if (fingerprint(dir, { verifyDriver: true }) !== state.id ||
      fs.readFileSync(path.join(dir, 'version'), 'utf8') !== state.version) {
    throw Error('Live runtime changed or incompatible. Check the installed version before updating.');
  }
  return { ...state, dir };
}

export function acquire(home) {
  const root = liveRoot(home);
  if (!fs.existsSync(root)) throw Error('No personal Live runtime. The standalone skill works without it.');
  return locked(root, () => {
    const state = installed(root);
    const lease = path.join(root, state.id + '.active-' + randomUUID());
    fs.writeFileSync(lease, String(process.pid), { flag: 'wx', mode: 0o600 });
    return { ...state, release() {
      locked(root, () => {
        fs.unlinkSync(lease);
        if (readState(root)?.id !== state.id) retire(root, state.id);
      });
    } };
  });
}

const browsers = ['chrome', 'edge', 'chromium', 'firefox', 'webkit'];

function checkBrowser(name) {
  if (name !== 'auto' && !browsers.includes(name)) throw Error('Use --browser auto|' + browsers.join('|'));
}

export async function launch(driver, preference = 'auto', managed = false) {
  checkBrowser(preference);
  let cause;
  for (const name of preference === 'auto' ? browsers : [preference]) {
    const engine = ['chrome', 'edge'].includes(name) ? 'chromium' : name;
    const type = driver[engine] ?? (engine === 'chromium' && driver.launch ? driver : null);
    if (!type) continue;
    const options = { headless: false, timeout: preference === 'auto' ? 10000 : 30000 };
    // Playwright's SIGINT handler exits before the editor can release its lease.
    if (managed) options.handleSIGINT = options.handleSIGTERM = false;
    if (engine === 'chromium') {
      options.chromiumSandbox = true;
      options.args = ['--start-maximized'];
    }
    if (name !== engine) options.channel = name === 'edge' ? 'msedge' : 'chrome';
    try {
      return { browser: await type.launch(options), channel: options.channel ?? name };
    } catch (error) { cause = error; }
  }
  if (preference !== 'auto') throw Error('Could not open ' + preference + '. Check installation and policies or try --browser auto.', { cause });
  throw Error('No compatible desktop browser available. For an optional Chromium download run polishup live install-browser.', { cause });
}

// A CLI can load its own editor while using the personal runtime's browser driver.
function launcherInfo(state) {
  const files = ['live-runtime.mjs','live-session.mjs','live-agent.mjs','live-editor.mjs','live-verification.mjs','live.css'];
  const revision = dir => hash(files.map(name => hash(fs.readFileSync(path.join(dir,name)))).join(''));
  const dir = path.dirname(fileURLToPath(import.meta.url));
  const current = revision(dir);
  const origin = dir === state.dir ? 'installed' : current === revision(state.dir) ? 'matching' : 'different';
  return 'Launcher modules ' + current.slice(0,12) + ' (' + origin + ') · Runtime ' + state.id.slice(0,12);
}

export async function openBrowser(preference = 'auto', managed = false) {
  const runtime = acquire();
  try {
    const driver = await import(pathToFileURL(path.join(runtime.dir, 'driver/index.mjs')));
    const launcher = launcherInfo(runtime);
    const result = await launch(driver, preference, managed);
    return { ...result, launcher, async close() {
      try { await result.browser.close(); }
      finally { runtime.release(); }
    } };
  } catch (error) {
    runtime.release();
    throw error;
  }
}

export async function runLive(args) {
  const [command = 'status'] = args;
  if (command === 'agent') {
    const { client } = await import('./live-agent.mjs');
    return client(args.slice(1));
  }
  let preference = 'auto';
  if (command === 'start' || command === 'check') {
    const offset = command === 'start' ? 2 : 1;
    if (args.length === offset + 2 && args[offset] === '--browser') preference = args[offset + 1];
    else if (args.length !== offset) throw Error('Use live start <local-url> or live check with optional --browser <name>.');
    checkBrowser(preference);
    if (command === 'start') {
      const { runEditor } = await import('./live-session.mjs');
      return runEditor(() => openBrowser(preference, true), args[1]);
    }
  } else if (command === 'install-browser') {
    if (args.length > 2 || !['chromium', 'firefox', 'webkit'].includes(args[1] ?? 'chromium')) {
      throw Error('Use live install-browser [chromium|firefox|webkit].');
    }
  } else if (command !== 'status' || args.length > 1) {
    throw Error('Use live start <local-url>, live status, live check or live install-browser.');
  }
  if (command === 'status') {
    const state = installed(liveRoot());
    console.log(`Live runtime ${state.version} · Playwright ${state.driver} · ${state.consumers.length} installation(s)`);
    console.log('Live build ' + state.id.slice(0,12));
    console.log(launcherInfo(state));
    console.log('Receipt protocol ' + state.protocol + ' · Node ' + process.versions.node + ' · ' + process.platform);
    console.log('Workspace ' + hash(fs.realpathSync.native('.')).slice(0,12) + ' · Use live agent <session> status to check pickup.');
    console.log('Offline check: node "' + path.join(state.dir, 'live-runtime.mjs') + '" check');
    return;
  }
  if (command === 'install-browser') {
    if (process.env.PLAYWRIGHT_BROWSERS_PATH === '0') {
      throw Error('Unset PLAYWRIGHT_BROWSERS_PATH=0 to keep browser downloads outside the managed runtime.');
    }
    const runtime = acquire();
    try {
      const result = spawnSync(process.execPath, [path.join(runtime.dir, 'driver/cli.js'),
        'install', args[1] ?? 'chromium', '--no-shell', '--no-remove'], { stdio: 'inherit', shell: false });
      if (result.status !== 0) throw Error('Browser installation failed. The skill is still available.');
    } finally { runtime.release(); }
    return;
  }
  const session = await openBrowser(preference);
  try {
    const context = await session.browser.newContext({ serviceWorkers: 'block', bypassCSP: false });
    const page = await context.newPage();
    await page.setContent('<title>PolishUp Live</title><main>Browser ready</main>');
    await page.getByRole('main').waitFor();
    console.log(`Browser ready: ${session.channel} ${session.browser.version()}`);
  } finally { await session.close(); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runLive(process.argv.slice(2)).catch(error => {
    console.error('PolishUp: ' + error.message);
    process.exitCode = 1;
  });
}
