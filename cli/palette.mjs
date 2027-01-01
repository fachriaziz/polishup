import Color from 'colorjs.io';
import { checkPair, displayRatio, parseLiteral, validateMinimum } from './color.mjs';

const offsets = { analogous: [0, -30, 30], complementary: [0, 180],
  'split-complementary': [0, 150, 210], triadic: [0, 120, 240] };
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const has = (value, key) => Object.hasOwn(value, key);

function fields(value, allowed, label) {
  if (!object(value) || Object.keys(value).some(key => !allowed.includes(key))) throw new Error(`Invalid ${label} fields. Allowed: ${allowed.join(', ')}.`);
}

function hex(color) {
  return color.clone().to('srgb').toGamut({ space: 'srgb', method: 'css' }).toString({ format: 'hex', collapse: false }).toLowerCase();
}

function harmony(base, scheme) {
  if (base === undefined) {
    if (scheme !== undefined) throw new Error('A harmony scheme needs a base color.');
    return { colors: [], limitations: [] };
  }
  if (typeof scheme !== 'string' || (scheme !== 'monochromatic' && !has(offsets, scheme))) throw new Error('Use monochromatic, analogous, complementary, split-complementary, or triadic.');
  const parsed = parseLiteral(base);
  if (parsed.reason) return { colors: [], incomplete: true, limitations: [parsed.reason] };
  const seed = parsed.color;
  const colors = [{ name: 'base', color: hex(seed) }];
  if (scheme === 'monochromatic') {
    const lab = seed.to('oklab').coords;
    for (const [name, endpoint] of [['lighter', [1, 0, 0]], ['darker', [0, 0, 0]]]) {
      colors.push({ name, color: hex(new Color('oklab', lab.map((value, i) => value * 0.65 + endpoint[i] * 0.35))) });
    }
    return { colors, limitations: ['Monochromatic samples interpolate 35% toward white/black in OKLab; these are exploration samples, not UI-state defaults.'] };
  }
  const [lightness, chroma, hue] = seed.to('oklch').coords;
  if (!Number.isFinite(hue) || chroma < 1e-7) {
    return { colors, incomplete: true, limitations: ['The neutral base has no meaningful hue for this harmony. Supply an intentional chromatic base or use monochromatic.'] };
  }
  for (const offset of offsets[scheme].slice(1)) {
    colors.push({ name: `hue${offset >= 0 ? '+' : ''}${offset}`, color: hex(new Color('oklch', [lightness, chroma, (hue + offset + 360) % 360])) });
  }
  return { colors, limitations: ['Hue offsets are OKLCH exploration conventions, not accessibility results or an exact reproduction of an RGB/RYB color wheel.'] };
}

function pairChecks(roles, pairs) {
  return pairs.map(pair => ({ foregroundRole: pair.foreground, backgroundRole: pair.background,
    ...checkPair(roles[pair.foreground].color, roles[pair.background].color, pair.minimum) }));
}

function adjustRole(name, roles, pairs) {
  const incident = pairs.filter(pair => pair.foreground === name || pair.background === name);
  if (!incident.length) return;
  const current = pairChecks(roles, incident);
  if (current.every(check => check.result === 'pass') || current.some(check => check.result === 'incomplete')) return;
  const seed = parseLiteral(roles[name].original).color;
  const [seedL, chroma, hue] = seed.to('oklch').coords;
  const cache = new Map();
  function sample(lightness) {
    const color = hex(new Color('oklch', [lightness, chroma, Number.isFinite(hue) ? hue : 0]));
    if (cache.has(color)) return cache.get(color);
    const candidates = { ...roles, [name]: { color } };
    const passes = pairChecks(candidates, incident).every(check => check.result === 'pass');
    const value = { color, passes, distance: new Color(color).deltaEOK(seed) };
    cache.set(color, value);
    return value;
  }
  // Explore a defined OKLCH curve, then refine observed pass/fail boundaries.
  // No monotonicity or globally optimal multi-role solution is assumed.
  const samples = Array.from({ length: 65 }, (_, i) => ({ lightness: i / 64, value: sample(i / 64) }));
  samples.push({ lightness: seedL, value: sample(seedL) });
  samples.sort((a, b) => a.lightness - b.lightness);
  for (let i = 1; i < samples.length; i++) {
    let left = samples[i - 1].lightness;
    let right = samples[i].lightness;
    const leftPasses = samples[i - 1].value.passes;
    if (leftPasses === samples[i].value.passes) continue;
    for (let step = 0; step < 20; step++) {
      const middle = (left + right) / 2;
      if (sample(middle).passes === leftPasses) left = middle;
      else right = middle;
    }
  }
  const valid = [...cache.values()].filter(value => value.passes)
    .sort((a, b) => a.distance - b.distance || (a.color < b.color ? -1 : a.color > b.color ? 1 : 0));
  if (valid.length) roles[name].color = valid[0].color;
}

