import { createVerification } from './live-verification.mjs';
import { mount } from './live-editor.mjs';
import { connectAgent } from './live-agent.mjs';
import { existsSync, readFileSync } from 'node:fs';

const colorFile = new URL('./live-color.mjs',import.meta.url);
const colorSource = existsSync(colorFile) ? colorFile.href : '../skills/polishup/scripts/color.mjs';
const sizes = { mobile: [390, 844], tablet: [820, 1024] };

export function localURL(value) {
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol) || !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ||
      url.username || url.password || url.search || url.hash) {
    throw Error('Use a loopback development URL without credentials, query or fragment.');
  }
  return url;
}

export async function attach(browser, url, bridge) {
  const context = await browser.newContext({ viewport: null, serviceWorkers: 'block', acceptDownloads: false, bypassCSP: false });
  const page = await context.newPage();
  const cdp = context.browser().browserType().name() === 'chromium' ? await context.newCDPSession(page) : null;
  let framed = true;
  let preview;
  let appStatus;
  function trackResponse(response) {
    const request = response.request();
    if (request.isNavigationRequest() && request.frame().parentFrame() === page.mainFrame()) appStatus = response.status();
  }
  let desktop;
  let current = 'desktop';
  let emulated;
  function dimensions(preset) {
    if (Object.hasOwn(sizes,preset)) return sizes[preset];
    const match = /^custom:(\d{3,4})x(\d{3,4})$/.exec(preset);
    if (!match) return;
    const [w,h] = match.slice(1).map(Number);
    if (w >= 320 && w <= 3840 && h >= 320 && h <= 3840) return [w,h];
  }
  async function resize(preset) {
    if (framed) {
      const size = dimensions(preset);
      await page.evaluate(size => {
        const frame = document.getElementById('polishup-preview');
        frame.style.width = size ? size[0]+'px' : '100%';
        frame.style.height = size ? size[1]+'px' : '100%';
        // Resolve the new layout before the next selection or verification read.
        frame.getBoundingClientRect();
      },size);
      return;
    }
    if (!cdp) {
      if (preset === 'desktop') {
        if (desktop) await page.setViewportSize(desktop);
        desktop = undefined;
        return;
      }
      desktop ??= await page.evaluate(() => ({ width: innerWidth, height: innerHeight }));
      const [width, height] = dimensions(preset);
      await page.setViewportSize({ width, height });
      return;
    }
    if (emulated) {
      await cdp.send('Emulation.clearDeviceMetricsOverride');
      // Chrome acknowledges the command before the native viewport has been restored.
      await page.waitForFunction(([w, h]) => innerWidth !== w || innerHeight !== h, emulated,
        { polling: 20, timeout: 800 }).catch(error => { if (error.name !== 'TimeoutError') throw error; });
      emulated = undefined;
    }
    if (preset === 'desktop') return;
    const [width, height] = await page.evaluate(([w, h]) =>
      [Math.min(w, innerWidth), Math.min(h, innerHeight)], dimensions(preset));
    await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, mobile: false, deviceScaleFactor: 0 });
    emulated = [width, height];
  }
  const origin = url.origin;
  const css = readFileSync(new URL('./live.css', import.meta.url), 'utf8');
  const font = readFileSync(new URL('./plus-jakarta-sans.woff2', import.meta.url), 'base64');
  const local = new URL('./mark.svg', import.meta.url);
  const mark = readFileSync(existsSync(local) ? local : new URL('../assets/readme/mark.svg', import.meta.url), 'utf8');
  context.on('page', other => { if (other !== page) void other.close().catch(() => {}); });
  await context.route('**/*', route => {
    const request = route.request();
    if (request.isNavigationRequest() && new URL(request.url()).origin !== origin) return route.abort();
    // Only the managed top-level document gets the workspace. The app keeps its own response and policies.
    if (framed && request.isNavigationRequest() && request.frame() === page.mainFrame() && request.method() === 'GET') {
      const src = request.url().replaceAll('&','&amp;').replaceAll('"','&quot;');
      return route.fulfill({contentType:'text/html',body:`<!doctype html><meta charset="utf-8">
        <title>PolishUp Live</title><style>
        html,body{margin:0;overflow:hidden}
        html{background:#eef0f4}
        @media(prefers-color-scheme:dark){html{background:#101216}}
        iframe{position:absolute;inset:0;border:0;width:100%;height:100%;background:white;transform-origin:0 0}
        </style><iframe id="polishup-preview" title="Application preview" src="${src}"></iframe>`});
    }
    return route.continue();
  });
  let resizing = false;
  const preferences = { theme: 'system', compact: false };
  await page.exposeBinding('polishUpControl', async ({ page: sender, frame }, preset) => {
    if (resizing || sender !== page || frame !== preview || new URL(frame.url()).origin !== origin ||
        typeof preset !== 'string') return false;
    if (['mode:auto','mode:element','mode:area'].includes(preset)) {
      preferences.mode = preset.slice(5);
      return true;
    }
    if (preset.startsWith('contrast:')) {
      const pair = /^contrast:(#[a-f0-9]{6}):(#[a-f0-9]{6})$/.exec(preset);
      if (!pair) return false;
      const {checkPair} = await import(colorSource);
      return checkPair(pair[1],pair[2]).ratio;
    }
    const size = /^panel:(\d{1,3}):([2-8]\d)$/.exec(preset);
    if (size) {
      const [width,sheet] = size.slice(1).map(Number);
      if (sheet < 25 || sheet > 85 || width < 320 || width > 640) return false;
      preferences.panel = { width, sheet };
      return true;
    }
    if (preset === 'forget-result' && bridge) {
      bridge.comparison = undefined;
      return true;
    }
    if (preset === 'exit') {
      void page.close().catch(() => {});
      return true;
    }
    if (['system', 'light', 'dark'].includes(preset)) {
      preferences.theme = preset;
      return true;
    }
    if (['compact', 'labels'].includes(preset)) {
      preferences.compact = preset === 'compact';
      return true;
    }
    if (preset !== 'desktop' && !dimensions(preset)) return false;
    resizing = true;
    try {
      await resize(preset);
      current = preset;
      return true;
    } catch {
      await resize(current).catch(()=>{});
      return false;
    } finally { resizing = false; }
  });
  const install = async frame => {
    await frame.waitForLoadState('domcontentloaded');
    if (frame !== preview || new URL(frame.url()).origin !== origin) return;
    if (await frame.evaluate(() => !!window.__polishUpMounted)) return;
    if (framed && !await frame.evaluate(()=>window.frameElement === top.document.getElementById('polishup-preview'))) return;
    if (framed) await resize(current);
    const connected = Boolean(bridge && !bridge.expired);
    const saved = connected && bridge.comparison?.url === frame.url() ? bridge.comparison.data : null;
    const verifier = await frame.evaluateHandle(createVerification,saved);
    const handle = await frame.evaluateHandle(mount, { css, font, mark, current, preferences, origin, connected, verifier, framed, expiresAt:bridge?.expiresAt })
      .finally(() => verifier.dispose());
    if (!bridge || frame !== preview) return handle.dispose();
    const old = bridge.editor;
    if (old) bridge.detachEditor?.(old);
    bridge.preview = frame;
    bridge.editor = handle;
    if (bridge.write) await handle.evaluate(fn=>fn('outstanding'));
    if (!connected && bridge.recoveryUntil) await handle.evaluate((fn,until)=>fn('recoverable',{until}),bridge.recoveryUntil);
    if (connected && (bridge.expired || bridge.expiring))
      await handle.evaluate((fn,cmd)=>fn(cmd),bridge.expired ? 'expire' : 'expiring');
    await old?.dispose().catch(()=>{});
  };
  page.on('response',trackResponse);
  const response = await page.goto(url.href, { waitUntil:'domcontentloaded' });
  if (!response?.ok()) throw Error('Unable to open the local page.');
  preview = page.mainFrame().childFrames()[0];
  if (!preview) throw Error('Unable to create the Live preview.');
  let blocked = false;
  try {
    await preview.waitForURL(u=>u.href !== 'about:blank',{waitUntil:'domcontentloaded',timeout:15000});
  } catch (error) {
    if (!/BLOCKED_BY_RESPONSE|frame-ancestors|X-Frame-Options/i.test(error.message)) throw error;
    blocked = true;
  }
  page.off('response',trackResponse);
  if (appStatus >= 400) throw Error('Unable to open the local page (HTTP '+appStatus+').');
  if (blocked || new URL(preview.url()).origin !== origin || !await preview.evaluate(()=>!!window.frameElement).catch(()=>false)) {
    framed = false;
    console.warn('Embedded preview unavailable. Viewport changes will also resize the tools.');
    const direct = await page.goto(url.href,{waitUntil:'domcontentloaded'});
    if (!direct?.ok() || new URL(page.url()).origin !== origin) throw Error('Unable to open the local page.');
    preview = page.mainFrame();
  }
  await install(preview);
  page.on('framenavigated', frame => {
    if (frame === page.mainFrame() && new URL(frame.url()).origin !== origin) return void page.close().catch(()=>{});
    if (frame !== preview && !(framed && frame.parentFrame() === page.mainFrame() && preview.isDetached())) return;
    if (new URL(frame.url()).origin !== origin) {
      if (frame.url() !== 'about:blank') void page.close().catch(()=>{});
      return;
    }
    preview = frame;
    if (bridge?.comparison && bridge.comparison.url !== frame.url()) bridge.comparison = undefined;
    install(frame).catch(() => { if (!page.isClosed() && frame === preview) console.error('Live overlay unavailable. Reload the local page.'); });
  });
  return page;
}

