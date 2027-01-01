import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

// The caller supplies a stable role/instance locator and non-sensitive context tags.
const numericStyles = ['fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'rowGap', 'columnGap',
  'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'];
const wrapStyles = {
  overflowWrap: ['normal', 'break-word', 'anywhere'],
  wordBreak: ['normal', 'break-all', 'keep-all', 'break-word', 'auto-phrase'],
  whiteSpace: ['normal', 'nowrap', 'pre', 'pre-wrap', 'pre-line', 'break-spaces',
    'preserve-breaks nowrap', 'break-spaces nowrap'],
};
const wrapKeys = Object.keys(wrapStyles);
const styleKeys = [...numericStyles, ...wrapKeys];

function snapshot({ target, state, theme, locale, content, zoom, revision, variant }, measurement) {
  return { schemaVersion: 1, target, state, theme, locale, content, zoom, revision, variant, measurement };
}

export async function observe(locator, context) {
  return snapshot(context, await locator.evaluateAll(measure, { styles: context.styles === true ? styleKeys : undefined }));
}

function named(root, hint) {
  if (typeof hint?.role !== 'string' || !hint.role.trim() || typeof hint.name !== 'string' || !hint.name.trim()) {
    throw new Error('Supply an exact role and accessible name for each selection.');
  }
  return root.getByRole(hint.role, { name: hint.name, exact: true });
}

// Keep selection labels local. Only the task-local target tag enters a saved snapshot.
export async function inspectSelection(root, hint, context) {
  const minimum = context.contrastMinimum;
  const incomplete = reason => ({ result: 'incomplete', minimum, reason });
  function unavailable(measurement) {
    const result = { snapshot: snapshot(context, measurement) };
    if (minimum !== undefined) result.contrast = incomplete('No unique measurable target.');
    return result;
  }
  if (hint?.within !== undefined) {
    root = named(root, hint.within);
    const count = await root.count();
    if (count !== 1) return unavailable({ unavailable: count ? 'ambiguous' : 'missing' });
  }
  const locator = named(root, hint);
  if (minimum === undefined) return { snapshot: await observe(locator, context) };
  const color = await import('./color.mjs').catch(error => {
    if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
    return null;
  });
  if (!color) return { snapshot: await observe(locator, context), contrast: incomplete('Color helper unavailable.') };
  color.validateMinimum(minimum);
  const { pair, ...measurement } = await locator.evaluateAll(measure, {
    styles: context.styles === true ? styleKeys : undefined, colors: true,
  });
  if (measurement.unavailable) return unavailable(measurement);
  const result = { snapshot: snapshot(context, measurement) };
  if (!pair) {
    result.contrast = incomplete('Check compositing in the rendered component.');
    return result;
  }
  try {
    result.contrast = color.checkPair(pair[0], pair[1], minimum);
  } catch {
    result.contrast = incomplete('Unsupported computed color.');
  }
  return result;
}

