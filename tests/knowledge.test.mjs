import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { loadPayload } from '../cli/installations.mjs';

// Only the local inline links and simple ATX headings used by the skill.
const stripCode = text => text.replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm, '').replace(/`[^`\n]*`/g, '');

function inspectLinks(files) {
  const issues = [];
  const warnings = [];
  const seen = new Set();
  function visit(file) {
    if (seen.has(file) || !file.endsWith('.md')) return;
    seen.add(file);
    const text = stripCode(files[file].toString());
    for (const [, href] of text.matchAll(/\[[^\]\n]+\]\(([^)\s]+)\)/g)) {
      if (/^[a-z][\w+.-]*:/i.test(href)) continue;
      const [relative, anchor] = decodeURIComponent(href).split('#');
      const target = relative ? path.posix.join(path.posix.dirname(file), relative) : file;
      if (!Object.hasOwn(files, target)) {
        issues.push(`${file}: missing ${href}`);
        continue;
      }
      if (anchor) {
        const headings = [...stripCode(files[target].toString()).matchAll(/^#{1,6} +(.+)$/gm)]
          .map(match => match[1].trim().toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replaceAll(' ', '-'));
        const matches = headings.filter(id => id === anchor);
        if (!matches.length) issues.push(`${file}: missing ${href}`);
        if (matches.length > 1) warnings.push(`Ambiguous heading: ${href}`);
      }
      visit(target);
    }
  }
  visit('SKILL.md');
  for (const file of Object.keys(files)) {
    if (file.endsWith('.md') && !seen.has(file)) warnings.push(`Unreachable: ${file}`);
  }
  return { issues, warnings };
}

test('knowledge links are case-sensitive, ignore examples and detect unreachable topics', () => {
  const files = {
    'SKILL.md': '[a](Topic.md) [b](topic.md#lost) [c](gone.md) `[d](ignored)`\n```md\n[x](fake)\n```',
    'topic.md': '# Found\n[back](SKILL.md)',
    'extra.md': '# Extra',
  };
  assert.deepEqual(inspectLinks(files), {
    issues: ['SKILL.md: missing Topic.md', 'SKILL.md: missing topic.md#lost', 'SKILL.md: missing gone.md'],
    warnings: ['Unreachable: extra.md'],
  });
});

test('entry and writing rules require both punctuation bans and guidance models them', () => {
  const { files } = loadPayload(path.resolve(import.meta.dirname, '..'));
  for (const file of ['SKILL.md', 'references/writing/rules.md']) {
    const rule = files[file].toString().split('\n').find(line => /never use em dashes/i.test(line));
    assert.match(rule ?? '', /U\+2014.*semicolons.*U\+003B/i, file);
  }
  for (const [file, bytes] of Object.entries(files)) {
    if (!file.endsWith('.md')) continue;
    const prose = stripCode(bytes.toString()).replace(/\]\([^\s)]+\)/g, ']');
    assert.doesNotMatch(prose, /[\u2014\u003b]/u, file);
  }
});

test('each topic has a direct entry or domain index route with intact table cells', () => {
  const { files } = loadPayload(path.resolve(import.meta.dirname, '..'));
  const routes = new Set();
  const direct = new Set();
  const menus = ['SKILL.md', ...Object.keys(files).filter(file => file.endsWith('/index.md'))];
  for (const menu of menus) {
    if (menu !== 'SKILL.md') assert.ok(direct.has(menu), `Missing entry route to ${menu}`);
    const text = stripCode(files[menu].toString());
    let width;
    for (const line of text.split(/\r?\n/)) {
      if (!line.startsWith('|')) {
        width = undefined;
        continue;
      }
      const cells = line.split('|').length - 2;
      width ??= cells;
      assert.equal(cells, width, `${menu}: malformed row ${line}`);
    }
    for (const [, href] of text.matchAll(/\[[^\]\n]+\]\(([^)#\s]+\.md)(?:#[^)]*)?\)/g)) {
      if (href.includes('://')) continue;
      const target = path.posix.join(path.posix.dirname(menu), href);
      routes.add(target);
      if (menu === 'SKILL.md') direct.add(target);
    }
  }
  for (const required of ['writing/rules', 'code/rules', 'ui-ux/rules', 'ui-ux/visual-defaults']) {
    assert.ok(direct.has(`references/${required}.md`), `Indirect mandatory route: ${required}`);
  }
  for (const file of Object.keys(files)) {
    if (file.startsWith('references/') && file.endsWith('.md')) {
      assert.ok(routes.has(file), `No direct or indexed route to ${file}`);
    }
  }
});

test('installed guidance resolves its links from SKILL.md', () => {
  const { files } = loadPayload(path.resolve(import.meta.dirname, '..'));
  const frontmatter = files['SKILL.md'].toString().split(/^---\r?$/m)[1];
  assert.match(frontmatter, /^name: polishup\r?$/m);
  assert.match(frontmatter, /^description: .{1,1024}\r?$/m);
  const { issues, warnings } = inspectLinks(files);
  assert.deepEqual(warnings, []);
  assert.deepEqual(issues, []);
});

test('pilot cases are independent and their fixtures ship only in the repository', () => {
  for (const [name, total, holdout] of [['activation', 24, 6], ['tasks', 16, 4]]) {
    const text = fs.readFileSync(new URL(`../evals/${name}.jsonl`, import.meta.url), 'utf8');
    const rows = text.trim().split(/\r?\n/).map(line => JSON.parse(line));
    assert.equal(rows.length, total);
    assert.equal(new Set(rows.map(row => row.id)).size, total);
    assert.equal(rows.filter(row => row.split === 'holdout').length, holdout);
    const dev = new Set(rows.filter(row => row.split === 'dev').map(row => row.family));
    for (const row of rows) {
      if (row.split === 'holdout') assert.ok(!dev.has(row.family), row.id);
      if (row.fixture) assert.ok(fs.statSync(new URL('../evals/' + row.fixture, import.meta.url)).isFile());
    }
  }
});
