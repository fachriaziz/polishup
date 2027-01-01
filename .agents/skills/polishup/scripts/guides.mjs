// Search bundled Markdown only. Guide IDs are never passed to the filesystem.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const usage = 'search "<query>" [--json]\nguide <id> [more-ids...] [--json]';
const root = new URL('../references/', import.meta.url);

function* files(dir = root, prefix = 'references/') {
  if (!fs.lstatSync(dir).isDirectory()) throw new Error('Expected a local references directory.');
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const name = entry.name;
    if (!/^[a-z0-9-]+(?:\.md)?$/.test(name)) continue;
    if (entry.isDirectory()) yield* files(new URL(name + '/', dir), prefix + name + '/');
    else if (entry.isFile() && name.endsWith('.md')) yield [prefix + name, new URL(name, dir)];
  }
}

// The authored references use ATX headings. Include child sections on retrieval,
// but rank only the text immediately under each heading to avoid duplicate hits.
export function sections(file) {
  const result = new Map();
  for (const [path, url] of files()) {
    if (file && file !== path) continue;
    const lines = fs.readFileSync(url, 'utf8').split(/\r?\n/);
    const headings = [];
    let fenced = false;
    for (const [i, line] of lines.entries()) {
      if (line.startsWith('```')) fenced = !fenced;
      const match = !fenced && /^(#{1,6}) +(.+)$/.exec(line);
      if (match) headings.push({ i, depth: match[1].length, title: match[2].trim() });
    }
    for (const [n, { i, depth, title }] of headings.entries()) {
      const slug = title.toLowerCase().replace(/[^\p{L}\p{N} -]/gu, '').replaceAll(' ', '-');
      const id = path + '#' + slug;
      if (!slug || result.has(id)) throw new Error('Ambiguous guide heading in ' + path);
      // A document title addresses the introduction, never the entire guide tree.
      const end = depth === 1 ? headings[n + 1]?.i : headings.find(h => h.i > i && h.depth <= depth)?.i;
      const body = lines.slice(i + 1, headings[n + 1]?.i).join('\n');
      result.set(id, { id, title, line: i + 1, lastLine: end ?? lines.length, body,
        read: () => lines.slice(i, end).join('\n').trimEnd() });
    }
  }
  if (!file && !result.size) throw new Error('No bundled references found.');
  return result;
}

const words = text => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

function searchTerms(input) {
  const file = new URL('./search-terms.json', import.meta.url);
  const { aliases, stopWords } = JSON.parse(fs.readFileSync(file, 'utf8'));
  const maxWords = Math.max(1, ...Object.keys(aliases).map(key => key.split(' ').length));
  const terms = new Set();
  // Match the longest phrase first so a shorter alias cannot change its meaning.
  for (let i = 0; i < input.length;) {
    let end = Math.min(i + maxWords, input.length);
    let key = input.slice(i, end).join(' ');
    while (end > i + 1 && !Object.hasOwn(aliases, key)) {
      end--;
      key = input.slice(i, end).join(' ');
    }
    const value = Object.hasOwn(aliases, key) ? aliases[key] : key;
    if (i === 0 && end === input.length && value === 'layout') return ['layout', 'and', 'spacing'];
    for (const word of value.split(' ')) {
      if (!stopWords.includes(word)) terms.add(word);
    }
    i = end;
  }
  return [...terms];
}

function search(query) {
  const input = words(query);
  const literal = input.join(' ');
  const terms = searchTerms(input);
  if (!terms.length) return { results: [], omitted: 0 };
  const phrase = terms.join(' ');
  const liveIntent = /\b(live(?! region\b)|pickup|reconnect|listener|disconnect|queued|multi select|audit current view|verify changes)\b/.test(phrase);
  const matches = [];
  const frequency = new Map();
  for (const { id, title, line, body } of sections().values()) {
    if (title === 'Contents' || id.includes('/index.md#')) continue;
    if (!liveIntent && /^references\/live(?:-editor|-replies)?\.md#/.test(id)) {
      // Also accept a complete multiword control label from the Live guides.
      if (!literal.includes(' ') || ![...body.matchAll(/\*\*([^*\n]+)\*\*/g)]
        .some(([, label]) => words(label).join(' ') === literal)) continue;
    }
    const heading = new Set(words(title));
    // URLs and literal code samples can mention unrelated product scenarios.
    const tokens = words(body.replace(/\]\([^)]+\)|```[^]*?```|`[^`\n]*`/g, ' '));
    const content = new Set(tokens);
    const hits = terms.filter(word => heading.has(word) || content.has(word));
    for (const word of hits) frequency.set(word, (frequency.get(word) ?? 0) + 1);
    if (hits.length < Math.ceil(terms.length / 2)) continue;
    // For a single keyword prefer a guide introduction over an incidental mention.
    // For phrases prefer a heading or an early explanation.
    const phraseAt = terms.length > 1 ? (' ' + tokens.join(' ') + ' ').indexOf(' ' + phrase + ' ') : -1;
    const exact = phraseAt >= 0 || (terms.length > 1 && (' ' + words(title).join(' ') + ' ').includes(' ' + phrase + ' '));
    const position = terms.length === 1 ? Number(line !== 1) : phraseAt;
    matches.push({ heading, exact, position, hit: { id, title, line, terms: hits } });
  }
  // Prefer broad coverage, then specific terms over common words like "button".
  for (const match of matches) {
    match.score = match.hit.terms.reduce((score, word) =>
      score + 1 + 1 / Math.sqrt(frequency.get(word)) + (match.heading.has(word) ? 0.5 : 0), match.exact ? 1 : 0);
  }
  matches.sort((a, b) => b.score - a.score || a.position - b.position || a.hit.id.localeCompare(b.hit.id, 'en'));
  // Prefer complete matches over partial hits from unrelated domains.
  const complete = matches.filter(item => item.hit.terms.length === terms.length);
  const relevant = complete.length ? complete : matches;
  const results = relevant.slice(0, 3).map(item => item.hit);
  return { results, omitted: relevant.length - results.length };
}

// Resolve every ID before printing anything. Keep the first occurrence of each
// requested section unless another request already covers its entire range.
function readGuides(ids) {
  const files = new Map();
  const selected = [...new Set(ids)].map(id => {
    const file = id.split('#')[0];
    if (!files.has(file)) files.set(file, sections(file));
    const section = files.get(file).get(id);
    if (!section) throw new Error('Unknown guide ID. Use an ID from search or text --guidance.');
    return { file, section };
  });
  return selected.filter(({ file, section }) => !selected.some(other =>
    file === other.file && other.section.line < section.line && other.section.lastLine >= section.lastLine
  )).map(({ section }) => ({ id: section.id, line: section.line, content: section.read() }));
}

export function runCli(args) {
  const base = { schemaVersion: 1, operation: args[0] };
  try {
    const { values, positionals } = parseArgs({ args, allowPositionals: true, options: {
      json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' },
    } });
    if (values.help) { console.log(usage); return 0; }
    const [command, ...inputs] = positionals;
    if (!inputs.length || inputs.length > 16 || inputs.some(value => !value.trim() || value.length > 256)) throw new Error(usage);
    if (command === 'search') {
      if (inputs.length !== 1) throw new Error(usage);
      const { results, omitted } = search(inputs[0]);
      if (values.json) console.log(JSON.stringify({ ...base, status: results.length ? 'ok' : 'no-match', results, omitted }));
      else {
        console.log(results.map(hit => hit.title + '\n  ' + hit.id).join('\n') || 'No matching guide section.');
        if (omitted) console.log(`${omitted} more matches. Narrow the query to refine results.`);
      }
    } else if (command === 'guide') {
      const guides = readGuides(inputs);
      const multiple = inputs.length > 1;
      if (values.json) console.log(JSON.stringify({ ...base, status: 'ok', ...(multiple ? { guides } : guides[0]) }));
      else console.log(multiple ? guides.map(g => g.id + '\n' + g.content).join('\n\n') : guides[0].content);
    } else throw new Error(usage);
    return 0;
  } catch (error) {
    const message = error.code ? 'Cannot read bundled guides or parse options (' + error.code + ').' : error.message;
    if (args.includes('--json')) console.log(JSON.stringify({ ...base, status: 'error', message }));
    else console.error('PolishUp: ' + message);
    return 2;
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = runCli(process.argv.slice(2));
}
