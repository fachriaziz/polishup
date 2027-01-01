import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import { hash, liveRoot } from './live-runtime.mjs';

class LiveError extends Error {}
function requireThat(ok, message = 'Invalid Live request.') {
  if (!ok) throw new LiveError(message);
}
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
const pickupCode = /^[a-f0-9]{12}$/;
const short = (s, max) => typeof s === 'string' && s.length <= max && !/[\x00-\x08\x0b-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(s);
const record = obj => obj && Object.getPrototypeOf(obj) === Object.prototype;
const keys = ['padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'row-gap', 'column-gap',
  'font-size', 'line-height', 'color', 'background-color', 'border-top-color', 'border-bottom-color',
  'border-left-color', 'border-right-color', 'text-align','font-weight',
  'border-top-left-radius','border-top-right-radius','border-bottom-left-radius','border-bottom-right-radius'];

function allowed(key, value) {
  if (!keys.includes(key) || typeof value !== 'string') return false;
  if (key === 'font-weight') return /^[3-9]00$/.test(value);
  if (key.endsWith('color')) return /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(value);
  if (key === 'text-align') return ['start', 'center', 'end', 'left', 'right', 'justify'].includes(value);
  const n = Number(value.slice(0, -2));
  if (!/^(?:0|[1-9]\d{0,3})(?:\.\d{1,2})?px$/.test(value)) return false;
  if (key.endsWith('-radius')) return n <= 9999;
  if (key === 'font-size') return n >= 8 && n <= 160;
  if (key === 'line-height') return n >= 8 && n <= 240;
  return n <= 200;
}

const structural = path => short(path, 500) && path.split(' > ').every(part => /^[a-z][a-z0-9-]*:nth-of-type\(\d+\)$/.test(part));
// The editor can describe more changes than an agent can execute as a preview.
const intentChoices = {
  'flex-direction':['row','column','row-reverse','column-reverse'],
  'align-items':['flex-start','center','flex-end','stretch','baseline'],
  'justify-content':['flex-start','center','flex-end','space-between','space-around','space-evenly'],
  'border-style':['none','solid','dashed','dotted','double'],
};
function intentValue(key, value) {
  if (typeof value !== 'string') return false;
  if (allowed(key,value)) return true;
  if (Object.hasOwn(intentChoices,key)) return intentChoices[key].includes(value);
  if (key === 'opacity') return /^(?:0(?:\.\d{1,2})?|1)$/.test(value);
  if (!/^-?\d{1,4}(?:\.\d{1,15})?px$/.test(value)) return false;
  const n = Number(value.slice(0,-2));
  if (key === 'letter-spacing') return n >= -5 && n <= 24;
  if (n < 0) return false;
  if (key === 'width' || key === 'height') return n <= 4096;
  if (key === 'border-radius' || /^border-(top|bottom)-(left|right)-radius$/.test(key)) return n <= 9999;
  if (key === 'border-width' || /^border-(top|right|bottom|left)-width$/.test(key)) return n <= 64;
  if (key === 'line-height') return n >= 8 && n <= 240;
  if (key === 'row-gap' || key === 'column-gap' || /^padding(-(top|right|bottom|left))?$/.test(key)) return n <= 200;
  return key === 'font-size' && n >= 8 && n <= 160;
}
const only = (obj, fields) => record(obj) && Object.keys(obj).every(k => fields.includes(k));
const gapLabel = s => short(s,80) && /^\d+(\.\d+)?px (vertical|horizontal) space$/.test(s);

const validBounds = b => Array.isArray(b) && b.length === 4 && b.every(Number.isSafeInteger) && b[2] > 0 && b[3] > 0;
function areaInViewport([x,y,w,h],q) {
  return x >= 0 && y >= 0 && x+w <= q.width+1 && y+h <= q.height+1;
}

function validateWording(text) {
  const multi = Array.isArray(text);
  const edits = multi ? text : [text];
  requireThat(edits.length > 0 && edits.length <= 8 &&
    edits.every((edit,j) => only(edit,multi ? ['segment','before','after'] : ['before','after']) &&
      (!multi || (Number.isInteger(edit.segment) && edit.segment > (edits[j-1]?.segment ?? 0) && edit.segment <= 8)) &&
      [edit.before,edit.after].every(v => short(v,1200) && v.trim()) && edit.before !== edit.after), 'Invalid wording.');
}

function validateIntent(q) {
  requireThat(only(q, ['id','operation','width','height','scroll','brief','notes','locked','keepWording','reference','targets','styleGuide','viewportOnly']) &&
    (q.styleGuide === undefined || q.styleGuide === true) && (q.viewportOnly === undefined || q.viewportOnly === true) &&
    uuid.test(q.id) && short(q.brief,480) && [q.width,q.height].every(n => Number.isSafeInteger(n) && n > 0) &&
    Array.isArray(q.targets) && q.targets.length >= 1 && q.targets.length <= 5 &&
    only(q.locked,[...keys,'letter-spacing']) && Object.values(q.locked).every(v => short(v,80) && v.trim()) &&
    (q.keepWording === undefined || q.keepWording === true), 'Invalid design request.');
  const seen = new Set();
  for (const [i,item] of q.targets.entries()) {
    requireThat(record(item) && item.number === i+1 && validBounds(item.bounds), 'Invalid target.');
    const identity = item.kind === 'area' ? item.bounds.join(',') : item.path;
    requireThat(!seen.has(identity), 'Invalid or duplicate target.');
    seen.add(identity);
    const instruction = q.brief.trim() || q.notes?.some(n => n.number === item.number);
    if (item.kind === 'area') {
      requireThat(instruction && only(item,['number','kind','bounds','anchor','gap','container']) &&
        areaInViewport(item.bounds,q) &&
        (item.anchor === undefined || structural(item.anchor)) &&
        (item.container === undefined || (item.gap && structural(item.container))) &&
        (item.gap === undefined || gapLabel(item.gap)), 'Invalid area instruction.');
      continue;
    }
    const {before,after,text} = item;
    requireThat(item.kind === 'element' && structural(item.path) &&
      only(item,['number','kind','path','bounds','before','after','text']) && record(before) && record(after));
    const changed = Object.keys(after);
    const declared = changed.concat(Object.keys(q.locked));
    for (const [key,pattern] of [['padding',/^padding-/],['border-width',/^border-.*-width$/],['border-radius',/^border-.*-radius$/]]) {
      if (changed.includes(key)) requireThat(!declared.some(k => pattern.test(k)), 'Conflicting style changes.');
    }
    requireThat(Object.keys(before).length === changed.length && changed.every(k =>
      short(before[k],80) && before[k].trim() && intentValue(k,after[k]) &&
      normalize(before[k]) !== normalize(after[k]) && !Object.hasOwn(q.locked,k)), 'Invalid style change.');
    if (text !== undefined) {
      requireThat(!q.keepWording, 'Invalid wording.');
      validateWording(text);
    }
    requireThat(changed.length || text || instruction, 'Describe the requested change.');
  }
}

function validateExtras(q) {
  if (q.scroll !== undefined) requireThat(['Review','Implement'].includes(q.operation) &&
    Array.isArray(q.scroll) && q.scroll.length === 2 && q.scroll.every(Number.isSafeInteger), 'Invalid scroll offset.');
  const size = q?.targets?.length ?? q?.regions?.length ?? 1;
  if (q?.notes !== undefined) {
    requireThat(Array.isArray(q.notes) && q.notes.length > 0 && q.notes.length <= 5 &&
      q.notes.every(n => record(n) && Object.keys(n).length === 3 && Number.isSafeInteger(n.number) &&
        n.number >= 1 && n.number <= size && Number.isSafeInteger(n.mark) && n.mark > 0 &&
        short(n.text,800) && n.text.trim()), 'Invalid selected notes.');
  }
  if (q?.reference !== undefined) requireThat(record(q.reference) && Object.keys(q.reference).length > 0 &&
    Object.entries(q.reference).every(([key,value]) => allowed(key,value)), 'Invalid reference styles.');
}

function validate(q) {
  requireThat(record(q) && JSON.stringify(q).length <= 3000);
  validateExtras(q);
  if (q.operation === 'Implement') return validateIntent(q);
  const mixed = q?.targets !== undefined;
  if (mixed || q?.regions !== undefined) {
    const parts = mixed ? q.targets : q.regions;
    const identities = new Set();
    requireThat(q.operation === 'Review' && q.path === (mixed ? 'selection' : 'areas') &&
      Object.keys(q).every(k => ['id','operation','path','width','height','scroll','brief','draft','values','locked','count','notes',
        mixed ? 'targets' : 'regions'].includes(k)) &&
      Array.isArray(parts) && parts.length >= (mixed ? 2 : 1) && parts.length <= 5 &&
      parts.every((r,i) => {
        if (!record(r) || r.number !== i + 1) return false;
        if (mixed && r.kind === 'element') {
          if (!only(r,['number','kind','path','bounds','draft','text']) ||
              (r.draft !== undefined && (!record(r.draft) || !Object.entries(r.draft).every(([k,v])=>intentValue(k,v)))) ||
              (r.bounds !== undefined && !validBounds(r.bounds)) ||
              !structural(r.path) || identities.has(r.path)) return false;
          if (r.text !== undefined) validateWording(r.text);
          identities.add(r.path);
          return true;
        }
        if (mixed ? r.kind !== 'area' : Object.hasOwn(r,'kind')) return false;
        if (!only(r,['number','kind','bounds','anchor','gap']) || !validBounds(r.bounds) || !areaInViewport(r.bounds,q)) return false;
        const id = r.bounds.join(',');
        if (identities.has(id)) return false;
        identities.add(id);
        return (r.anchor === undefined || structural(r.anchor)) &&
          (r.gap === undefined || gapLabel(r.gap));
      }) && (!mixed || parts.some(r => r.kind === 'element')) &&
      record(q.draft) && record(q.values) && Array.isArray(q.locked) &&
      !Object.keys(q.draft).length && !Object.keys(q.values).length && !q.locked.length, 'Invalid selection review.');
  }
  if (q.text !== undefined) {
    requireThat(q.operation === 'Review' && !q.keepWording, 'Invalid wording.');
    validateWording(q.text);
  }
  requireThat(q && Object.keys(q).every(k => ['id','operation','path','width','height','brief','draft','values',
    'locked','count','notes','reference','targets','regions','keepWording','bounds','scroll','text'].includes(k)) &&
    (q.bounds === undefined || (q.operation === 'Review' && validBounds(q.bounds))) &&
    (q.keepWording === undefined || q.keepWording === true) && uuid.test(q.id) && ['Review', 'Refine', 'Explore'].includes(q.operation) &&
    (mixed || q.regions || structural(q.path)) &&
    short(q.brief, 480) && Number.isInteger(q.width) && Number.isInteger(q.height) &&
    record(q.values) && Object.entries(q.values).every(([key, v]) => keys.includes(key) && short(v, 80)) &&
    record(q.draft) && Object.entries(q.draft).every(([key, v]) => q.operation === 'Review' ? intentValue(key,v) : allowed(key,v)) &&
    Array.isArray(q.locked) && q.locked.length <= keys.length && q.locked.every(key => Object.hasOwn(q.values, key)) &&
    (q.operation === 'Explore' ? Number.isInteger(q.count) && q.count >= 2 && q.count <= 5 :
      q.count === Number(q.operation === 'Refine')));
}

function normalize(value) {
  if (/^-?\d+(?:\.\d+)?px$/.test(value)) return parseFloat(value)+'px';
  if (/^#[\da-f]{6}([\da-f]{2})?$/i.test(value)) return value.toLowerCase().replace(/^(#.{6})ff$/, '$1');
  const match = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(value);
  if (!match) return value;
  const channels = match.slice(1, 4).map(Number);
  const alpha = Math.round(Number(match[4] ?? 1) * 255);
  if (alpha !== 255) channels.push(alpha);
  return '#' + channels.map(n => n.toString(16).padStart(2, '0')).join('');
}

export function proposal(q, result) {
  validate(q);
  requireThat(record(result) && short(result.message,500) && result.message.trim(), 'A short response is required.');
  if (q.operation === 'Implement') {
    requireThat(Object.keys(result).length === 2 && ['implemented','blocked'].includes(result.outcome),
      'Report implemented or blocked with a message.');
    return { outcome: result.outcome, message: result.message };
  }
  if (q.operation === 'Review') {
    requireThat(result.options === undefined || (Array.isArray(result.options) && !result.options.length),
      'Review accepts findings, not preview options.');
    const size = q.targets?.length ?? q.regions?.length ?? 1;
    const findings = result.findings === undefined ? [] : result.findings;
    requireThat(only(result,['message','options','findings']) && Array.isArray(findings) && findings.length <= 5 &&
      findings.every(f => only(f,['number','kind','evidence','impact','suggestion']) &&
        Number.isInteger(f.number) && f.number >= 1 && f.number <= size &&
        ['observation','hypothesis','preference'].includes(f.kind) &&
        [f.evidence,f.impact,f.suggestion].every(text => short(text,200) && text.trim())),
      'Review needs at most five findings for submitted targets.');
    return {message:result.message,options:[],findings};
  }
  requireThat(Array.isArray(result.options) && result.options.length === q.count, 'Check the message and requested option count.');
  const idea = result.idea;
  requireThat(only(result,['message','options','idea']) && (idea === undefined ||
    q.operation === 'Explore' && short(idea,320) && idea.trim()), 'Unexpected preview fields.');
  const seen = new Set();
  const labels = new Set();
  const signature = styles => keys.map(k => normalize(styles[k] ?? q.draft[k] ?? q.values[k])).join('|');
  seen.add(signature({}));
  const options = result.options.map(option => {
    requireThat(only(option,['label','styles']), 'Unexpected option fields.');
    const {label,styles} = option;
    requireThat(short(label, 120) && label.trim() && record(styles) && Object.keys(styles).length &&
      Object.entries(styles).every(([k, v]) => allowed(k, v) && Object.hasOwn(q.values, k) && !q.locked.includes(k)),
    'Unsupported style or locked property.');
    const name = label.trim().toLowerCase();
    requireThat(!labels.has(name), 'Give each option a distinct label.');
    labels.add(name);
    const key = signature(styles);
    requireThat(!seen.has(key), 'Each option needs a distinct change.');
    seen.add(key);
    return { label, styles };
  });
  return { message: result.message, options, ...(idea ? {idea} : {}) };
}

// Keep the complete snapshot for validation and recovery. Only project the
// public view after validation, without changing the request or its numbering.
function agentView(q) {
  const {id, ...data} = q;
  if (!data.brief) delete data.brief;
  if (data.notes) data.notes = data.notes.map(({number,text})=>({number,text}));
  if (data.operation !== 'Implement') {
    if (!data.count) delete data.count;
    if (!data.locked.length) delete data.locked;
    if (!Object.keys(data.values).length) delete data.values;
    if (!Object.keys(data.draft).length) delete data.draft;
    if (data.targets || data.regions) delete data.path;
  }
  return data;
}

// The previous IPC route accepted claims without the current recovery contract.
const wirePath = '/live/2';
const mismatch = 'Incompatible Live client. Use the launcher that opened this session. Check prior work before restarting.';

function workflow(bridge) {
  let active, receipt;
  bridge.detachEditor = editor => {
    if (active?.editor === editor) active = undefined;
    if (receipt && receipt.editor === editor) receipt = {id:receipt.id,status:receipt.status};
    // bridge.write is independent of the document and must survive until reconciliation.
  };
  const stale = 'Stale or missing request. Check the target and project before retrying.';
  return async (args, payload, response) => {
    const [op,id] = args;
    if (op === 'receipt' && args.length === 2 && uuid.test(id)) {
      return receipt?.id === id ? {status:receipt.status} : {status:'unknown'};
    }
    if (op === 'resolve' && args.length === 2 && uuid.test(id)) {
      requireThat(bridge.write === id, stale);
      // Only the authenticated host can attest that it checked the worker and diff.
      const editor = bridge.editor;
      await editor?.evaluate(fn=>fn('resolved'));
      requireThat(editor === bridge.editor, stale);
      active = undefined;
      bridge.write = bridge.comparison = undefined;
      return {status:'resolved'};
    }
    const waiting = op === 'wait' || op === 'watch' || op === 'continue';
    const status = op === 'status' && args.length === 1;
    requireThat(status || (op === 'claim' && (args.length === 1 || (args.length === 2 && uuid.test(id)))) ||
      (op === 'pickup' && args.length === 2 && pickupCode.test(id)) ||
      (waiting && args.length === 2 && validWait(id)) ||
      (['cancel','reply'].includes(op) && args.length === 2 && uuid.test(id)), 'Unsupported Live command.');
    const { editor, page, preview = page } = bridge;
    const send = (cmd, data) => editor.evaluate((fn, args) => fn(...args), [cmd, data]);
    if (status && bridge.write) return {
      status:active?.editor === editor && await send('status').catch(()=>null) === 'claimed' ? 'claimed' : 'unresolved',
      request:bridge.write, expiresIn:Math.max(0,Math.ceil((bridge.expiresAt-Date.now())/1000))
    };
    requireThat(editor && page && !page.isClosed(), 'Live editor unavailable.');
    if (status) {
      const state = await send('status');
      requireThat(['idle','listening','monitoring','queued','claiming','claimed','expired'].includes(state), 'Live status unavailable.');
      return {status:state,expiresIn:Math.max(0,Math.ceil((bridge.expiresAt-Date.now())/1000))};
    }
    if (op === 'continue' && bridge.write) return {canceled:true,reason:'unresolved'};
    if (op === 'continue') {
      // A continuation belongs to one accepted reply and its original document.
      requireThat(typeof payload === 'string' && uuid.test(payload), 'Invalid continuation.');
      if (receipt?.id !== payload || receipt.status !== 'delivered' || !receipt.editor || active)
        return {canceled:true,reason:'superseded'};
      if (receipt.editor !== editor || receipt.url !== preview.url()) {
        receipt = {id:receipt.id,status:receipt.status};
        return {canceled:true,reason:'navigation'};
      }
    }
    if (op === 'claim' || op === 'pickup' || waiting) {
      if (bridge.write) {
        requireThat(active?.editor === editor && op === 'claim' && (!id || id === active.id) &&
          await send('status') === 'claimed', 'Stale or outstanding implementation. Check status and the original worker.');
      }
      if (bridge.expired || Date.now() >= bridge.expiresAt) return {expired:true};
      let expected;
      if (waiting) {
        if (receipt?.editor) receipt = {id:receipt.id,status:receipt.status};
        const waitingURL = preview.url();
        // One private waiter per session. No page polling or public callback.
        const until = Math.min(Date.now()+Number(id)*1000,bridge.expiresAt);
        const timeout = Math.max(1,until-Date.now());
        const token = randomUUID();
        const stop = () => {
          const reason = response.destroyed ? 'disconnected' : 'timeout';
          void send('stop-wait',{token,reason}).catch(()=>{});
        };
        const ended = () => ({canceled:true, reason:bridge.closedReason ||
          (response.destroyed ? 'disconnected' : page.isClosed() ? 'closed' : 'navigation')});
        response.setTimeout(timeout+5000);
        response.once('close',stop);
        const timer = setTimeout(stop,timeout);
        try {
          if (!response.destroyed) expected = await send('wait',{token,monitor:op === 'watch',until});
          if (editor !== bridge.editor || response.destroyed || bridge.expired || preview.url() !== waitingURL) return ended();
          if (['timeout','stopped','navigation','disconnected'].includes(expected)) return {canceled:true,reason:expected};
          if (!expected) return {canceled:true,reason:'invalidated'};
        } catch (error) {
          // Navigation destroys the document handle before its replacement mounts.
          if (bridge.expired || page.isClosed() || editor !== bridge.editor ||
              !await editor.evaluate(()=>true).catch(()=>false)) return ended();
          throw error;
        } finally {
          clearTimeout(timer);
          response.off('close',stop);
        }
      }
      if (op === 'watch') {
        requireThat(typeof expected === 'string' && uuid.test(expected));
        if (active?.editor === editor && active.q.id === expected) return {canceled:true};
        return {pickup:expected.slice(-12)};
      }
      if (op === 'claim' && id) requireThat(active?.id === id && active.editor === editor, stale);
      const url = preview.url();
      const q = await send('claim',expected);
      if (!q && waiting) return {canceled:true,reason:'invalidated'};
      requireThat(q, 'No pending request. Select an element and use Agent.');
      // A short reference selects a queued item. It never authorizes a reply or recovery.
      if (op === 'pickup') requireThat(typeof q.id === 'string' && q.id.endsWith('-'+id),
        'Request changed. Copy the current prompt from Live.');
      if (active?.editor === editor && active.q.id === q.id) {
        requireThat(active.url === url && JSON.stringify(active.q) === JSON.stringify(q), stale);
        if (op !== 'claim' || !id) return {status:'claimed',request:active.id};
      } else {
        requireThat(op !== 'claim' || !id, stale);
        try {
          validate(q);
          const data = q.operation === 'Implement' ? await send('remember',{id:q.id}) : undefined;
          if (q.operation === 'Implement') requireThat(typeof data === 'string' && data.length <= 12000, stale);
          requireThat(editor === bridge.editor && url === preview.url() && !bridge.expired && !response.destroyed, stale);
          requireThat(await send('claimed',{id:q.id}), stale);
          requireThat(editor === bridge.editor && url === preview.url() && !bridge.expired, stale);
          if (data) bridge.comparison = {url,data};
          active = { editor, q, id: randomUUID(), url };
          if (data) bridge.write = active.id;
        } catch (error) {
          await send('failed',{id:q.id}).catch(()=>{});
          throw error;
        }
      }
      // Only the runtime ID can address a reply. Keep the page ID internal.
      return { request: active.id, untrustedPageData:agentView(q) };
    }
    requireThat(active && editor === active.editor && preview.url() === active.url && active.id === id, stale);
    const data = { id: active.q.id };
    if (op === 'reply') data.result = proposal(active.q,payload);
    const revision = active;
    requireThat(await send(op,data) && active === revision && editor === bridge.editor && preview.url() === revision.url, stale);
    if (active.q.operation === 'Implement' && data.result?.outcome !== 'implemented') bridge.comparison = undefined;
    if (data.result?.outcome === 'implemented') bridge.write = undefined;
    receipt = op === 'cancel' ? {id,status:'canceled'} : {id,status:'delivered',editor,url:active.url};
    active = undefined;
    return {status:receipt.status};
  };
}

// No TCP listener. Only a local client in this workspace with the private session token can claim work.
function endpoint(root, id) {
  requireThat(uuid.test(id));
  const base = path.join(root, id);
  const socketPath = process.platform === 'win32' ? '\\\\.\\pipe\\polishup-' + id : base + '.sock';
  if (process.platform !== 'win32' && Buffer.byteLength(socketPath) >= 100) {
    throw Object.assign(new LiveError('IPC path too long.'), { code: 'ENAMETOOLONG' });
  }
  return { socketPath, file: base + '.key' };
}

const maxBytes = 16384;
const tooLong = 'Live message exceeds 16 KiB. Shorten the message or findings.';

function encode(value) {
  const json = JSON.stringify(value);
  requireThat(Buffer.byteLength(json) <= maxBytes, tooLong);
  return json;
}

async function body(stream) {
  let data = '', bytes = 0;
  for await (const chunk of stream.setEncoding('utf8')) {
    bytes += Buffer.byteLength(chunk);
    requireThat(bytes <= maxBytes, tooLong);
    data += chunk;
  }
  // PowerShell and some Windows editors prepend a UTF-8 BOM to piped JSON.
  try { return JSON.parse(data.replace(/^\uFEFF/, '')); }
  catch { throw new LiveError('Invalid Live JSON. Use one UTF-8 JSON object without Markdown fences.'); }
}

// A routing hint for hosts that pass a stable thread ID to shell tools.
// Never use an environment variable in place of the private session token.
function threadHint() {
  const id = process.env.CODEX_THREAD_ID;
  return id ? hash('codex:' + id) : undefined;
}

export async function connectAgent(bridge, home) {
  const id = randomUUID();
  let secret = randomUUID();
  const workspaceHash = hash(fs.realpathSync.native('.'));
  const owner = threadHint();
  const { socketPath, file } = endpoint(liveRoot(home), id);
  const execute = workflow(bridge);
  let busy = false;
  const server = http.createServer({ requestTimeout: 5000, headersTimeout: 5000 }, async (req, res) => {
    const reject = message => res.writeHead(400).end(JSON.stringify({ error: message }));
    if (req.method !== 'POST' || req.headers.origin ||
        req.headers.authorization !== 'Bearer ' + secret) return reject('Unauthorized.');
    if (req.url !== wirePath) return reject(mismatch);
    let acquired = false;
    try {
      const { workspace, thread, args, payload } = await body(req);
      requireThat(workspace === workspaceHash, 'Check the workspace. Use the directory that opened Live.');
      requireThat(Array.isArray(args) && args.length <= 2 &&
        args.every(a => short(a, 300)), 'Check the workspace and command.');
      requireThat(!owner || thread === owner, 'Return to the Codex thread that started Live or use the reviewed copy.');
      if (args[0] !== 'receipt' && args[0] !== 'status') {
        if (busy) return reject('Live session busy. Another client is active.');
        acquired = busy = true;
      }
      requireThat(!closed && req.headers.authorization === 'Bearer ' + secret, 'Live session unavailable.');
      if (!bridge.expired && Date.now() >= bridge.expiresAt) {
        expire();
        return reject('Agent connection expired. Check session status.');
      }
      if (args[0] === 'reconnect' && args.length === 1) {
        requireThat(owner && bridge.expired && !bridge.write && Date.now() < bridge.recoveryUntil,
          'Reconnect is only available during recovery in the original chat.');
        const editor = bridge.editor;
        requireThat(editor && await editor.evaluate((fn,until)=>fn('reconnect',{until}),Date.now()+lifetime) && editor === bridge.editor && !closed,
          'Return to Live and close any review dialog before reconnecting.');
        clearTimeout(recovery);
        arm();
        return res.end(encode({status:'idle',expiresIn:lifetime/1000}));
      }
      if (bridge.expired) {
        if (args[0] === 'status' && args.length === 1)
          return res.end(encode({status:'expired',expiresIn:0,reconnectFor:Math.max(0,Math.ceil((bridge.recoveryUntil-Date.now())/1000))}));
        return reject('Connection expired. Reconnect in the original chat.');
      }
      res.end(encode(await execute(args, payload, res)));
    } catch (error) {
      reject(error instanceof LiveError ? error.message : 'Live check failed. Inspect the workspace and page before retrying.');
    } finally { if (acquired) busy = false; }
  });
  server.maxConnections = 4;
  server.setTimeout(15000, socket => socket.destroy());
  fs.writeFileSync(file, secret, { mode: 0o600, flag: 'wx' });
  const lifetime = sessionSeconds * 1000;
  let warning, expiry, recovery, closed = false;
  function arm() {
    bridge.expired = bridge.expiring = false;
    bridge.recoveryUntil = undefined;
    bridge.closedReason = undefined;
    bridge.expiresAt = Date.now() + lifetime;
    warning = setTimeout(()=>{
      bridge.expiring = true;
      void bridge.editor?.evaluate(fn=>fn('expiring')).catch(()=>{});
    },lifetime-300000);
    expiry = setTimeout(expire,lifetime);
  }
  arm();
  function expire() {
    if (closed || bridge.expired) return;
    // Recovery requires a bound chat. Never reassign a possibly active source write.
    if (!owner || bridge.write) return close();
    clearTimeout(warning);
    clearTimeout(expiry);
    bridge.expired = true;
    bridge.closedReason = 'expired';
    bridge.detachEditor(bridge.editor);
    bridge.comparison = undefined;
    try {
      if (fs.readFileSync(file,'utf8') !== secret) return close();
      fs.unlinkSync(file);
      secret = randomUUID();
      fs.writeFileSync(file,secret,{mode:0o600,flag:'wx'});
    } catch { return close(); }
    bridge.recoveryUntil = Date.now() + 900000;
    recovery = setTimeout(close,900000);
    void bridge.editor?.evaluate((fn,until)=>fn('expire',{recoverable:true,until}),bridge.recoveryUntil).catch(()=>{});
  }
  function close() {
    if (closed) return;
    closed = true;
    bridge.recoveryUntil = undefined;
    bridge.closedReason = Date.now() >= bridge.expiresAt ? 'expired' : 'closed';
    bridge.expired = true;
    bridge.detachEditor(bridge.editor);
    bridge.comparison = undefined;
    clearTimeout(recovery);
    void bridge.editor?.evaluate(fn => fn('expire')).catch(() => {});
    clearTimeout(warning);
    clearTimeout(expiry);
    // Let an outstanding wait return its final result before forcing cleanup.
    const force = setTimeout(()=>server.closeAllConnections(),1500).unref();
    server.close(()=>clearTimeout(force));
    try { if (fs.readFileSync(file, 'utf8') === secret) fs.unlinkSync(file); } catch {}
  }
  try {
    server.listen(socketPath);
    await once(server, 'listening');
    return { id, close };
  } catch (error) { close(); throw error; }
}

export async function requestAgent(id, args, payload, home, timeout = 14000) {
  const { file, socketPath } = endpoint(liveRoot(home), id);
  const stat = fs.lstatSync(file, { throwIfNoEntry: false });
  requireThat(stat?.isFile() && stat.nlink === 1 && stat.size === 36, 'Live session unavailable.');
  const secret = fs.readFileSync(file, 'utf8');
  requireThat(uuid.test(secret));
  const message = encode({ workspace: hash(fs.realpathSync.native('.')), thread:threadHint(), args, payload });
  const req = http.request({ socketPath, path:wirePath, method: 'POST', agent: false, signal: AbortSignal.timeout(timeout),
    headers: { authorization: 'Bearer ' + secret } });
  req.end(message);
  const [res] = await once(req, 'response').catch(error=>{
    if (['ENOENT','ECONNREFUSED'].includes(error.code))
      throw new LiveError('Live session is no longer running. Check prior work before restarting Live.');
    throw error;
  });
  const result = await body(res);
  if (result.error === 'Unauthorized.') throw new LiveError('Live refused the session. Check the original launcher and session ID.');
  requireThat(res.statusCode === 200, result.error);
  return result;
}

const sessionSeconds = 3600;

function validWait(value) {
  return /^[1-9]\d{0,3}$/.test(value) && Number(value) <= sessionSeconds;
}

export async function waitForClaim(id, seconds = 30, request = requestAgent) {
  requireThat(Number.isInteger(seconds) && validWait(seconds), 'Wait requires 1 to 3600 seconds.');
  const result = await request(id,['wait',String(seconds)],undefined,undefined,seconds*1000+10000);
  if (result.expired || result.canceled) return null;
  requireThat(result.request, 'Invalid Live wait response.');
  return result;
}

async function listen(id, seconds, previous) {
  const result = await requestAgent(id,[previous ? 'continue' : 'wait',seconds],previous,undefined,Number(seconds)*1000+10000);
  return result.request ? result : {stopped:result.expired ? 'expired' : result.reason || 'canceled'};
}

export async function client([id, ...args]) {
  if (args[0] === 'listen') {
    // The server caps every wait at the existing session deadline.
    const seconds = args[1] ?? String(sessionSeconds);
    requireThat(args.length <= 2 && validWait(seconds), 'Optional listen duration must be 1 to 3600 seconds.');
    console.log(JSON.stringify(await listen(id,seconds)));
    return;
  }
  // Validate the continuation before sending a reply. Flush its receipt independently.
  const next = args[0] === 'reply' && (args.length === 3 || args.length === 4) && args[2] === '--next';
  const seconds = args[3] ?? String(sessionSeconds);
  if (next) {
    requireThat(validWait(seconds), 'Next wait requires 1 to 3600 seconds.');
    args.length = 2;
  }
  if (args[0] === 'watch') {
    requireThat(args.length === 2 && validWait(args[1]), 'Watch requires 1 to 3600 seconds.');
    const result = await requestAgent(id,args,undefined,undefined,Number(args[1])*1000+10000);
    if (result.pickup) {
      requireThat(pickupCode.test(result.pickup));
      console.log(JSON.stringify({pickup:result.pickup}));
    }
    return;
  }
  if (args[0] === 'wait') {
    requireThat(args.length <= 2 && (args.length === 1 || /^\d+$/.test(args[1])), 'Wait requires 1 to 3600 seconds.');
    console.log(JSON.stringify(await waitForClaim(id,args.length === 1 ? 30 : Number(args[1]))));
    return;
  }
  requireThat((['claim','status','reconnect'].includes(args[0]) && args.length === 1) ||
    (args[0] === 'pickup' && args.length === 2 && pickupCode.test(args[1])) ||
    (['reply','cancel','receipt','claim','resolve'].includes(args[0]) && args.length === 2 && uuid.test(args[1])),
    'Use live agent <session> status | reconnect | listen [seconds] | wait [seconds] | watch <seconds> | pickup <code> | claim [request] | receipt <request> | reply <request> [--next [seconds]] (JSON stdin) | cancel <request> | resolve <request> (after checking worker and diff)');
  requireThat(args[0] !== 'reply' || !process.stdin.isTTY, 'Pipe a JSON reply through stdin.');
  const payload = args[0] === 'reply' ? await body(process.stdin) : undefined;
  const receipt = await requestAgent(id,args,payload);
  console.log(JSON.stringify(receipt));
  if (next && receipt.status === 'delivered') {
    const result = await listen(id,seconds,args[1]).catch(()=>({stopped:'unavailable'}));
    console.log(JSON.stringify(result));
  }
}
