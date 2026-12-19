// Read-only candidate scan. Standalone copies need only Node.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const help = 'text check <file|-> [--source original.txt | --markdown] [--baseline previous.txt] [--guidance] [--json]\n' +
  'Scan UTF-8 text for em dashes, semicolons and citation residue. Use - for piped input.\n' +
  'Optional source compares simple named placeholders in a pair of messages.\n' +
  'Use --baseline for revision counts in raw or Markdown mode, without --source.\n' +
  'Use --markdown to skip common code, entity and link syntax. Default is raw text.\n' +
  'Add --guidance for a short remedy and a skill-relative guide ID per matched rule.\n' +
  'Review matches before editing. No files are changed.';
const maxBytes = 1024 * 1024;
const maxLocations = 8;

const punctuation = {
  classification: 'house-rule', guide: 'references/writing/rules.md#required',
  remedy: 'Recast editable prose. Preserve exact quotations, data and required syntax.',
};
export const guidance = {
  emDash: punctuation,
  semicolon: punctuation,
  citationResidue: {
    classification: 'review', guide: 'references/writing/content-and-evidence.md#attribute-sources-and-quotations',
    remedy: 'Check whether the marker is intentional. Verify the source before replacing a broken citation.',
  },
  placeholders: {
    classification: 'confirmed', guide: 'references/writing/multilingual-writing.md#preserve-values-and-delivery-requirements',
    remedy: 'Compare variable names, delimiters and counts. Keep the order natural in the target language.',
  },
};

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
  // Skip escaped percent pairs and ordinary percentages followed by prose.
  const printf = /%(?:\d+\$|\([\w.]+\))?[-+#']*(?:\d+|\*)?(?:\.(?:\d+|\*))?(?:hh|ll|[hljztL])?[diuoxXfFeEgGaAcspn@r]/;
  const unescaped = text.replaceAll('%%', ' ');
  if (printf.test(unescaped) || /%L?(?:[1-9]\d?\b|n\b)/.test(unescaped)) {
    throw new Error('Unsupported printf or numbered placeholder. Use the project localization checker.');
  }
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

// Keep offsets in the original string. Only exclude simple, closed constructs.
function markdownSyntax(text) {
  const skip = new Uint8Array(text.length);
  let fence;
  for (const { 0: line, index } of text.matchAll(/^.+/gm)) {
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      if (marker && marker[1].startsWith(fence.run) && !marker[2].trim()) {
        skip.fill(1, fence.start, index + line.length);
        fence = undefined;
      }
      continue;
    }
    if (marker && !(marker[1][0] === '`' && marker[2].includes('`'))) {
      fence = { start: index, run: marker[1] };
      continue;
    }
    if (!/[;\u2014\uE200]|contentReference/.test(line)) continue;
    // Escaped delimiters inside code spans have different rules. Keep ambiguous lines raw.
    if (line.includes('\\`')) continue;
    let code;
    for (const token of line.matchAll(/\\.|`+|\[[^\[\]\\`]*\]\([^\s()\\`]+\)/g)) {
      const part = token[0];
      const start = index + token.index;
      if (code) {
        if (part === code.run) {
          skip.fill(1, code.start, start + part.length);
          code = undefined;
        }
      } else if (part[0] === '`') {
        code = { start, run: part };
      } else if (part[0] === '[') {
        skip.fill(1, start + part.indexOf(']('), start + part.length);
      }
    }
  }
  return skip;
}

// Match visible punctuation at the opening ampersand without shifting later columns.
function markdownEntities(text) {
  return text.replace(/\\.|&(amp|lt|gt|quot|apos|nbsp|copy|reg|mdash|semi|#\d{1,7}|#[xX][\da-fA-F]{1,6});/gu, (raw, name) => {
    if (!name) return raw;
    const point = name.startsWith('#') ? Number(name.slice(1).replace(/^x/i, '0x')) : undefined;
    const signal = name === 'mdash' || point === 0x2014 ? '\u2014' : name === 'semi' || point === 59 ? ';' : '';
    return signal.padEnd(raw.length);
  });
}