function validateContext(input) {
  if (input.schemaVersion !== undefined && input.schemaVersion !== 1) throw new Error('Palette schemaVersion must be 1.');
  if (input.mode !== undefined && !['light', 'dark'].includes(input.mode)) throw new Error('Mode must be light or dark; provide its actual colors.');
}

function roleEntries(roles) {
  const entries = object(roles) ? Object.entries(roles) : [];
  if (entries.length < 1 || entries.length > 64) throw new Error('Supply 1 to 64 named roles.');
  for (const [name, value] of entries) {
    if (!name.trim() || name.length > 128 || /[\p{Cc}\p{Zl}\p{Zp}]/u.test(name)) {
      throw new Error('Role names must contain 1 to 128 characters without line breaks or control characters.');
    }
    fields(value, ['color', 'locked'], `role ${name}`);
    if (value.locked !== undefined && typeof value.locked !== 'boolean') throw new Error('Role locked must be a boolean.');
  }
  return entries;
}

export function matchRoles(literal, input) {
  fields(input, ['schemaVersion', 'mode', 'roles', 'contrast'], 'token');
  validateContext(input);
  const target = parseLiteral(literal);
  // A distance cutoff first could hide the nearest usable role.
  const filter = input.contrast;
  let surface;
  if (filter !== undefined) {
    fields(filter, ['background', 'minimum'], 'contrast');
    validateMinimum(filter.minimum);
    surface = parseLiteral(filter.background);
  }
  const matches = [], unresolved = [];
  let excluded = 0;
  for (const [role, { color }] of roleEntries(input.roles)) {
    const candidate = parseLiteral(color);
    if (candidate.reason) unresolved.push({ role, reason: candidate.reason });
    else if (target.color && !surface?.reason) {
      const item = { role, color, distance: candidate.color.deltaEOK(target.color) };
      if (filter) {
        item.ratio = candidate.color.contrastWCAG21(surface.color);
        if (item.ratio < filter.minimum) {
          excluded++;
          continue;
        }
      }
      matches.push(item);
    }
  }
  matches.sort((a, b) => a.distance - b.distance || (a.role < b.role ? -1 : 1));
  const limitations = ['Nearest supplied colors only. Verify role, state and contrast before reuse.'];
  if (target.reason) limitations.unshift(target.reason);
  if (surface?.reason) limitations.push('Background: ' + surface.reason);
  if (filter) limitations.push('Contrast covers the supplied background only. Verify other surfaces and states.');
  const incomplete = target.reason || surface?.reason || unresolved.length;
  return { status: incomplete ? 'incomplete' : matches.length ? 'ranked' : 'no-match',
    ...(filter && { contrast: { ...filter, excluded } }),
    mode: input.mode ?? null, method: 'deltaEOK', target: literal, matches: matches.slice(0, 3),
    omitted: Math.max(0, matches.length - 3), unresolved, checks: [], limitations };
}

export function checkPalette(input) {
  return evaluatePalette(input, false);
}

export function generatePalette(input) {
  return evaluatePalette(input, true);
}

function evaluatePalette(input, generate) {
  const allowed = ['schemaVersion', 'mode', 'roles', 'pairs'];
  if (generate) allowed.push('base', 'scheme');
  fields(input, allowed, 'palette');
  validateContext(input);
  if (input.base === undefined && input.roles === undefined) throw new Error(generate ? 'Supply a base color or explicit roles and pairs.' : 'Supply explicit roles and pairs.');
  const selectedScheme = input.base !== undefined && input.scheme === undefined ? 'monochromatic' : input.scheme;
  const selected = harmony(input.base, selectedScheme);
  const limitations = [...selected.limitations];
  const roles = Object.create(null);
  const pairs = input.pairs || [];
  if (input.roles !== undefined) {
    if (!Array.isArray(pairs) || pairs.length < 1 || pairs.length > 128) throw new Error('Supply 1 to 128 explicit role pairs.');
    for (const [name, value] of roleEntries(input.roles)) {
      parseLiteral(value.color);
      roles[name] = { color: value.color, original: value.color, locked: value.locked === true };
    }
    for (const pair of pairs) {
      fields(pair, generate ? ['foreground', 'background', 'minimum', 'sample'] : ['foreground', 'background', 'minimum'], 'pair');
      if (pair.sample !== undefined && (typeof pair.sample !== 'string' || !pair.sample.trim() ||
          pair.sample.length > 256 || /[\p{Cc}\p{Zl}\p{Zp}]/u.test(pair.sample))) {
        throw new Error('Use a single line of 1 to 256 characters for a preview sample.');
      }
      if (typeof pair.foreground !== 'string' || typeof pair.background !== 'string' || !has(roles, pair.foreground) || !has(roles, pair.background)) throw new Error('Each pair must name existing foreground and background roles.');
      if (pair.minimum === undefined) throw new Error('Every palette pair needs an explicit minimum.');
      if (generate) validateMinimum(pair.minimum);
    }
    if (generate) {
      for (const name of Object.keys(roles).sort()) if (!roles[name].locked) adjustRole(name, roles, pairs);
    }
  } else {
    if (input.pairs !== undefined) throw new Error('Pairs require named roles.');
    limitations.push('No role pairs were checked; harmony candidates do not establish readability or accessibility.');
  }
  const checks = pairChecks(roles, pairs);
  const status = checks.some(check => check.result === 'fail') ? 'fail'
    : selected.incomplete || checks.some(check => check.result === 'incomplete') ? 'incomplete'
      : pairs.length ? 'pass' : 'generated';
  if (generate && status === 'fail') limitations.push('Requested targets remain unmet. Locked colors or the bounded curve search may limit results; this is not proof that every possible solution is impossible.');
  limitations.push('Only declared color relationships were evaluated; meaning, identity, user perception and full interface accessibility require contextual review.');
  if (input.mode) limitations.push(`Mode ${input.mode} is a context label; themes are not automatically inverted or generated.`);
  const unused = Object.keys(roles).filter(name => !pairs.some(pair => pair.foreground === name || pair.background === name));
  if (unused.length) limitations.push(`Roles without a requested pair were retained and not checked: ${unused.join(', ')}.`);
  if (!generate) return { status, mode: input.mode ?? null, scope: 'Original role pairs only', checks, limitations };
  return { status, space: 'oklch', scheme: selectedScheme || null, source: input.base || 'Provided role colors',
    mode: input.mode || null, harmony: selected.colors, roles, checks,
    parameters: { roleAdjustment: 'oklch-curve-v1', gamutMapping: 'css', output: 'srgb-hex',
      harmony: selectedScheme === 'monochromatic'
        ? { space: 'oklab', method: 'linear endpoint interpolation', endpointMix: 0.35 }
        : { space: 'oklch', hueOffsets: selectedScheme ? offsets[selectedScheme] : [] },
      curveIntervals: 64, boundaryRefinements: 20, selection: 'minimum OKLab distance among passing sampled candidates',
      roleOrder: 'code-unit lexical', tieBreak: 'hex lexical' }, limitations };
}

