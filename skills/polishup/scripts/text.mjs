// Read-only candidate scan. Standalone copies need only Node.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const help = 'text check <file|-> [--source original.txt | --markdown] [--baseline previous.txt] [--check-literals] [--max-graphemes N] [--guidance] [--json]\n' +
  'Add --check-literals to a plain --baseline comparison to flag changed numeric strings and single-line double quotes.\n' +
  'Use --max-graphemes for one plain message, including spaces and line breaks. This does not measure rendered width.\n' +
  'Scan UTF-8 text for em dashes, semicolons and citation residue. Use - for piped input.\n' +
  'Optional source compares simple named placeholders in a pair of messages.\n' +
  'Use --baseline for revision counts in raw or Markdown mode, without --source.\n' +
  'Use --markdown to skip common code, entity and link syntax. Default is raw text.\n' +
  'Add --guidance for remedies, guide IDs and first locations of mismatched variables.\n' +
  'Review matches before editing. No files are changed.';
const maxBytes = 1024 * 1024;
const maxLocations = 8;

const punctuation = {
  classification: 'house-rule', guide: 'references/writing/rules.md#required',
  remedy: 'Check the requested style before recasting. Preserve exact quotations, data and required syntax.',
};
export const guidance = {
  numbers: {
    classification: 'review', guide: 'references/writing/editing-patterns.md#verify-the-rewrite',
    remedy: 'Compare figures, units and scope with the original. A formatting change can leave the value unchanged.',
  },
  quotations: {
    classification: 'review', guide: 'references/writing/editing-patterns.md#verify-the-rewrite',
    remedy: 'Check wording, delimiters and attribution against the original. Verify nested and multiline quotations manually.',
  },
  graphemes: {
    classification: 'confirmed', guide: 'references/writing/product-copy.md#copy-length-and-interface-constraints',
    remedy: 'Check the requested limit and unit. Preserve the action and consequences. Verify rendered fit separately.',
  },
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
  const remainder = text.replace(/\{\{[A-Za-z_][\w.]*\}\}|\$?\{[A-Za-z_][\w.]*\}/g, (token, offset) => {
    if (!counts.has(token)) counts.set(token, { count: 0, offset });
    counts.get(token).count++;
    return '';
  });
  if (/[{}]/.test(remainder) || /\\\$?\{/.test(text)) {
    throw new Error('Unsupported brace syntax. Use the project localization checker.');
  }
  return counts;
}

// Compare raw forms without parsing values or inferring which speaker or unit goes with them.
function literals(text, rule) {
  const counts = new Map();
  // The hyphen in an Indonesian ordinal (ke-7) does not indicate a negative number.
  const pattern = rule === 'numbers' ? /(?:[+\u2212]|(?<!\bke)-)?\p{Nd}+(?:[.,:/]\p{Nd}+)*[%‰]?/giu
    : /"[^"\n]*"|“[^“”\n]*”|["“”]/gu;
  for (const { 0: token, index: offset } of text.matchAll(pattern)) {
    if (rule === 'quotations' && (token.length === 1 || text[offset - 1] === '\\' || token.at(-2) === '\\')) {
      throw new Error('Use --check-literals only with paired, unescaped, single-line double quotes.');
    }
    if (!counts.has(token)) {
      if (counts.size >= 8192) throw new Error('Too many distinct literals. Compare a smaller passage.');
      counts.set(token, { count: 0, offset });
    }
    counts.get(token).count++;
  }
  return counts;
}

// Use the first occurrence as a navigation aid. Reordering makes the exact
// missing instance unknowable. Never include token names or message excerpts.
function difference(text, tokens, other, key, locations) {
  let total = 0, line = 1, column = 1, last = 0;
  for (const [token, { count, offset }] of tokens) {
    const excess = count - (other.get(token)?.count ?? 0);
    if (excess <= 0) continue;
    total += excess;
    if (!locations || locations.length >= maxLocations) continue;
    for (const char of text.slice(last, offset)) {
      if (char === '\n') { line++; column = 1; }
      else column++;
    }
    last = offset;
    locations.push({ line, column, [key]: excess });
  }
  return total;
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
  return text.replace(/\\.|&(amp|AMP|lt|LT|gt|GT|quot|QUOT|apos|nbsp|copy|COPY|reg|REG|trade|TRADE|euro|pound|yen|cent|ndash|hellip|lsquo|rsquo|ldquo|rdquo|laquo|raquo|bull|middot|thinsp|ensp|emsp|mdash|semi|#\d{1,7}|#[xX][\da-fA-F]{1,6});/gu, (raw, name) => {
    if (!name) return raw;
    const point = name.startsWith('#') ? Number(name.slice(1).replace(/^x/i, '0x')) : undefined;
    const signal = name === 'mdash' || point === 0x2014 ? '\u2014' : name === 'semi' || point === 59 ? ';' : '';
    return signal.padEnd(raw.length);
  });
}

