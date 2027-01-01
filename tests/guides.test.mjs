import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

function run(command, value, status = 0) {
  const cli = fileURLToPath(new URL('../cli/index.mjs', import.meta.url));
  const child = spawnSync(process.execPath, [cli, command, value, '--json'], { encoding: 'utf8', windowsHide: true });
  assert.equal(child.status, status, child.stderr || child.stdout);
  return JSON.parse(child.stdout);
}

test('common terms reach their owning guide without confusing accessibility with Live', () => {
  for (const [query, route] of [
    ['konteks proyek', 'tools.md#reuse-project-context'],
    ['tata letak', 'visual-design.md#define-layout-and-spacing'],
    ['hierarki', 'visual-design.md#set-visual-hierarchy'],
    ['hierarki visual', 'visual-design.md#set-visual-hierarchy'],
    ['riset pengguna', 'ui-ux/ux-research.md'],
    ['debugging', 'code/review.md'],
    ['tinjau kode', 'code/review.md'],
    ['code review', 'code/review.md'],
    ['revisi tulisan', 'writing/review-and-revision.md'],
    ['label tombol', 'product-copy.md#name-the-action'],
    ['button label', 'product-copy.md#name-the-action'],
    ['prototype copy', 'writing/product-copy.md#prototype-copy-and-local-actions'],
    ['live region', 'ui-ux/accessibility.md'],
    ['ARIA live regions', 'ui-ux/accessibility.md'],
  ]) {
    const { results } = run('search', query);
    assert.ok(results[0]?.id.includes(route), query + ' returned ' + results[0]?.id);
    assert.ok(results.every(hit => !hit.id.startsWith('references/live')), query);
    assert.equal(run('guide', results[0].id).line, results[0].line);
  }
});

test('decision queries in Indonesian reach actionable sections directly', () => {
  for (const [query, anchor] of [
    ['abstraksi berlebihan', 'review-code-complexity'],
    ['duplikasi kode', 'review-duplicate-code-and-policy-boundaries'],
    ['kapan berhenti riset', 'when-to-stop-research'],
    ['sumber bertentangan', 'when-to-stop-research'],
    ['token warna kontras', 'filter-tokens-by-contrast'],
    ['placeholder hilang', 'check-missing-placeholders'],
    ['kartu berulang', 'distinguish-useful-repetition-from-filler'],
    ['terjemahan ambigu', 'review-target-language-quality'],
    ['perubahan overflow', 'compare-a-component'],
  ]) {
    const [first] = run('search', query).results;
    assert.equal(first?.id.split('#')[1], anchor, query);
    assert.equal(run('guide', first.id).line, first.line);
  }
});

test('guide search keeps product controls separate from general design and writing questions', () => {
  for (const [query, expected] of [
    ['payment status after timeout', 'retry-without-duplicating-consequences'],
    ['pembayaran ganda', 'retry-without-duplicating-consequences'],
    ['tombol kepotong di hp', 'responsive-design.md'],
    ['pesan kesalahan', 'product-copy.md'],
    ['sumber', 'writing/content-and-evidence.md'],
    ['layar', 'references/tools.md#choose-checks-for-the-task'],
    ['alt text', 'provide-content-alternatives'],
    ['teks alternatif', 'provide-content-alternatives'],
    ['fokus papan ketik', 'accessibility.md'],
    ['voice of the brand', 'voice-and-tone.md'],
    ['suara merek', 'voice-and-tone.md'],
    ['verifikasi klaim', 'content-and-evidence.md'],
    ['versi dependensi', 'code/'],
    ['dependency management', 'code/implementation.md'],
    ['perubahan bersamaan', 'retries-and-concurrent-edits'],
    ['penanganan kesalahan', 'code/correctness.md'],
    ['regresi', 'code/correctness.md'],
    ['uji regresi', 'code/review.md'],
    ['localization', 'multilingual-writing.md'],
    ['lokalisasi', 'multilingual-writing.md'],
    ['hapus pengulangan', 'content-structure.md'],
    ['retry safety', 'code/correctness.md'],
    ['keamanan percobaan ulang', 'code/correctness.md'],
    ['unnecessary abstractions', 'review-code-complexity'],
    ['live antrean', 'live.md'],
    ['start PolishUp Live', 'live.md#polishup-live'],
    ['pickup code', 'live.md#polishup-live-request-pickup'],
    ['Try change', 'live-editor.md'],
    ['What will be shared', 'live-editor.md'],
  ]) {
    const [first] = run('search', query).results;
    assert.ok(first?.id.includes(expected), query + ' returned ' + first?.id);
  }
  for (const query of ['tombol terpotong', 'overflow', 'line height', 'antrean']) {
    assert.doesNotMatch(run('search', query).results[0].id, /references\/live/);
  }
});