const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const previewColor = color => `color(srgb ${color.to('srgb').coords.join(' ')})`;

function pairSample(check, label, sample) {
  const detail = check.ratio === null ? check.reason : `${displayRatio(check)}:1`;
  const caption = `<p>${label}${escape(check.result)}, ${escape(detail)}</p>`;
  if (check.ratio === null) return caption;
  const fg = previewColor(parseLiteral(check.foreground).color);
  const bg = previewColor(parseLiteral(check.background).color);
  return `${caption}<div class="sample" dir="auto" style="color:${fg};background:${bg}">${escape(sample)}</div>`;
}

export function createPreview(report, inputPairs = []) {
  const swatches = [...(report.harmony || []), ...Object.entries(report.roles || {}).map(([name, value]) => ({ name, ...value }))];
  const cards = swatches.map(item => {
    const parsed = parseLiteral(item.color);
    const original = item.original && item.original !== item.color
      ? `<br>Original <code>${escape(item.original)}</code> → Suggested ` : ' ';
    return `<li><span class="swatch"${parsed.color ? ` style="background:${previewColor(parsed.color)}"` : ''}></span><strong>${escape(item.name)}</strong>${original}<code>${escape(item.color)}</code></li>`;
  }).join('\n');
  const pairs = report.checks.map((check, index) => {
    // Pair checks preserve input order. Keep preview copy out of machine reports.
    const sample = inputPairs[index]?.sample ?? 'Sample text and action label';
    const fg = report.roles[check.foregroundRole].original;
    const bg = report.roles[check.backgroundRole].original;
    const changed = fg !== check.foreground || bg !== check.background;
    const original = changed ? pairSample(checkPair(fg, bg, check.minimum), 'Original: ', sample) : '';
    const current = pairSample(check, changed ? 'Suggested: ' : '', sample);
    return `<li><strong>${escape(check.foregroundRole)} / ${escape(check.backgroundRole)}</strong> (minimum ${escape(check.minimum)}:1)<div class="compare">${original ? `<div>${original}</div>` : ''}<div>${current}</div></div></li>`;
  }).join('\n');
  return `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>Palette preview</title>
<style>
body{font:1rem/1.5 system-ui;margin:2rem auto;padding-inline:1rem;max-width:64rem;background:#fff;color:#111;overflow-wrap:anywhere}
ul{list-style:none;padding:0}li{margin-block:1rem}
.swatch{display:inline-block;width:3rem;height:2rem;border:1px solid #666;vertical-align:middle;margin-inline-end:1rem}
.compare{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));gap:1rem}
.sample{padding:1rem;border:1px solid #666;white-space:pre-wrap}
</style>
<h1>Palette preview</h1><p>${report.mode ? `Theme: ${escape(report.mode)}. ` : ''}Candidate values and declared pair checks. This preview does not validate a complete interface.</p>
${pairs ? `<h2>Requested pairs</h2><ul>${pairs}</ul>` : ''}
${cards ? `<h2>Colors</h2><ul>${cards}</ul>` : ''}
<h2>Limits</h2><ul>${report.limitations.map(text => `<li>${escape(text)}</li>`).join('')}</ul></html>\n`;
}