export async function runEditor(openBrowser, value) {
  const url = localURL(value);
  let session, agent, interrupted = false, finish;
  function stop(signal) {
    interrupted = true;
    if (signal === 'SIGINT') process.exitCode = 130;
    finish?.();
  }
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
  try {
    session = await openBrowser();
    if (interrupted) return;
    const bridge = {};
    try { agent = await connectAgent(bridge); }
    catch (error) {
      const reason = error.code === 'ENAMETOOLONG' ? ' The local socket path is too long.' : '';
      console.warn('Agent channel unavailable.' + reason + ' Use Copy request or Copy selected comments.');
    }
    if (interrupted) return;
    const page = await attach(session.browser, url, agent && bridge);
    if (interrupted) return;
    bridge.page = page;
    if (agent) console.log('Live session ' + agent.id + ' · Interactive: live agent ' + agent.id + ' listen. Manual: pickup <code>.');
    if (session.launcher) console.log(session.launcher);
    console.log('Browser: ' + session.channel + ' ' + session.browser.version() + '. Use the window opened by PolishUp Live.');
    console.log('PolishUp Live · Close the tab or press Ctrl+C to exit.');
    await new Promise(resolve => {
      finish = resolve;
      page.once('close', resolve);
      if (page.isClosed()) resolve();
    });
  } finally {
    try {
      try { agent?.close(); }
      finally { await session?.close(); }
    } finally {
      process.off('SIGINT', stop);
      process.off('SIGTERM', stop);
    }
  }
}
