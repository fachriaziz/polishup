import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { loadPayload } from '../cli/installations.mjs';
import { sections } from '../skills/polishup/scripts/guides.mjs';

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

test('entry and writing rules agree on punctuation defaults, overrides and protected text', () => {
  const { files } = loadPayload(path.resolve(import.meta.dirname, '..'));
  for (const file of ['SKILL.md', 'references/writing/rules.md']) {
    const rule = files[file].toString().split('\n').find(line => /by default, avoid em dashes/i.test(line));
    assert.match(rule ?? '', /U\+2014.*semicolons.*U\+003B/i, file);
    assert.match(rule, /explicit user or project style/i, file);
    assert.match(files[file].toString(), /quotations, immutable (strings, )?data and required syntax/i, file);
    assert.doesNotMatch(files[file].toString(), /never use em dashes/i, file);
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
  for (const file of Object.keys(files)) {
    if (file.startsWith('references/') && file.endsWith('.md')) {
      assert.ok(routes.has(file), `No direct or indexed route to ${file}`);
    }
  }
});

test('visual decisions can be retrieved without the external example directory', () => {
  const guides = sections('references/ui-ux/art-direction.md');
  const read = anchor => guides.get('references/ui-ux/art-direction.md#' + anchor).read();
  for (const anchor of ['define-visual-direction', 'research-visual-references']) {
    const guidance = read(anchor);
    assert.doesNotMatch(guidance, /https?:\/\//, anchor);
  }
  const directory = sections('references/ui-ux/design-sources.md');
  for (const anchor of ['product-references', 'design-system-references']) {
    const entry = directory.get('references/ui-ux/design-sources.md#' + anchor).read();
    assert.doesNotMatch(entry, /https?:\/\//);
    const links = [...entry.matchAll(/\]\(#([a-z-]+)\)/g)];
    assert.ok(links.length > 0);
    for (const [, target] of links) {
      assert.match(directory.get('references/ui-ux/design-sources.md#' + target).read(), /https:\/\//);
    }
  }
});

test('visual exploration and service handoffs resolve without pulling the whole directory into the core', () => {
  const guides = sections();
  const read = id => guides.get('references/ui-ux/' + id).read();
  const directory = 'design-sources.md#';
  const defaults = read('visual-defaults.md#fit-the-brief');
  const ux = read('rules.md#protect-the-task');
  const handoff = 'ux-research.md#service-blueprints-and-user-flows';
  for (const core of [defaults, ux]) {
    assert.ok(core.includes('](' + handoff + ')'));
    assert.ok(!core.includes(read(handoff)));
  }
  const discovery = read(directory + 'visual-discovery');
  const galleries = [...discovery.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(match => new URL(match[1]).hostname);
  assert.equal(galleries[0], 'www.awwwards.com');
  assert.ok(new Set(galleries).size > 1);
  const products = read(directory + 'product-references');
  const systems = read(directory + 'design-system-references');
  for (const [source, targets] of [
    [discovery, ['storefronts-and-page-sections', 'identity-and-editorial-design', 'app-flows-and-motion']],
    [systems, ['components-by-task', 'ui-kits-and-design-resources', 'color-systems-and-themes']],
    [products, ['restaurants-and-order-handoffs', 'commitment-and-recovery', 'delivery-and-tracking']],
  ]) {
    for (const target of targets) {
      const guide = read(directory + target);
      assert.ok(source.includes('](#' + target + ')'), target);
      assert.match(guide, /https:\/\//);
      assert.ok(!source.includes(guide) && !defaults.includes(guide), target);
    }
  }
  assert.ok(read('design-systems.md#component-research-and-selection').includes(directory + 'components-by-task'));
  assert.ok(read('visual-design.md#develop-a-palette-by-role').includes(directory + 'color-systems-and-themes'));
});

test('visual defaults expose layout and interaction checks without loading whole guides', () => {
  const guides = sections();
  const defaults = guides.get('references/ui-ux/visual-defaults.md#fit-the-brief').read();
  for (const id of [
    'visual-design.md#set-visual-hierarchy',
    'visual-design.md#split-hero-alignment',
    'art-direction.md#keep-assets-visually-consistent',
    'design-sources.md#product-references',
    'design-sources.md#design-system-references',
    'visual-design.md#choose-a-font-for-the-product',
    'visual-design.md#develop-a-palette-by-role',
    'design-systems.md#component-research-and-selection',
    'design-systems.md#active-states-and-selection',
    'design-evaluation.md#focus-after-sorting-and-updates',
    'information-architecture.md#back-to-top',
    'design-systems.md#style-custom-components',
    'visual-design.md#section-spacing-and-negative-space',
    'art-direction.md#hero-layout-and-opening-composition',
    'art-direction.md#source-stock-and-open-assets',
    'design-sources.md#visual-discovery',
    'information-architecture.md#single-page-navigation',
    'visual-design.md#whitespace-and-grouping',
    'visual-design.md#clean-ui-and-visual-clutter',
    'information-architecture.md#sticky-header-and-navigation',
  ]) {
    assert.ok(defaults.includes('](' + id + ')'), id);
    const section = guides.get('references/ui-ux/' + id);
    assert.ok(section?.body.trim(), id);
    assert.ok(!defaults.includes(section.body.trim()), id);
  }
});

test('behavior-only tasks can reach safety checks without a styling decision', () => {
  const guides = sections();
  const rules = guides.get('references/ui-ux/rules.md#protect-the-task').read();
  for (const target of [
    'interaction-design.md#destructive-actions-and-delete-confirmation',
    'interaction-design.md#booking-dates-and-time-slots',
    'interaction-design.md#sample-data-and-personal-records',
  ]) {
    assert.ok(rules.includes('](' + target + ')'));
    assert.ok(guides.get('references/ui-ux/' + target)?.body.trim());
  }
});

test('component selection and styling keep role-specific guides available on demand', () => {
  const guides = sections();
  const root = 'references/ui-ux/';
  const file = 'design-systems.md';
  const read = id => guides.get(root + file + '#' + id).read();
  const selection = read('component-research-and-selection');
  const styling = read('style-custom-components');
  const defaults = guides.get(root + 'visual-defaults.md#fit-the-brief').read();
  const check = (guide, refs) => {
    for (const ref of refs) {
      assert.ok(guide.includes('](' + ref + ')'), ref);
      const id = root + (ref.startsWith('#') ? file : '') + ref;
      assert.ok(guides.get(id)?.body.trim(), id);
    }
  };
  check(selection, ['design-sources.md#components-and-feedback', '#choose-a-control-pattern',
    '#style-custom-components', '#active-states-and-selection']);
  check(styling, ['information-architecture.md#choose-navigation-by-scope-and-movement',
    'visual-design.md#group-related-elements', '#native-components-and-form-controls',
    '#dropdown-styling-and-native-select-controls', '#disclosure-collapse-and-accordion',
    '#design-buttons-by-action-priority', '#icon-only-buttons', '#button-states-and-feedback',
    '#active-states-and-selection', 'art-direction.md#icon-selection',
    'interaction-design.md#provide-useful-recovery', 'design-evaluation.md#focus-after-sorting-and-updates']);
  check(read('icon-only-buttons'), ['art-direction.md#arrow-icons-and-checkmarks']);
  const assets = guides.get(root + 'art-direction.md#keep-assets-visually-consistent').read();
  const icons = guides.get(root + 'art-direction.md#icon-selection').read();
  for (const id of ['check-icons-for-consistency', 'arrow-icons-and-checkmarks', 'custom-icons-and-logo-design']) {
    const detail = guides.get(root + 'art-direction.md#' + id).read();
    assert.ok(icons.includes(detail), id);
    assert.ok(!assets.includes(detail), id);
    assert.ok(!defaults.includes('#' + id), id);
  }
  for (const core of [selection, styling]) {
    assert.doesNotMatch(core, /https?:\/\//);
    assert.doesNotMatch(core.slice(core.indexOf('\n')), /^#{2,6} /m);
  }
  for (const id of ['design-buttons-by-action-priority', 'icon-only-buttons', 'button-states-and-feedback']) {
    for (const core of [defaults, selection]) assert.ok(!core.includes('#' + id), id);
  }
});

test('media sourcing separates inspiration, reusable stock and optional generation', () => {
  const guides = sections();
  const source = guides.get('references/ui-ux/art-direction.md#source-stock-and-open-assets').read();
  assert.match(source, /before calling an image generator unless the user explicitly requests generation/i);
  assert.match(source, /original item page/i);
  assert.match(source, /without an image model/i);
  assert.match(source, /final source in the handoff/i);
  assert.ok(source.includes('](asset-sources.md#free-stock-photos-and-video)'));
  assert.ok(!source.includes('## Keep assets visually consistent'));
});

test('UI/UX routes include anti-slop checks and final verification without a separate audit request', () => {
  const guides = sections();
  const read = id => guides.get('references/ui-ux/' + id).read();
  const ux = read('rules.md#protect-the-task');
  for (const section of ['interaction-and-content-defaults', 'check-the-result']) {
    assert.ok(ux.includes(read('rules.md#' + section)), section);
  }
  const visual = read('visual-defaults.md#review-common-presets');
  assert.match(visual, /explicit request overrides the matching style preference only/i);
  assert.ok(visual.includes(read('visual-defaults.md#verify-the-final-interface')));
  for (const section of [
    'composition-and-identity', 'section-boundaries-and-rhythm', 'legibility-and-reading-flow',
    'type-color-and-material', 'imagery-and-symbols', 'copy-and-credibility', 'behavior-and-delivery',
  ]) {
    const detail = read('visual-defaults.md#' + section);
    assert.ok(visual.includes(detail), section);
    const rows = detail.split(/\r?\n/).slice(2);
    assert.match(rows[0], /observable cost.*Correction.*earns its place/, section);
    assert.equal(rows[1], '| --- | --- | --- |', section);
    assert.ok(rows.length > 2, section);
    for (const row of rows.slice(2)) {
      const cells = row.split('|').slice(1, -1);
      assert.equal(cells.length, 3, row);
      assert.ok(cells.every(cell => cell.trim()), row);
    }
  }
});

test('local visual checks reach the same categories and verification without loading the catalog', () => {
  const file = 'references/ui-ux/visual-defaults.md';
  const guides = sections(file);
  const read = anchor => guides.get(file + '#' + anchor).read();
  const local = read('check-a-local-visual-detail');
  const full = read('review-common-presets');
  const links = new Set([...local.matchAll(/\]\(#([a-z-]+)\)/g)].map(match => match[1]));
  for (const target of ['fit-the-brief', 'review-common-presets', 'verify-the-final-interface']) {
    assert.ok(links.has(target), target);
  }
  for (const [id, section] of guides) {
    const content = section.read();
    if (!content.startsWith('### ') || !full.includes(content)) continue;
    assert.ok(links.has(id.split('#')[1]), id);
    assert.ok(!local.includes(content), id);
  }
  const spacing = read('section-boundaries-and-rhythm');
  const type = read('legibility-and-reading-flow');
  const focused = [local, spacing, type, read('verify-the-final-interface')].join('\n');
  assert.ok(focused.length < full.length);
  assert.ok(!focused.includes(read('imagery-and-symbols')));
  assert.ok(!focused.includes(read('copy-and-credibility')));
});

test('motion and standalone design expose targeted checks without importing unrelated UI guidance', () => {
  const guides = sections();
  const read = id => guides.get('references/ui-ux/' + id).read();
  const motion = 'motion-design.md#choose-motion-checks';
  const graphic = 'graphic-design.md#design-for-the-format';
  for (const [source, targets] of [
    ['rules.md#protect-the-task', [motion, 'responsive-design.md#adaptive-layout-across-platforms',
      'interaction-design.md#onboarding-and-permission-denial', 'interaction-design.md#ai-interaction-and-user-control',
      'audio-and-video.md#haptic-feedback', 'design-evaluation.md#design-handoff-and-design-qa']],
    [motion, ['#microinteractions-and-ui-feedback', '#page-transitions-and-gesture-navigation',
      '#keep-scroll-driven-motion-usable', '#motion-tokens', '#check-animation-and-interruption',
      '#provide-reduced-motion-alternatives', 'graphic-design.md#motion-graphics-and-storyboards']],
    [graphic, ['#poster-design-and-campaigns', '#editorial-design-and-presentations', '#print-and-packaging',
      '#motion-graphics-and-storyboards', 'design-sources.md#visual-discovery', 'art-direction.md#source-stock-and-open-assets']],
  ]) {
    const core = read(source);
    for (const target of targets) {
      assert.ok(core.includes('](' + target + ')'), source + ' -> ' + target);
      const id = target.startsWith('#') ? source.split('#')[0] + target : target;
      assert.ok(!core.includes(read(id)), id);
    }
  }
  assert.doesNotMatch(read(graphic), /rules\.md#protect-the-task|design-systems\.md#component-research/);
});

test('decision links retrieve the core rules without loading optional catalogs', () => {
  const { files } = loadPayload(path.resolve(import.meta.dirname, '..'));
  const guides = sections();
  const optional = new Map([
    ['references/live.md', 'route-the-claimed-operation'],
    ['references/writing/rules.md', 'anti-slop-defaults'],
    ['references/code/rules.md', 'anti-slop-checks'],
    ['references/ui-ux/visual-defaults.md', 'evidence-behind-the-checks'],
    ['references/ui-ux/art-direction.md', 'compare-visual-concepts'],
    ['references/ui-ux/design-systems.md', 'style-custom-components'],
    ['references/ui-ux/motion-design.md', 'choose-easing-and-motion-behavior'],
    ['references/ui-ux/graphic-design.md', 'print-and-packaging'],
  ]);
  const rows = files['SKILL.md'].toString().split(/\r?\n/)
    .filter(line => line.startsWith('|')).slice(2).map(line => line.split('|'));
  for (const [decision, required] of [
    [/Start PolishUp Live/, ['live.md#polishup-live']],
    [/existing Live request/, ['live.md#polishup-live-request-pickup']],
    [/prose/, ['writing/rules.md#required']],
    [/interface behavior/, ['ui-ux/rules.md#protect-the-task']],
    [/isolated visual detail/, ['ui-ux/rules.md#protect-the-task', 'ui-ux/visual-defaults.md#check-a-local-visual-detail']],
    [/layout/, ['ui-ux/rules.md#protect-the-task', 'ui-ux/visual-defaults.md#fit-the-brief',
      'ui-ux/visual-defaults.md#review-common-presets']],
    [/interactive components/, ['ui-ux/rules.md#protect-the-task', 'ui-ux/visual-defaults.md#review-common-presets',
      'ui-ux/design-systems.md#component-research-and-selection']],
    [/evaluate motion/, ['ui-ux/motion-design.md#choose-motion-checks']],
    [/standalone graphics/, ['ui-ux/graphic-design.md#design-for-the-format']],
    [/new media/, ['ui-ux/art-direction.md#source-stock-and-open-assets']],
    [/debug/, ['code/rules.md#scope-and-correctness']],
  ]) {
    const matches = rows.filter(row => decision.test(row[1]));
    assert.equal(matches.length, 1, String(decision));
    const paths = [...matches[0][2].matchAll(/\]\(([^)]+)\)/g)].map(match => match[1]);
    assert.deepEqual(paths, required.map(name => 'references/' + name), String(decision));
    for (const id of paths.filter(href => href.includes('#'))) {
      const guide = guides.get(id);
      assert.ok(guide, id);
      const content = guide.read();
      assert.ok(content.split('\n').slice(1).join('\n').trim(), id);
      const file = id.split('#')[0];
      if (file === 'references/ui-ux/rules.md') continue;
      const catalog = guides.get(file + '#' + optional.get(file));
      assert.ok(catalog, 'Missing optional catalog for ' + file);
      assert.ok(!content.includes(catalog.read()), 'Optional catalog in ' + id);
    }
  }
  const code = guides.get('references/code/rules.md#scope-and-correctness').read();
  for (const anchor of ['before-adding-code', 'preserve-correctness']) {
    assert.ok(code.includes(guides.get('references/code/rules.md#' + anchor).read()), anchor);
  }
});

test('the plugin entry fits in the observed Codex CLI 0.163.0 prompt including the preflight marker', () => {
  const { files } = loadPayload(path.resolve(import.meta.dirname, '..'));
  // Plugin bodies stopped at byte 8000 in the local app-server probe. Check
  // the installed bytes including frontmatter, multi-byte text and line endings.
  const markerBytes = Buffer.byteLength('\nprobe-') + 36 + Buffer.byteLength('\n');
  assert.ok(files['SKILL.md'].length + markerBytes <= 8000,
    'Shorten the skill entry or verify a changed host limit with evals/codex-preflight.mjs');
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