function inspect(text, source, markdown, onMatch) {
  const skip = markdown && markdownSyntax(text);
  if (markdown && text.includes('&')) text = markdownEntities(text);
  const findings = {};
  let line = 1, column = 1, last = 0;
  for (const m of text.matchAll(/\n|\u2014|;|\uE200(?:cite|image|navlist)\uE202|\bcontentReference\[oaicite:/gu)) {
    if (m[0] === '\n') {
      line++;
      column = 1;
    } else {
      if (skip && skip[m.index]) continue;
      const rule = m[0] === ';' ? 'semicolon' : m[0] === '\u2014' ? 'emDash' : 'citationResidue';
      const bucket = findings[rule] ??= { count: 0, locations: [] };
      bucket.count++;
      for (const _ of text.slice(last, m.index)) column++;
      onMatch?.(rule, line, column);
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

// Match unchanged lines as a multiset, independent of line shifts and the display cap.
// An edited line can preserve the same signal, so unmatched pairs stay uncertain.
function compareText(previous, current, markdown) {
  const lines = new Map();
  const delta = {};
  const prior = previous.split('\n');
  inspect(previous, undefined, markdown, (rule, line) => {
    const key = prior[line - 1];
    if (!lines.has(key)) {
      if (lines.size >= 8192) throw new Error('Too many distinct baseline lines with signals. Compare a smaller section.');
      lines.set(key, {});
    }
    const counts = lines.get(key);
    counts[rule] = (counts[rule] ?? 0) + 1;
    const item = delta[rule] ??= { existing: 0, removed: 0 };
    item.removed++;
  });
  const next = current.split('\n');
  const findings = inspect(current, undefined, markdown, (rule, line, column) => {
    const counts = lines.get(next[line - 1]);
    const item = delta[rule] ??= { existing: 0, removed: 0 };
    if (counts?.[rule]) {
      counts[rule]--;
      item.existing++;
      item.removed--;
    } else {
      const locations = item.unmatchedLocations ??= [];
      if (locations.length < maxLocations) locations.push({ line, column });
    }
  });
  for (const [rule, item] of Object.entries(delta)) {
    const unmatched = (findings[rule]?.count ?? 0) - item.existing;
    item.uncertain = Math.min(item.removed, unmatched);
    item.introduced = unmatched - item.uncertain;
    item.removed -= item.uncertain;
  }
  return { findings, delta };
}

export async function runCli(args) {
  const base = { schemaVersion: 1, operation: 'text.check' };
  try {
    const { values, positionals } = parseArgs({ args, allowPositionals: true, options: {
      json: { type: 'boolean' }, source: { type: 'string' }, markdown: { type: 'boolean' },
      guidance: { type: 'boolean' }, baseline: { type: 'string' }, help: { type: 'boolean', short: 'h' },
    } });
    if (values.help) { console.log(help); return 0; }
    const [command, input] = positionals;
    if (command !== 'check' || positionals.length !== 2 || !input || values.source === '-' || values.source === '') {
      throw new Error(help);
    }
    if (values.markdown && values.source !== undefined) throw new Error('Use --source for plain message pairs only.');
    if (values.baseline !== undefined && (!values.baseline || values.source !== undefined ||
        (values.baseline === '-' && input === '-'))) throw new Error('Use one baseline and one target without --source. Pipe only one input.');
    if (values.markdown) base.scope = 'markdown';
    const source = values.source === undefined ? undefined : await readInput(values.source);
    const previous = values.baseline === undefined ? undefined : await readInput(values.baseline);
    const text = await readInput(input);
    const { findings, delta } = previous === undefined
      ? { findings: inspect(text, source, values.markdown) } : compareText(previous, text, values.markdown);
    if (delta) base.delta = delta;
    const review = Object.keys(findings).length > 0;
    if (values.guidance) base.guidance = Object.fromEntries(Object.keys(findings).map(rule => [rule, guidance[rule]]));
    if (values.json) {
      console.log(JSON.stringify({ ...base, status: review ? 'review' : 'clear',
        comparedPlaceholders: source !== undefined, findings }));
    } else if (!review) console.log(values.markdown ? 'No matching signals in scanned Markdown prose.' : 'No matching text signals.');
    else {
      console.log(values.markdown ? 'Review Markdown matches in context.' : 'Review raw matches. Preserve protected text and syntax.');
      for (const [rule, item] of Object.entries(findings)) {
        if (rule === 'placeholders') console.log('placeholders: %d missing, %d added', item.missing, item.added);
        else console.log('%s: %d at %s%s', rule, item.count,
          item.locations.map(p => p.line + ':' + p.column).join(', '), item.count > maxLocations ? ', ...' : '');
        if (values.guidance) {
          const { classification, remedy, guide } = guidance[rule];
          console.log(`  [${classification}] ${remedy}\n  ${guide}`);
        }
      }
    }
    if (delta && !values.json) {
      for (const [rule, item] of Object.entries(delta)) {
        console.log(`${rule}: ${item.introduced} introduced, ${item.existing} existing, ${item.removed} removed, ${item.uncertain} uncertain`);
        if (item.unmatchedLocations) {
          const more = item.introduced + item.uncertain > maxLocations ? ', ...' : '';
          console.log('  Unmatched: ' + item.unmatchedLocations.map(p => p.line + ':' + p.column).join(', ') + more);
        }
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