// Pass this self-contained function to a trusted locator's evaluateAll.
// Keep project labels and revision metadata outside the page.
export function measure(elements, options = {}) {
  if (elements.length !== 1) return { unavailable: elements.length ? 'ambiguous' : 'missing' };
  const el = elements[0];
  if (!el.isConnected || !el.getClientRects().length) return { unavailable: 'no-layout' };
  const rect = el.getBoundingClientRect();
  if (!rect.width || !rect.height) return { unavailable: 'no-layout' };
  if (document.fonts.status !== 'loaded') return { unavailable: 'fonts-loading' };

  const metrics = {
    width: rect.width, height: rect.height,
    outsideViewportX: Math.max(0, -rect.left, rect.right - innerWidth),
    outsideViewportY: Math.max(0, -rect.top, rect.bottom - innerHeight),
    overflowX: Math.max(0, el.scrollWidth - el.clientWidth),
    overflowY: Math.max(0, el.scrollHeight - el.clientHeight),
    overhangX: 0, overhangY: 0,
  };
  const constraints = {};
  let styles, pair;
  // Compare viewport-relative bounds against ancestor client boxes. These
  // distances describe geometry only, never visibility or reachability.
  let depth = 0;
  for (let node = el; node; node = node.parentElement) {
    if (depth > 16) return { unavailable: 'depth-limit' };
    const style = getComputedStyle(node);
    if (style.transform !== 'none' || (style.scale && style.scale !== 'none') ||
        (style.rotate && style.rotate !== 'none') || (style.zoom && !['1', 'normal'].includes(style.zoom))) {
      return { unavailable: 'transformed' };
    }
    if (node === el) {
      if (style.visibility !== 'visible' || style.display === 'inline') return { unavailable: 'no-layout' };
      constraints.self = [style.overflowX, style.overflowY];
      const keys = Array.isArray(options) ? options : options.styles;
      if (keys) styles = Object.fromEntries(keys.map(key => [key, style[key]]));
      if (options.colors && style.backgroundImage === 'none' && style.textShadow === 'none' &&
          !style.boxShadow.includes('inset') && style.backgroundClip !== 'text' &&
          (!style.webkitTextFillColor || style.webkitTextFillColor === style.color)) {
        pair = [style.color, style.backgroundColor];
      }
    } else if (node !== document.body && node !== document.documentElement && style.display !== 'contents' && style.display !== 'inline') {
      const box = node.getBoundingClientRect();
      const left = box.left + node.clientLeft;
      const top = box.top + node.clientTop;
      for (const [axis, mode, distance] of [
        ['X', style.overflowX, Math.max(left - rect.left, rect.right - left - node.clientWidth)],
        ['Y', style.overflowY, Math.max(top - rect.top, rect.bottom - top - node.clientHeight)],
      ]) {
        if (mode === 'visible' || distance <= metrics['overhang' + axis]) continue;
        metrics['overhang' + axis] = distance;
        constraints[axis] = { depth, mode };
      }
    }
    if (pair && (style.opacity !== '1' || style.filter !== 'none' || style.mixBlendMode !== 'normal' ||
        (style.maskImage && style.maskImage !== 'none'))) {
      pair = undefined;
    }
    depth++;
  }
  if (el.getRootNode() !== document) return { unavailable: 'shadow-boundary' };
  return { viewport: [innerWidth, innerHeight], dpr: devicePixelRatio, metrics, constraints, styles, pair };
}

const contextKeys = ['target', 'state', 'theme', 'locale', 'content'];
const distances = ['overflowX', 'overflowY', 'overhangX', 'overhangY', 'outsideViewportX', 'outsideViewportY'];
const metrics = ['width', 'height', ...distances];
const positive = n => Number.isFinite(n) && n > 0;
const validMode = mode => ['visible', 'clip', 'hidden', 'scroll', 'auto'].includes(mode);

function problem(snapshot) {
  if (!snapshot || snapshot.schemaVersion !== 1) return 'schema';
  for (const key of [...contextKeys, 'revision']) {
    if (typeof snapshot[key] !== 'string' || !snapshot[key].trim() || snapshot[key].length > 128) return key;
  }
  if (!positive(snapshot.zoom)) return 'zoom';
  if (snapshot.variant !== undefined && (typeof snapshot.variant !== 'string' ||
      !snapshot.variant.trim() || snapshot.variant.length > 128)) return 'variant';
  const m = snapshot.measurement;
  if (!m) return 'measurement';
  if (['missing', 'ambiguous', 'no-layout', 'fonts-loading', 'depth-limit', 'transformed', 'shadow-boundary'].includes(m.unavailable)) return m.unavailable;
  if (m.unavailable !== undefined) return 'measurement';
  if (m.styles !== undefined && numericStyles.some(key => {
    const value = m.styles?.[key];
    return typeof value !== 'string' || value.length > 32 || !/^(?:normal|-?\d+(?:\.\d+)?(?:px|%)?)$/.test(value);
  })) return 'styles';
  // Older snapshots contain only the original numeric properties.
  if (m.styles && wrapKeys.some(key => Object.hasOwn(m.styles, key)) &&
      !wrapKeys.every(key => wrapStyles[key].includes(m.styles[key]))) return 'styles';
  if (!Array.isArray(m.viewport) || m.viewport.length !== 2 || !m.viewport.every(positive) || !positive(m.dpr)) return 'viewport';
  for (const key of metrics) {
    const value = m.metrics?.[key];
    if (!Number.isFinite(value) || value < 0 || (['width', 'height'].includes(key) && !value)) return key;
  }
  const self = m.constraints?.self;
  if (!Array.isArray(self) || self.length !== 2 || !self.every(validMode)) return 'constraints';
  for (const axis of ['X', 'Y']) {
    const edge = m.constraints[axis];
    if (m.metrics['overhang' + axis] === 0 && edge === undefined) continue;
    if (!Number.isInteger(edge?.depth) || edge.depth < 1 || edge.depth > 16 ||
        !validMode(edge.mode) || edge.mode === 'visible' || !m.metrics['overhang' + axis]) return 'constraints';
  }
}

