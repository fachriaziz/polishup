// Search bundled Markdown only. Guide IDs are never passed to the filesystem.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const usage = 'search "<query>" [--json]\nguide <id> [--json]';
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
      result.set(id, { id, title, line: i + 1, body, read: () => lines.slice(i, end).join('\n').trimEnd() });
    }
  }
  if (!file && !result.size) throw new Error('No bundled references found.');
  return result;
}

const aliases = new Map(Object.entries({
  kepotong: 'clipped', terpotong: 'clipped', clipping: 'clipped', layar: 'screen', kecil: 'narrow',
  pembayaran: 'payment', bayar: 'payment', gagal: 'failed', ulang: 'retry', tombol: 'button',
  terjemahan: 'translation', warna: 'color', kontras: 'contrast', jarak: 'spacing', teks: 'text',
  simplify: 'complexity', overengineered: 'complexity', sederhanakan: 'complexity',
  kode: 'code', rumit: 'complexity', kompleksitas: 'complexity', overengineering: 'complexity',
  komponen: 'component', tema: 'theme', desain: 'design', perubahan: 'changes',
}));
const words = text => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

function search(query) {
  const terms = [...new Set(words(query.replace(/\bai[ -]+slop\b/gi, 'anti slop')).map(word => aliases.get(word) ?? word)
    .filter(word => !/^(a|an|the|of|in|on|to|for|after|with|di|yang|dan|untuk|setelah|terlalu|cek|hapus)$/.test(word)))];
  if (!terms.length) return { results: [], omitted: 0 };
  const phrase = terms.join(' ');
  const matches = [];
  const frequency = new Map();
  for (const { id, title, line, body } of sections().values()) {
    if (title === 'Contents' || id.includes('/index.md#')) continue;
    const heading = new Set(words(title));
    // URLs and literal code samples can mention unrelated product scenarios.
    const tokens = words(body.replace(/\]\([^)]+\)|```[^]*?```|`[^`\n]*`/g, ' '));
    const content = new Set(tokens);
    const hits = terms.filter(word => heading.has(word) || content.has(word));
    for (const word of hits) frequency.set(word, (frequency.get(word) ?? 0) + 1);
    if (hits.length < Math.ceil(terms.length / 2)) continue;
    const exact = terms.length > 1 && [words(title), tokens].some(list =>
      (' ' + list.join(' ') + ' ').includes(' ' + phrase + ' '));
    matches.push({ heading, exact, hit: { id, title, line, terms: hits } });
  }
  // Prefer broad coverage, then specific terms over common words like "button".
  for (const match of matches) {
    match.score = match.hit.terms.reduce((score, word) =>
      score + 1 + 1 / Math.sqrt(frequency.get(word)) + (match.heading.has(word) ? 0.5 : 0), match.exact ? 1 : 0);
  }
  matches.sort((a, b) => b.score - a.score || a.hit.id.localeCompare(b.hit.id, 'en'));
  // With a precise two-word hit, avoid filling the remaining slots with generic half matches.
  const relevant = terms.length === 2 && matches.some(item => item.hit.terms.length === 2)
    ? matches.filter(item => item.hit.terms.length === 2) : matches;
  const results = relevant.slice(0, 3).map(item => item.hit);
  return { results, omitted: relevant.length - results.length };
}

export function runCli(args) {
  const base = { schemaVersion: 1, operation: args[0] };
  try {
    const { values, positionals } = parseArgs({ args, allowPositionals: true, options: {
      json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' },
    } });
    if (values.help) { console.log(usage); return 0; }
    const [command, value] = positionals;
    if (positionals.length !== 2 || !value.trim() || value.length > 256) throw new Error(usage);
    if (command === 'search') {
      const { results, omitted } = search(value);
      if (values.json) console.log(JSON.stringify({ ...base, status: results.length ? 'ok' : 'no-match', results, omitted }));
      else {
        console.log(results.map(hit => hit.title + '\n  ' + hit.id).join('\n') || 'No matching guide section.');
        if (omitted) console.log(`${omitted} more matches. Narrow the query to refine results.`);
      }
    } else if (command === 'guide') {
      const section = sections(value.split('#')[0]).get(value);
      if (!section) throw new Error('Unknown guide ID. Use an ID from search or text --guidance.');
      const content = section.read();
      console.log(values.json ? JSON.stringify({ ...base, status: 'ok', id: section.id, line: section.line, content }) : content);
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
