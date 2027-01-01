import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { parseArgs } from 'node:util';
import Color from 'colorjs.io';

// Preparation embeds these values so installed helpers need no package metadata.
const toolVersion = typeof __POLISHUP_TOOL_VERSION__ === 'undefined'
  ? JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version : __POLISHUP_TOOL_VERSION__;
const engineVersion = typeof __POLISHUP_COLOR_VERSION__ === 'undefined'
  ? JSON.parse(fs.readFileSync(path.join(path.dirname(createRequire(import.meta.url).resolve('colorjs.io')), '../package.json'), 'utf8')).version
  : __POLISHUP_COLOR_VERSION__;

export function parseLiteral(value) {
  if (typeof value !== 'string' || !value.trim() || value.length > 256) throw new Error('Supply a color literal of 1 to 256 characters.');
  if (/\b(?:var|env|calc|color-mix)\s*\(|\b(?:currentcolor|none)\b/i.test(value)) {
    return { reason: 'The color needs resolved values from its rendering context.' };
  }
  let color;
  try { color = new Color(value); }
  catch { throw new Error(`Invalid color literal: ${value}`); }
  if (color.alpha !== 1) return { reason: 'Transparency needs a known compositing context.' };
  const srgb = color.to('srgb');
  if (srgb.coords.some(channel => !Number.isFinite(channel))) return { reason: 'The color has unresolved channels.' };
  if (srgb.coords.some(channel => channel < -1e-7 || channel > 1 + 1e-7)) {
    return { reason: 'The color is outside sRGB; rendered wide-gamut checking is not supported.' };
  }
  // Conversion noise at gamut boundaries is not an intentional color adjustment.
  srgb.coords = srgb.coords.map(channel => Math.max(0, Math.min(1, channel)));
  return { color: srgb };
}

export function validateMinimum(minimum) {
  if (typeof minimum !== 'number' || !Number.isFinite(minimum) || minimum < 1 || minimum > 21) {
    throw new Error('The contrast minimum must be a number from 1 to 21.');
  }
}

export function checkPair(foreground, background, minimum = 4.5) {
  validateMinimum(minimum);
  const fg = parseLiteral(foreground);
  const bg = parseLiteral(background);
  const result = { foreground, background, minimum, method: 'WCAG21', ratio: null };
  if (fg.reason || bg.reason) return { ...result, result: 'incomplete', reason: fg.reason || bg.reason };
  const ratio = fg.color.contrastWCAG21(bg.color);
  return { ...result, ratio, result: ratio >= minimum ? 'pass' : 'fail' };
}

export function displayRatio({ ratio, minimum }) {
  const rounded = ratio.toFixed(4);
  return (Number(rounded) >= minimum) === (ratio >= minimum) ? rounded : String(ratio);
}

export function makeReport(operation, details) {
  return { schemaVersion: 1, operation, toolVersion,
    engine: { name: 'colorjs.io', version: engineVersion }, ...details };
}

function reportExitCode(report) {
  if (report.status === 'no-match' || report.checks.some(check => check.result === 'fail')) return 1;
  if (report.status === 'incomplete' || report.checks.some(check => check.result === 'incomplete')) return 3;
  return 0;
}

async function readInput(file) {
  const maxBytes = 1024 * 1024;
  let stream;
  if (file === '-') {
    if (process.stdin.isTTY) throw new Error('Pipe JSON to stdin when using --input -.');
    stream = process.stdin;
  } else {
    const stat = fs.statSync(file);
    if (!stat.isFile() || stat.size > maxBytes) throw new Error('Palette input must be a file of at most 1 MiB.');
    stream = fs.createReadStream(file);
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    if (size > maxBytes) throw new Error('Palette input exceeds 1 MiB.');
    chunks.push(chunk);
  }
  const text = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks));
  try { return JSON.parse(text); }
  catch { throw new Error('Palette input must contain valid JSON.'); }
}

export function terminalText(value) {
  return value.replace(/[\p{Cc}\p{Zl}\p{Zp}]/gu, char => '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0'));
}