test('English and Indonesian search terms reach the same guide topic', () => {
  for (const [english, indonesian, target] of [
    ['a11y', 'aksesibilitas', 'ui-ux/accessibility.md'],
    ['ARIA-label', 'label ARIA', 'specify-accessible-structure-and-labels'],
    ['keyboard navigation', 'navigasi keyboard', 'support-input-and-focus'],
    ['focus ring', 'indikator fokus', 'support-input-and-focus'],
    ['touch target', 'target sentuh', 'support-different-input-methods'],
    ['contrast ratio', 'rasio kontras', 'standards-and-reading-flexibility'],
    ['dark mode', 'mode gelap', 'coordinate-themes-and-density'],
    ['design system', 'sistem desain', 'design-systems.md'],
    ['font size', 'ukuran huruf', 'define-typography-styles'],
    ['layout shift', 'pergeseran tata letak', 'prevent-disruptive-layout-shifts'],
    ['loading state', 'indikator loading', 'choose-loading-feedback'],
    ['empty state', 'tampilan kosong', 'define-relevant-states'],
    ['form validation', 'validasi formulir', 'prevent-errors-and-validate-input'],
    ['user flow', 'alur pengguna', 'check-navigation-and-task-flows'],
    ['UX audit', 'audit UX', 'design-evaluation.md'],
    ['usability testing', 'uji kegunaan', 'observe-users-completing-tasks'],
    ['dark patterns', 'pola manipulatif', 'identify-deceptive-patterns'],
    ['bar chart', 'diagram batang', 'choose-tables-or-charts'],
    ['microcopy', 'teks antarmuka', 'writing/product-copy.md'],
    ['error messages', 'pesan galat', 'write-an-error-message-or-status-update'],
    ['typo', 'salah ketik', 'check-grammar-and-punctuation'],
    ['word choice', 'pilihan kata', 'use-precise-words-and-consistent-terms'],
    ['passive voice', 'kalimat pasif', 'clarify-sentence-structure'],
    ['shorten text', 'ringkas teks', 'remove-unnecessary-wording'],
    ['fact check', 'cek fakta', 'check-facts-and-numbers'],
    ['README', 'dokumentasi teknis', 'document-a-working-path'],
    ['i18n', 'internasionalisasi', 'multilingual-writing.md'],
    ['RTL', 'teks kanan ke kiri', 'preserve-values-and-delivery-requirements'],
    ['refactoring', 'refaktor kode', 'review-code-complexity'],
    ['code duplication', 'kode duplikat', 'review-duplicate-code-and-policy-boundaries'],
    ['variable names', 'nama variabel', 'implementation.md#readability'],
    ['pull request review', 'tinjau PR', 'review-staged-changes-and-other-revisions'],
    ['edge cases', 'kasus ekstrem', 'challenge-the-evidence'],
    ['unit tests', 'pengujian unit', 'challenge-the-evidence'],
    ['dependencies', 'dependensi', 'implementation.md#dependency-management'],
    ['backward compatibility', 'kompatibilitas mundur', 'api-and-version-compatibility'],
    ['race condition', 'kondisi balapan', 'retries-and-concurrent-edits'],
    ['double submit', 'kirim dua kali', 'retry-without-duplicating-consequences'],
  ]) {
    for (const query of [english, indonesian]) {
      const [first] = run('search', query).results;
      assert.ok(first?.id.includes(target), `${query} returned ${first?.id}, expected ${target}`);
    }
  }
});

