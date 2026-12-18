// Read-only candidate scan. Standalone copies need only Node.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const help = 'text check <file|-> [--source original.txt] [--json]\n' +
  'Scan UTF-8 text for em dashes, semicolons and citation residue. Use - for piped input.\n' +
  'Optional source compares simple named placeholders in a pair of messages.\n' +
  'Raw matches include code and quotations. Review before editing. No files are changed.';
const maxBytes = 1024 * 1024;
const maxLocations = 8;

async function readInput(name) {
  let stream;
  if (name === '-') {
    if (process.stdin.isTTY) throw new Error('Pipe UTF-8 text to stdin.');
    stream = process.stdin;
  } else {
    const stat = fs.lstatSync(name);
    if (!stat.isFile()) throw new Error('Expected a regular file, not a directory or link.');
    if (stat.size > maxBytes) throw new Error('Input exceeds 1 MiB.');
    stream = fs.createReadStream(name);
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    if (size > maxBytes) throw new Error('Input exceeds 1 MiB.');
    chunks.push(chunk);
  }
  const bytes = Buffer.concat(chunks);
  if (bytes.includes(0)) throw new Error('Unexpected NUL byte.');
  const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  if (!text.trim()) throw new Error('Expected nonempty UTF-8 text.');
  return text.replace(/\r\n?/g, '\n');
}

// Compare literal multisets, allowing translators to reorder variables.
function placeholders(text) {
  const counts = new Map();
  const remainder = text.replace(/\{\{[A-Za-z_][\w.]*\}\}|\$?\{[A-Za-z_][\w.]*\}/g, token => {
    counts.set(token, (counts.get(token) ?? 0) + 1);
    return '';
  });
  if (/[{}]/.test(remainder) || /\\\$?\{/.test(text)) {
    throw new Error('Unsupported brace syntax. Use the project localization checker.');
  }
  return counts;
}

function inspect(text, source) {
  const findings = {};
  let line = 1, column = 1, last = 0;
  for (const m of text.matchAll(/\n|\u2014|;|\uE200(?:cite|image|navlist)\uE202|\bcontentReference\[oaicite:/gu)) {
    if (m[0] === '\n') {
      line++;
      column = 1;
    } else {
      const rule = m[0] === ';' ? 'semicolon' : m[0] === '\u2014' ? 'emDash' : 'citationResidue';
      const bucket = findings[rule] ??= { count: 0, locations: [] };
      bucket.count++;
      for (const _ of text.slice(last, m.index)) column++;
      if (bucket.locations.length < maxLocations) bucket.locations.push({ line, column });
      column += m[0].length;
    }
    last = m.index + m[0].length;
  }
  if (source !== undefined) {
    const expected = placeholders(source);
    const actual = placeholders(text);
    if (!expected.size && !actual.size) throw new Error('No supported named placeholders in either message.');
    let missing = 0, added = 0;
    for (const [token, count] of expected) missing += Math.max(0, count - (actual.get(token) ?? 0));
    for (const [token, count] of actual) added += Math.max(0, count - (expected.get(token) ?? 0));
    if (missing || added) findings.placeholders = { missing, added };
  }
  return findings;
}

export async function runCli(args) {
  const base = { schemaVersion: 1, operation: 'text.check' };
  try {
    const { values, positionals } = parseArgs({ args, allowPositionals: true, options: {
      json: { type: 'boolean' }, source: { type: 'string' }, help: { type: 'boolean', short: 'h' },
    } });
    if (values.help) { console.log(help); return 0; }
    const [command, input] = positionals;
    if (command !== 'check' || positionals.length !== 2 || !input || values.source === '-' || values.source === '') {
      throw new Error(help);
    }
    const source = values.source === undefined ? undefined : await readInput(values.source);
    const findings = inspect(await readInput(input), source);
    const review = Object.keys(findings).length > 0;
    if (values.json) {
      console.log(JSON.stringify({ ...base, status: review ? 'review' : 'clear',
        comparedPlaceholders: source !== undefined, findings }));
    } else if (!review) console.log('No matching text signals.');
    else {
      console.log('Review raw matches. Preserve protected text and syntax.');
      for (const [rule, item] of Object.entries(findings)) {
        if (rule === 'placeholders') console.log('placeholders: %d missing, %d added', item.missing, item.added);
        else console.log('%s: %d at %s%s', rule, item.count,
          item.locations.map(p => p.line + ':' + p.column).join(', '), item.count > maxLocations ? ', ...' : '');
      }
    }
    return review ? 1 : 0;
  } catch (error) {
    const message = error.code ? 'Cannot read input or parse options (' + error.code + '). See text --help.' : error.message;
    if (args.includes('--json')) console.log(JSON.stringify({ ...base, status: 'error', message }));
    else console.error('PolishUp: ' + message);
    return 2;
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = await runCli(process.argv.slice(2));
}