export function compare(before, after) {
  const report = { schemaVersion: 1, operation: 'layout.compare', status: 'incomplete' };
  for (const [side, input] of [['before', before], ['after', after]]) {
    const reason = problem(input);
    if (reason) return { ...report, reason: side + '.' + reason };
  }
  const a = before.measurement, b = after.measurement;
  const mismatch = contextKeys.concat('zoom', 'variant').filter(key => before[key] !== after[key]);
  if (Boolean(a.styles) !== Boolean(b.styles)) mismatch.push('styles');
  else if (a.styles && Object.hasOwn(a.styles, 'overflowWrap') !== Object.hasOwn(b.styles, 'overflowWrap')) {
    mismatch.push('wrapping');
  }
  if (a.dpr !== b.dpr) mismatch.push('dpr');
  if (a.viewport.some((size, i) => size !== b.viewport[i])) mismatch.push('viewport');
  if (mismatch.length) return { ...report, reason: 'mismatch', mismatch };

  const changes = metrics.filter(key => a.metrics[key] !== b.metrics[key])
    .map(metric => {
      const before = a.metrics[metric], after = b.metrics[metric];
      const change = { metric, before, after };
      if (distances.includes(metric)) {
        change.trend = before === 0 ? 'introduced' : after === 0 ? 'cleared' :
          after > before ? 'increased' : 'reduced';
      }
      return change;
    });
  const styleChanges = a.styles && styleKeys.filter(key => a.styles[key] !== b.styles[key])
    .map(key => ({ property: key, before: a.styles[key], after: b.styles[key] }));
  const remaining = Object.fromEntries(distances.filter(key => b.metrics[key] > 0)
    .map(key => [key, b.metrics[key]]));
  // Select only known fields from browser data. Do not forward arbitrary page content.
  function constraints(m) {
    const result = { self: m.constraints.self };
    for (const axis of ['X', 'Y']) {
      const edge = m.constraints[axis];
      if (edge) result[axis] = { depth: edge.depth, mode: edge.mode };
    }
    return result;
  }
  const prior = constraints(a), next = constraints(b);
  const constraintChanges = [];
  for (const [index, axis] of ['X', 'Y'].entries()) {
    if (prior.self[index] !== next.self[index]) constraintChanges.push('self' + axis);
    if (prior[axis]?.depth !== next[axis]?.depth || prior[axis]?.mode !== next[axis]?.mode) {
      constraintChanges.push('ancestor' + axis);
    }
  }
  return { ...report, status: 'comparable', viewport: a.viewport, unit: 'css-px', changes, remaining, styleChanges,
    constraints: { before: prior, after: next }, constraintChanges,
    limits: 'Measurements only. Check visibility, keyboard access and action outcomes separately.' };
}

const usage = 'compare <before.json> <after.json> [--json]';

function readSnapshot(file) {
  const stat = fs.lstatSync(file);
  if (!stat.isFile() || stat.size > 16384) throw new Error();
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(file)));
}

export function runCli(args) {
  const json = args.includes('--json');
  if (args.includes('--help') || args.includes('-h')) { console.log(usage); return 0; }
  const files = args.filter(arg => arg !== '--json');
  const valid = files.length === 2 && files.every(file => !file.startsWith('-'));
  try {
    if (!valid) throw new Error();
    const report = compare(...files.map(readSnapshot));
    if (json) console.log(JSON.stringify(report));
    else if (report.status === 'incomplete') console.log('Incomplete:', report.mismatch?.join(', ') ?? report.reason);
    else {
      console.log('Comparable layout measurements (CSS px)');
      if (!report.changes.length) console.log('No measured size or overflow changes.');
      for (const change of report.changes) {
        const detail = change.trend ? ' (' + change.trend + ')' : '';
        console.log('  ' + change.metric + ': ' + change.before + ' -> ' + change.after + detail);
      }
      if (report.constraintChanges.length) console.log('Changed constraints:', report.constraintChanges.join(', '));
      for (const change of report.styleChanges || []) console.log(`  ${change.property}: ${change.before} -> ${change.after}`);
      if (Object.keys(report.remaining).length) console.log('Remaining distances:', JSON.stringify(report.remaining));
      console.log('Overflow constraints:', JSON.stringify(report.constraints));
      console.log(report.limits);
    }
    return report.status === 'incomplete' ? 3 : 0;
  } catch {
    const message = valid ? 'Expected two regular UTF-8 JSON files up to 16 KiB each.' : usage;
    if (json) console.log(JSON.stringify({ schemaVersion: 1, operation: 'layout.compare', status: 'error', message }));
    else console.error('PolishUp: ' + message);
    return 2;
  }
}

if (process.argv[1] && process.argv[1] !== '-' && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = runCli(process.argv.slice(2));
}