test('longer phrases keep the intended meaning across languages and punctuation', () => {
  for (const [query, target] of [
    ['a11y keyboard navigation', 'support-input-and-focus'],
    ['aria-label tombol', 'specify-accessible-structure-and-labels'],
    ['aria-live', 'accessibility.md#choose-control-semantics'],
    ['screen reader users', 'choose-accessibility-checks'],
    ['WCAG contrast ratio', 'standards-and-reading-flexibility'],
    ['review UI/UX', 'design-evaluation.md'],
    ['validasi input', 'code/correctness.md#error-handling-and-validation'],
    ['fix typo in docs', 'check-grammar-and-punctuation'],
    ['RTL languages', 'preserve-values-and-delivery-requirements'],
    ['i18n placeholder', 'preserve-values-and-delivery-requirements'],
    ['terjemahan placeholder hilang', 'check-missing-placeholders'],
    ['tombol kirim dua kali', 'retry-without-duplicating-consequences'],
    ['race condition payment', 'retries-and-concurrent-edits'],
    ['remove redundant dependencies', 'dependency-management'],
  ]) {
    const [first] = run('search', query).results;
    assert.ok(first?.id.includes(target), `${query} returned ${first?.id}, expected ${target}`);
  }
});

test('design tasks reach specific guidance without loading the full design catalog', () => {
  for (const [query, expected] of [
    ['design brief', 'art-direction.md#choose-a-path-from-the-brief'],
    ['AI slop design', 'visual-defaults.md#review-common-presets'],
    ['AI slop desain', 'visual-defaults.md#review-common-presets'],
    ['AI slop UI', 'visual-defaults.md#review-common-presets'],
    ['AI slop UX', 'rules.md#interaction-and-content-defaults'],
    ['AI slop website', 'visual-defaults.md#review-common-presets'],
    ['desain pasaran', 'visual-defaults.md#review-common-presets'],
    ['local visual detail', 'visual-defaults.md#check-a-local-visual-detail'],
    ['perbaikan visual kecil', 'visual-defaults.md#check-a-local-visual-detail'],
    ['repeated layout', 'design-evaluation.md#distinguish-useful-repetition-from-filler'],
    ['layout berulang', 'design-evaluation.md#distinguish-useful-repetition-from-filler'],
    ['desain mirip', 'design-evaluation.md#distinguish-useful-repetition-from-filler'],
    ['template dashboard', 'visual-defaults.md#composition-and-identity'],
    ['monotonous spacing', 'visual-defaults.md#section-boundaries-and-rhythm'],
    ['gradient text', 'visual-defaults.md#type-color-and-material'],
    ['brand personality', 'art-direction.md#emotional-design-and-brand-personality'],
    ['selera desain', 'art-direction.md#interpret-taste-and-modern-style'],
    ['modern UI', 'art-direction.md#interpret-taste-and-modern-style'],
    ['referensi desain', 'art-direction.md#research-visual-references'],
    ['design references', 'art-direction.md#research-visual-references'],
    ['visual inspiration', 'design-sources.md#visual-discovery'],
    ['motion references', 'design-sources.md#app-flows-and-motion'],
    ['UI animation', 'motion-design.md#choose-motion-checks'],
    ['motion timing', 'motion-design.md#set-timing-and-response'],
    ['page transition', 'motion-design.md#page-transitions-and-gesture-navigation'],
    ['animated feedback', 'motion-design.md#microinteractions-and-ui-feedback'],
    ['microinteraction', 'motion-design.md#microinteractions-and-ui-feedback'],
    ['interaksi mikro', 'motion-design.md#microinteractions-and-ui-feedback'],
    ['animasi buka tutup', 'motion-design.md#microinteractions-and-ui-feedback'],
    ['motion tokens', 'motion-design.md#motion-tokens'],
    ['design system motion', 'motion-design.md#motion-tokens'],
    ['transisi halaman', 'motion-design.md#page-transitions-and-gesture-navigation'],
    ['animasi pindah halaman', 'motion-design.md#page-transitions-and-gesture-navigation'],
    ['gesture navigation', 'motion-design.md#page-transitions-and-gesture-navigation'],
    ['animasi saat scroll', 'motion-design.md#keep-scroll-driven-motion-usable'],
    ['drag and drop', 'motion-design.md#keep-gestures-and-repeated-input-responsive'],
    ['kurangi animasi', 'motion-design.md#provide-reduced-motion-alternatives'],
    ['haptic feedback', 'audio-and-video.md#haptic-feedback'],
    ['sound feedback', 'audio-and-video.md#use-sound-cues-deliberately'],
    ['feedback sentuhan', 'audio-and-video.md#haptic-feedback'],
    ['desain lintas platform', 'responsive-design.md#adaptive-layout-across-platforms'],
    ['desain aplikasi desktop', 'responsive-design.md#adaptive-layout-across-platforms'],
    ['tablet', 'responsive-design.md#adaptive-layout-across-platforms'],
    ['mobile app', 'responsive-design.md#adaptive-layout-across-platforms'],
    ['RTL layout', 'responsive-design.md#right-to-left-layout'],
    ['onboarding', 'interaction-design.md#onboarding-and-permission-denial'],
    ['akses ditolak', 'interaction-design.md#onboarding-and-permission-denial'],
    ['AI UX', 'interaction-design.md#ai-interaction-and-user-control'],
    ['offline mode', 'performance.md#offline-mode-and-reconnection'],
    ['design handoff', 'design-evaluation.md#design-handoff-and-design-qa'],
    ['design QA', 'design-evaluation.md#design-handoff-and-design-qa'],
    ['poster design', 'graphic-design.md#poster-design-and-campaigns'],
    ['motion graphics', 'graphic-design.md#motion-graphics-and-storyboards'],
    ['galeri desain', 'design-sources.md#visual-discovery'],
    ['inspirasi website', 'design-sources.md#visual-discovery'],
    ['Awwwards', 'design-sources.md#visual-discovery'],
    ['Awwards', 'design-sources.md#visual-discovery'],
    ['awwrds', 'design-sources.md#visual-discovery'],
    ['Awwwards fashion', 'design-sources.md#storefronts-and-page-sections'],
    ['awwrds automotive', 'design-sources.md#identity-and-editorial-design'],
    ['A1 Gallery', 'design-sources.md#visual-discovery'],
    ['CSS Design Awards', 'design-sources.md#visual-discovery'],
    ['mobile inspiration', 'design-sources.md#app-flows-and-motion'],
    ['brand inspiration', 'design-sources.md#identity-and-editorial-design'],
    ['UI kit', 'design-sources.md#ui-kits-and-design-resources'],
    ['components by task', 'design-sources.md#components-by-task'],
    ['color system', 'design-sources.md#color-systems-and-themes'],
    ['sistem warna', 'design-sources.md#color-systems-and-themes'],
    ['service design', 'ux-research.md#service-blueprints-and-user-flows'],
    ['alur layanan', 'ux-research.md#service-blueprints-and-user-flows'],
    ['stok foto', 'asset-sources.md#free-stock-photos-and-video'],
    ['referensi produk', 'design-sources.md#product-references'],
    ['hotel', 'design-sources.md#hospitality-and-experiences'],
    ['healthcare', 'design-sources.md#health-wellness-and-fitness'],
    ['order tracking', 'design-sources.md#delivery-and-tracking'],
    ['alur pengiriman', 'design-sources.md#delivery-and-tracking'],
    ['pengembalian dana', 'design-sources.md#commitment-and-recovery'],
    ['pengiriman ganda', 'interaction-design.md#retry-without-duplicating-consequences'],
    ['product references', 'design-sources.md#product-references'],
    ['fashion ecommerce', 'design-sources.md#fashion-and-outfit-shopping'],
    ['website bengkel', 'design-sources.md#automotive-and-workshop-service'],
    ['otomotif', 'design-sources.md#automotive-and-workshop-service'],
    ['inspirasi desain', 'art-direction.md#research-visual-references'],
    ['creative direction', 'art-direction.md#compare-visual-concepts'],
    ['component research', 'design-systems.md#component-research-and-selection'],
    ['referensi komponen', 'design-systems.md#component-research-and-selection'],
    ['shadcn/ui', 'design-sources.md#components-and-feedback'],
    ['accordion', 'design-systems.md#disclosure-collapse-and-accordion'],
    ['collapse', 'design-systems.md#disclosure-collapse-and-accordion'],
    ['progressive disclosure', 'information-architecture.md#plan-progressive-disclosure'],
    ['pressed state', 'design-systems.md#active-states-and-selection'],
    ['toggle button', 'design-systems.md#active-states-and-selection'],
    ['filter status', 'design-systems.md#choose-a-control-pattern'],
    ['quantity stepper', 'design-systems.md#choose-a-control-pattern'],
    ['date picker', 'design-systems.md#choose-a-control-pattern'],
    ['past date', 'interaction-design.md#booking-dates-and-time-slots'],
    ['data contoh', 'interaction-design.md#sample-data-and-personal-records'],
    ['icon consistency', 'art-direction.md#check-icons-for-consistency'],
    ['tombol melayang', 'information-architecture.md#back-to-top'],
    ['split hero', 'visual-design.md#split-hero-alignment'],
    ['hero layout', 'art-direction.md#hero-layout-and-opening-composition'],
    ['komposisi hero', 'art-direction.md#hero-layout-and-opening-composition'],
    ['hero references', 'art-direction.md#hero-layout-and-opening-composition'],
    ['eyebrow', 'art-direction.md#hero-layout-and-opening-composition'],
    ['section spacing', 'visual-design.md#section-spacing-and-negative-space'],
    ['negative space', 'visual-design.md#section-spacing-and-negative-space'],
    ['jarak antarbagian', 'visual-design.md#section-spacing-and-negative-space'],
    ['single page navigation', 'information-architecture.md#single-page-navigation'],
    ['back to top', 'information-architecture.md#back-to-top'],
    ['kembali ke atas', 'information-architecture.md#back-to-top'],
    ['arrow icon', 'art-direction.md#arrow-icons-and-checkmarks'],
    ['ikon panah', 'art-direction.md#arrow-icons-and-checkmarks'],
    ['icon button', 'design-systems.md#icon-only-buttons'],
    ['tombol ikon', 'design-systems.md#icon-only-buttons'],
    ['cart removal', 'interaction-design.md#destructive-actions-and-delete-confirmation'],
    ['tombol hapus', 'interaction-design.md#destructive-actions-and-delete-confirmation'],
    ['foto stok', 'asset-sources.md#free-stock-photos-and-video'],
    ['Unsplash', 'asset-sources.md#free-stock-photos-and-video'],
    ['stock images', 'art-direction.md#source-stock-and-open-assets'],
    ['ImageGen', 'art-direction.md#source-stock-and-open-assets'],
    ['pemilihan font', 'visual-design.md#choose-a-font-for-the-product'],
    ['custom components', 'design-systems.md#style-custom-components'],
    ['custom UI', 'design-systems.md#style-custom-components'],
    ['custom controls', 'design-systems.md#style-custom-components'],
    ['komponen kustom', 'design-systems.md#style-custom-components'],
    ['clean UI', 'visual-design.md#clean-ui-and-visual-clutter'],
    ['tampilan rapi', 'visual-design.md#clean-ui-and-visual-clutter'],
    ['sticky navbar', 'information-architecture.md#sticky-header-and-navigation'],
    ['sticky header', 'information-architecture.md#sticky-header-and-navigation'],
    ['native components', 'design-systems.md#native-components-and-form-controls'],
    ['komponen native', 'design-systems.md#native-components-and-form-controls'],
    ['checkbox', 'design-systems.md#native-components-and-form-controls'],
    ['button design', 'design-systems.md#design-buttons-by-action-priority'],
    ['action hierarchy', 'design-systems.md#design-buttons-by-action-priority'],
    ['destructive action', 'interaction-design.md#destructive-actions-and-delete-confirmation'],
    ['delete confirmation', 'interaction-design.md#destructive-actions-and-delete-confirmation'],
    ['konfirmasi hapus', 'interaction-design.md#destructive-actions-and-delete-confirmation'],
    ['white space', 'visual-design.md#whitespace-and-grouping'],
    ['whitespace', 'visual-design.md#whitespace-and-grouping'],
    ['terlalu mepet', 'visual-design.md#whitespace-and-grouping'],
    ['ruang kosong', 'visual-design.md#whitespace-and-grouping'],
    ['spacing', 'visual-design.md#choose-a-spacing-scale'],
    ['line spacing', 'visual-design.md#define-typography-styles'],
    ['hover state', 'design-systems.md#active-states-and-selection'],
    ['dropdown', 'design-systems.md#dropdown-styling-and-native-select-controls'],
    ['native select', 'design-systems.md#dropdown-styling-and-native-select-controls'],
    ['active state', 'design-systems.md#active-states-and-selection'],
    ['selected state', 'design-systems.md#active-states-and-selection'],
    ['sticky footer', 'responsive-design.md#sticky-footer-and-overlay-checks'],
    ['focus after sorting', 'design-evaluation.md#focus-after-sorting-and-updates'],
    ['button states', 'design-systems.md#button-states-and-feedback'],
    ['tombol', 'design-systems.md#button-states-and-feedback'],
    ['icon selection', 'art-direction.md#icon-selection'],
    ['stock photos', 'asset-sources.md#free-stock-photos-and-video'],
    ['free illustrations', 'asset-sources.md#free-illustrations-and-3d-assets'],
    ['commercial use', 'asset-sources.md#free-assets-for-commercial-use'],
    ['font gratis', 'asset-sources.md#free-fonts'],
    ['ikon gratis', 'asset-sources.md#free-icons'],
    ['ikon kustom', 'art-direction.md#custom-icons-and-logo-design'],
    ['brand marks', 'art-direction.md#custom-icons-and-logo-design'],
    ['logo', 'art-direction.md#custom-icons-and-logo-design'],
    ['open license', 'art-direction.md#source-stock-and-open-assets'],
    ['aset gratis', 'art-direction.md#source-stock-and-open-assets'],
    ['asset license', 'art-direction.md#check-permission-for-the-intended-use'],
    ['material design', 'design-sources.md#platform-and-workspace'],
    ['design system references', 'design-sources.md#design-system-references'],
    ['variable fonts', 'visual-design.md#inspect-actual-typefaces-and-variable-fonts'],
    ['design to code', 'design-systems.md#design-system-generation-and-design-to-code-checks'],
    ['visual regression', 'design-evaluation.md#responsive-inspection-and-screenshot-comparisons'],
  ]) {
    const [first] = run('search', query).results;
    assert.equal(first?.id, 'references/ui-ux/' + expected, query);
    const section = run('guide', first.id);
    assert.equal(section.line, first.line);
    assert.ok(section.content.includes(first.title), query);
  }
});