function inspect(text, markdown, onMatch) {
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
  return findings;
}

// Match unchanged lines as a multiset, independent of line shifts and the display cap.
// An edited line can preserve the same signal, so unmatched pairs stay uncertain.
function compareText(previous, current, markdown) {
  const lines = new Map();
  const delta = {};
  const prior = previous.split('\n');
  inspect(previous, markdown, (rule, line) => {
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
  const findings = inspect(current, markdown, (rule, line, column) => {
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
      'max-graphemes': { type: 'string' }, 'check-literals': { type: 'boolean' },
      guidance: { type: 'boolean' }, baseline: { type: 'string' }, help: { type: 'boolean', short: 'h' },
    } });
    if (values.help) { console.log(help); return 0; }
    const [command, input] = positionals;
    if (command !== 'check' || positionals.length !== 2 || !input || values.source === '-' || values.source === '') {
      throw new Error(help);
    }
    if (values.markdown && values.source !== undefined) throw new Error('Use --source for plain message pairs only.');
    if (values['check-literals'] && (values.markdown || !values.baseline)) {
      throw new Error('Use --check-literals with a plain --baseline comparison only.');
    }
    const budget = values['max-graphemes'];
    if (budget !== undefined && (values.markdown || values.baseline !== undefined ||
        !/^[1-9]\d*$/.test(budget) || !Number.isSafeInteger(Number(budget)))) {
      throw new Error('Use --max-graphemes with a positive integer for one plain target message without --baseline.');
    }
    if (values.baseline !== undefined && (!values.baseline || values.source !== undefined ||
        (values.baseline === '-' && input === '-'))) throw new Error('Use one baseline and one target without --source. Pipe only one input.');
    if (values.markdown) base.scope = 'markdown';
    const source = values.source === undefined ? undefined : await readInput(values.source);
    const previous = values.baseline === undefined ? undefined : await readInput(values.baseline);
    const text = await readInput(input);
    const { findings, delta } = previous === undefined
      ? { findings: inspect(text, values.markdown) } : compareText(previous, text, values.markdown);
    const comparisons = values['check-literals'] ? ['numbers', 'quotations'] : source !== undefined ? ['placeholders'] : [];
    const original = source ?? previous;
    for (const rule of comparisons) {
      const collect = rule === 'placeholders' ? placeholders : literals;
      const expected = collect(original, rule), actual = collect(text, rule);
      if (!expected.size && !actual.size && rule === 'placeholders') throw new Error('No supported named placeholders in either message.');
      const locations = values.guidance ? { source: [], target: [] } : undefined;
      const missing = difference(original, expected, actual, 'missing', locations?.source);
      const added = difference(text, actual, expected, 'added', locations?.target);
      if (missing || added) {
        findings[rule] = { missing, added };
        if (locations) base[rule === 'placeholders' ? 'placeholderLocations' : rule + 'Locations'] = locations;
      }
    }
    if (budget !== undefined) {
      let count = 0;
      for (const _ of new Intl.Segmenter('und', { granularity: 'grapheme' }).segment(text)) count++;
      base.graphemes = { count, limit: Number(budget) };
      if (count > base.graphemes.limit) findings.graphemes = base.graphemes;
      if (!values.json) console.log('Graphemes: %d of %d', count, base.graphemes.limit);
    }
    if (delta) base.delta = delta;
    const review = Object.keys(findings).length > 0;
    if (values.guidance) base.guidance = Object.fromEntries(Object.keys(findings).map(rule => [rule, guidance[rule]]));
    if (values.json) {
      const checks = ['emDash', 'semicolon', 'citationResidue', ...comparisons];
      if (budget !== undefined) checks.push('graphemes');
      console.log(JSON.stringify({ ...base, status: review ? 'review' : 'clear',
        checks, comparedPlaceholders: source !== undefined, findings }));
    } else if (!review) console.log(values.markdown ? 'No matching signals in scanned Markdown prose.' : 'No matching text signals.');
    else {
      console.log(values.markdown ? 'Review Markdown matches in context.' : 'Review raw matches. Preserve protected text and syntax.');
      for (const [rule, item] of Object.entries(findings)) {
        if (rule === 'graphemes') {
          console.log('Over the requested limit by %d graphemes.', item.count - item.limit);
        } else if (comparisons.includes(rule)) {
          console.log('%s: %d missing, %d added', rule, item.missing, item.added);
          const key = rule === 'placeholders' ? 'placeholderLocations' : rule + 'Locations';
          for (const [side, points] of Object.entries(base[key] ?? {})) {
            if (points.length) console.log('  First occurrences in %s: %s', side,
              points.map(p => p.line + ':' + p.column + ' (x' + (p.missing ?? p.added) + ')').join(', '));
          }
        } else console.log('%s: %d at %s%s', rule, item.count,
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