function printReport(report, json) {
  if (json) { console.log(JSON.stringify(report)); return; }
  console.log(`${report.operation}: ${report.status}`);
  if (report.contrast) {
    const { background, minimum, excluded } = report.contrast;
    console.log('  Against ' + terminalText(background) + ', minimum ' + minimum + ':1, excluded ' + excluded + ' below target.');
  }
  for (const item of report.matches || []) {
    const ratio = report.contrast ? ', contrast ' + displayRatio({ ratio: item.ratio, minimum: report.contrast.minimum }) + ':1' : '';
    console.log(`  ${terminalText(item.role)}: ${terminalText(item.color)} (deltaEOK ${item.distance.toPrecision(4)}${ratio})`);
  }
  if (report.omitted) console.log(`  ${report.omitted} more candidates omitted.`);
  for (const item of report.unresolved || []) console.log(`  ${terminalText(item.role)}: ${item.reason}`);
  for (const item of report.harmony || []) console.log(`  ${item.name}: ${terminalText(item.color)}`);
  for (const [role, item] of Object.entries(report.roles || {})) {
    const original = item.original !== item.color ? terminalText(item.original) + ' -> ' : '';
    console.log(`  ${role}: ${original}${terminalText(item.color)}${item.locked ? ' (locked)' : ''}`);
  }
  for (const check of report.checks) {
    console.log(`  ${terminalText(check.foregroundRole || check.foreground)} / ${terminalText(check.backgroundRole || check.background)}: ${check.result}, ${check.ratio === null ? check.reason : `${displayRatio(check)}:1, minimum ${check.minimum}:1`}`);
  }
  for (const limitation of report.limitations || []) console.log(`  Limit: ${limitation}`);
  if (report.preview) console.log(`  Preview: ${terminalText(report.preview)}`);
}

export async function runColorCommand(args) {
  const help = 'Usage: color check <foreground> <background> [--minimum <ratio>] [--json]\n       color check --input <file|-> [--json]\n       color match <color> --input <file|-> [--json] (optional input field: contrast with background and minimum)\n       color generate --input <file|-> [--preview <new-html-file>] [--json]';
  if (args.length === 0 || ['--help', '-h'].includes(args[0])) { console.log(help); return 0; }
  const action = args[0];
  const { values, positionals } = parseArgs({ args: args.slice(1), allowPositionals: true, options: {
    minimum: { type: 'string' }, input: { type: 'string' }, preview: { type: 'string' },
    json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' },
  } });
  if (!['check', 'generate', 'match'].includes(action)) throw new Error(`Unknown color operation: ${action}. ${help}`);
  if (values.help) { console.log(help); return 0; }
  let report;
  if (action === 'match') {
    if (positionals.length !== 1 || !values.input || values.minimum !== undefined || values.preview !== undefined) throw new Error(help);
    const { matchRoles } = await import('./palette.mjs');
    report = makeReport('color.match', matchRoles(positionals[0], await readInput(values.input)));
  } else if (action === 'check' && values.input === undefined) {
    if (positionals.length !== 2 || values.preview !== undefined) throw new Error(help);
    const check = checkPair(positionals[0], positionals[1], values.minimum === undefined ? 4.5 : Number(values.minimum));
    report = makeReport('color.check', { status: check.result, scope: 'Provided color values only', checks: [check],
      limitations: ['No rendered composition, criterion applicability, or full accessibility evaluation was performed.',
        ...(values.minimum === undefined ? ['The 4.5 minimum is a normal-text starting point; standard exceptions require context.'] : ['The supplied numeric minimum is a custom target, not a conformance claim.'])] });
  } else {
    if (positionals.length || !values.input || values.minimum !== undefined) throw new Error(help);
    if (action === 'check' && values.preview !== undefined) throw new Error(help);
    const { checkPalette, generatePalette, createPreview } = await import('./palette.mjs');
    const input = await readInput(values.input);
    report = makeReport(`color.${action}`, action === 'check' ? checkPalette(input) : generatePalette(input));
    if (values.preview !== undefined) {
      if (!values.preview || !/\.html?$/i.test(values.preview)) throw new Error('Preview output must be a new .html file.');
      const preview = path.resolve(values.preview);
      fs.writeFileSync(preview, createPreview(report, input.pairs), { encoding: 'utf8', flag: 'wx' });
      report.preview = preview;
    }
  }
  printReport(report, values.json);
  return reportExitCode(report);
}