test('offline search returns relevant, readable sections without forcing unrelated results', () => {
  for (const [query, expected] of [
    ['menu kepotong di layar kecil', 'responsive-design.md'],
    ['tombol terpotong', 'design-evaluation.md'],
    ['payment status after timeout', 'retry-without-duplicating-consequences'],
    ['status pembayaran', 'product-copy.md'],
    ['reuse an existing formatter', 'implementation.md'],
  ]) {
    const { results } = run('search', query);
    assert.ok(results.length <= 3);
    assert.ok(results.some(hit => hit.id.includes(expected)), query);
    assert.ok(!results.some(hit => hit.id.includes('colors.md')), query);
  }
  for (const [query, section] of [
    ['AI slop', 'anti-slop'], ['AI slop design', 'visual-defaults'],
    ['live status', 'live-status-and-listener-recovery'], ['live tidak terhubung', 'live-status-and-listener-recovery'],
    ['multiselect', 'live-editor.md'], ['live critique', 'sharing-feedback'], ['live verification', 'verify-changes'],
    ['AI slop copywriting', 'writing/rules.md'], ['terjemahan placeholder', 'multilingual-writing.md'],
    ['AI slop code', 'code/rules.md'], ['bahasa pemrograman', 'code/implementation.md'],
    ['copywriting', 'product-copy'], ['cek kontras tombol', 'define-color-roles'],
    ['mobile checkout', 'choose-a-responsive-layout'], ['simplify code', 'review-code-complexity'],
  ]) {
    assert.ok(run('search', query).results[0]?.id.includes(section), query);
  }
  const [first] = run('search', 'retry payment').results;
  assert.match(run('search', 'kode terlalu rumit').results[0].id, /#review-code-complexity$/);
  const staged = run('search', 'staged changes');
  assert.match(staged.results[0].id, /code\/review\.md#review-staged/);
  assert.ok(staged.results.every(hit => hit.terms.length === 2));
  const guide = run('guide', first.id);
  assert.equal(guide.line, first.line);
  assert.ok(guide.content.startsWith('### ' + first.title));
  assert.equal(run('search', 'quasar spectrometry').status, 'no-match');
  assert.equal(run('guide', '../package.json', 2).status, 'error');
});
