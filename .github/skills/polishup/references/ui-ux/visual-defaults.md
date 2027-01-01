# Interface visual defaults

Apply [UI/UX rules](rules.md#protect-the-task) throughout. Use [local checks](#check-a-local-visual-detail) for one isolated visual detail. Otherwise [fit the brief](#fit-the-brief) and run the [full anti-slop review](#review-common-presets).

## Check a local visual detail

Use these checks for a local visual fix or review only when the direction, component choice and task stay intact. Trace the instance and its neighbors. A header can change without touching the footer even if they share a rule. If the change affects other instances, alters the flow or has unclear effects, switch to [the brief](#fit-the-brief) and [all categories](#review-common-presets). Keep edits within scope.

Before deciding, read every section triggered by the likely effects, including secondary states. Recheck the result and include any new effects. If a tighter gap wraps a heading, check spacing, type and reflow together.

- [Composition](#composition-and-identity) for grouping, priority, navigation or repeated structure.
- [Spacing](#section-boundaries-and-rhythm) for gaps, edges, alignment or scroll insets.
- [Type](#legibility-and-reading-flow) for hierarchy, size, wrapping or reading order.
- [Color and material](#type-color-and-material) for contrast, states, borders or depth.
- [Imagery](#imagery-and-symbols) for crops, icons, placeholders or asset failures.
- [Copy](#copy-and-credibility) for labels, claims or evidence.
- [Behavior](#behavior-and-delivery) for controls, focus, motion, clipping or reflow.

Always [verify the final interface](#verify-the-final-interface) within scope. Include a neighboring instance or unaffected state to catch regressions.

## Fit the brief

For a small fix, keep the existing direction. For new work or a redesign, [read the brief](art-direction.md#choose-a-path-from-the-brief). Preserve the user's preferences and working conventions. Translate [taste and modern style](art-direction.md#interpret-taste-and-modern-style) into choices a person can see or use.

For new screens and major redesigns, [research the task](art-direction.md#research-visual-references) before committing. When the look is open, search [Awwwards](design-sources.md#visual-discovery) first. Compare a different composition from an independent source beyond this directory. If access or fit is poor, continue with other galleries. Combine compatible ideas around one product detail. Check the actual flow in [comparable products](design-sources.md#product-references) and interaction states in [design systems](design-sources.md#design-system-references). Where actions cross roles or wait for confirmation, [trace the handoff](ux-research.md#service-blueprints-and-user-flows). Respect access limits and state gaps.

When the opening is undecided, compare [two page structures](art-direction.md#hero-layout-and-opening-composition) with the same content before building. Try one that starts directly with the user's task. Choose by what becomes easier to see or do. Changing the photo, colors or heading leaves the structure intact. Remove redundant eyebrow text, taglines and [links to the only section](information-architecture.md#single-page-navigation). Leave space empty when the content benefits.

For a new visual identity, test the concept without its lead illustration. What still connects the composition to this product? If the image carries all the character, try using the actual material, process or data to shape the layout itself. Keep familiar interactions and approved brand motifs.

Check [hierarchy](visual-design.md#set-visual-hierarchy) and [whitespace](visual-design.md#whitespace-and-grouping) across the whole page. For a [clean layout](visual-design.md#clean-ui-and-visual-clutter), remove competing content and protect quiet areas. Compare [section breaks](visual-design.md#section-spacing-and-negative-space) with gaps inside each group. Resize across a headline wrap and check [shared edges](visual-design.md#split-hero-alignment) on both sides. Let a section continue below the fold when squeezing in the next heading crowds the subject. From the middle of the expanded page, try the next task and the [return path](information-architecture.md#back-to-top). Decide [what should stay visible](information-architecture.md#sticky-header-and-navigation).

For a new direction, compare [type samples](visual-design.md#choose-a-font-for-the-product), [palette choices](visual-design.md#develop-a-palette-by-role) and [component styling](design-systems.md#style-custom-components) with the same content. [Research the key interaction](design-systems.md#component-research-and-selection) in a working product and a component example. Default to custom styling across the main view, secondary surfaces and feedback. Preserve useful platform behavior.

For missing media, [check stock before generation](art-direction.md#source-stock-and-open-assets). Inspect original item pages on sources such as Unsplash, Pexels or an open collection. A reference search alone does not clear an asset for use. Keep the design viable without an image model. Match artwork to its purpose, check [visual consistency](art-direction.md#keep-assets-visually-consistent) at actual size and preserve clear labels wherever meaning could be ambiguous.

Before delivery, [inspect the rendered flow](design-evaluation.md#compare-the-direction-with-the-implementation) at wide and narrow widths. Inspect a full-page view for rhythm and a viewport for reach. Where a transition feels crowded, try a sparser version and keep the clearer one. Verify actual fonts, crops and icons. Inspect the least polished interaction before, during and after use. [Hover, hold, release and move away](design-systems.md#active-states-and-selection). Focus a neighbor and check what stays selected. Repeat the main action with its longest label and any newly revealed controls. Check [focus](design-evaluation.md#focus-after-sorting-and-updates), touch targets and unintended movement. Fix mismatches within scope and report untested states.

In review, separate taste from a demonstrated problem. Explain what the pattern obscures and give a proportionate alternative. Apply the [anti-slop checks](#review-common-presets) to every visual decision in scope, including work requested without a critique.

## Review common presets

Apply this visual anti-slop review by default. A generic UI can be polished yet give no clue which product, audience or task it serves. Judge the result independently of who made it. Include [the interaction checks](rules.md#interaction-and-content-defaults) for UI/UX work.

1. **Before design**, identify what belongs first on this surface. A visitor weighing an offer needs evidence, a reader needs a clear starting point and a returning operator needs the work in progress. Use the actual content and constraints. Read each category and avoid the failures that apply. Never add sections simply to satisfy this list.
2. **Respect the brief.** An explicit request overrides the matching style preference only. If the user asks for a purple gradient, keep it and test legibility across it. A request for “modern” alone gives no such direction. A useful convention that serves a clear purpose is compatible with these rules. Keep required brand and platform conventions.
3. **Before delivery**, verify the affected categories against the actual output. For an uncertain choice, compare a simpler or more product-specific alternative with the same content and viewport. Keep the better fit. Never substitute a different fashionable preset just to avoid a familiar one.

The first column describes the failure to avoid. The last explains how to recognize a legitimate use. An isolated font, color, framework or pattern count cannot prove low quality or AI authorship.

### Composition and identity

| Pattern and observable cost | Correction to try | When it earns its place |
| --- | --- | --- |
| Interchangeable SaaS hero. Swapping the name leaves the same claim, pills and paired actions. Visitors cannot tell what the product does | Lead with a real result, the input that produced it and one credible next step. Put a secondary route where it answers a distinct need | A known campaign with a focused message can open on a single centered line |
| Different briefs produce the same opening, section order and action placement despite different priorities | [Compare designs available in scope](design-evaluation.md#distinguish-useful-repetition-from-filler) with branding hidden. With one design, compare a direct start. Change what leads if the task calls for it | Shared navigation and comparable tasks benefit from familiar structure |
| Everything centered. Each wrapped line starts in a new place, slowing comparison | Give labels, paragraphs and prices a stable reading edge. Align comparable values | Short invitations or single decisions can use symmetry |
| Repeated cards and nested containers. Each paragraph has its own frame, masking relationships | [Compare two items](design-evaluation.md#distinguish-useful-repetition-from-filler). Remove redundant frames or align attributes in rows | Independent shipments, rooms or projects benefit from predictable grouping |
| Decorative dashboard. Every tile gets an arrow, chart and equal weight, yet no exception stands out | Show the decision, scope, period and recoverable detail. Put the overdue queue before a summary if people need to act | [Comparable KPIs](data-visualization.md#organize-dashboards-by-task) can share a grid when the same question applies to each |
| Borrowed proof. Logo walls, avatar stacks, live dots or a row of figures crowd out the offer or imply unverified activity | Check source, permission and freshness. Remove invented proof and label illustrative data where it appears. Move verified figures to the decision they inform | A critical figure with units and context can lead a comparison |
| Inherited visual costume. The same dramatic serif, oversized numeral or neon terminal appears regardless of subject | Derive one recognizable detail from the work, such as a map key in a field guide or a build diff in a release tool | A documented campaign or a real terminal transcript can justify it |
| Template dashboard or landing page. Every flow starts with a banner, feature grid, quotes, FAQ and closing pitch, even for returning users | Remove each section in turn. Start with the next decision, a distinctive object or work already in progress | A buying journey may need evidence and comparison before commitment |
| A stock navigation bar, generic footer or repeated jump takes more space than the destination | Trace the shortest route from entry to the task and back. Remove empty destinations and redundant shortcuts | Stable navigation helps across real destinations or distant sections |
| Unexplained changes to project fonts, sizes, surfaces, colors or radii fragment a shared experience | Compare the rendered instance with its closest approved peer. Trace [shared styles](design-systems.md#reuse-project-conventions) before introducing a variant | A new role or an approved campaign can justify a scoped exception |

### Section boundaries and rhythm

| Pattern and observable cost | Correction to try | When it earns its place |
| --- | --- | --- |
| Full-height opening or empty split column buries the only useful choice. A capped image leaves a seam when text wraps | Compare a direct start. [Resize through a line break](visual-design.md#split-hero-alignment) and inspect both edges, crop and next action | A deliberate pause can give artwork or a story room |
| Monotonous spacing attaches a heading to the previous section, or equal gaps separate a label from its value | Compare internal gaps with [section breaks](visual-design.md#section-spacing-and-negative-space). Move headings toward their content. Check after wrapping | Regular cells help people scan calendars and compare data |
| A bento grid, alternating rows or repeated columns assign importance by symmetry | Read the page without frames. Reorder by the actual decision and let uneven content change the layout | A spatial index or a collection of independently actionable objects can use a grid |
| Edge-to-edge rows crowd the viewport. The last scrolled item has no inset or room for focus | Inspect both ends of the scroll range, including the last control. Reserve reachable space at the edges | Full-bleed media can extend beyond the text grid |

### Legibility and reading flow

| Pattern and observable cost | Correction to try | When it earns its place |
| --- | --- | --- |
| The same family, italic emphasis and monospace figures impose the same voice across unrelated products | Compare actual headings, labels and numbers. Remove decorative emphasis and check whether meaning changes | One family with a clear scale can cover a whole application. Technical strings can benefit from aligned glyphs |
| Type pairing by fashion. Headings and labels compete, fallback splits a word across scripts or tight tracking merges digits | [Test the longest actual strings](visual-design.md#define-typography-styles) in one family first. Give a second face a distinct role | A publication can separate editorial voice from navigation |
| Weak hierarchy. Every heading is oversized or secondary text fades into the surface | Read the screen at a glance, then at enlarged size. Restore readable supporting text and reserve emphasis for the decision | A poster or artwork can lead when the essential details remain readable |
| A huge headline crowds essential details. A word stranded on the last line of a heading or paragraph disrupts reading | Resize around the wrap, zoom and try longer translated copy. Adjust width and type before forcing breaks | A short final line is fine when the text reads naturally |
| Long uppercase runs, spaced-out body copy, tight leading or justified gaps slow reading | Inspect a real paragraph, dense values and mixed scripts. Check actual font loading and comfortable line length | Short labels can use tracking when they stay readable |
| A visual heading has no structural equivalent or misrepresents the nesting of the content | Compare the heading outline with the visible sections and [accessible structure](accessibility.md#specify-accessible-structure-and-labels) | A display style can differ from its semantic level |

### Type, color and material

| Pattern and observable cost | Correction to try | When it earns its place |
| --- | --- | --- |
| Violet washes, warm paper, neon terminals or a single loud accent substitute for a product palette | Compare colors against the subject and actual content. Assign roles to surfaces, actions and feedback. Test the weakest pair in each theme | Brand colors can dominate when states remain distinct |
| Tinted text on tinted fills or identical treatments for success, warning and selection hide meaning | Check rendered contrast, disabled and selected combinations and forced colors. Include words or a visible cue beyond hue | A restrained palette can work with explicit labels |
| Gradient text, halos, spotlights or heavy image washes compete with text and obscure contrast | Remove one layer, inspect the worst crop and restore a solid text region if needed | A brand treatment or quantitative scale can work with [readable labels and non-color cues](accessibility.md#make-visual-information-accessible) |
| Glass panels and floating pills obscure rows or make a control disappear over changing content | Check the busiest background and scroll edge. Use a stable surface or move controls into the flow | Platform materials can signal a temporary layer if contrast survives |
| Excessive rounding, borders and shadows. A static label looks clickable or every box appears raised | Give shape and [elevation](https://fluent2.microsoft.design/elevation) consistent meanings. Group ordinary content with space | A draggable object or overlay may need a visible boundary |
| Hard offset shadows, competing corner radii, striped fills, grid backgrounds or colored rails fight the content | Inspect corners and clipped edges at actual size. Remove a layer or repeat one meaningful boundary | A deliberate print style or a category marker may support recognition |
| Badges, eyebrows, icons or decorative side stripes repeat the heading and imply nonexistent status | Keep the literal category or state once. Prefer a familiar labeled action over an unexplained glyph | Verified warnings, sequence numbers and [distinct statuses](interaction-design.md#define-relevant-states) need persistent cues |

### Imagery and symbols

| Pattern and observable cost | Correction to try | When it earns its place |
| --- | --- | --- |
| Broken masks, generic stock imagery or tiny pseudo-screens hide the subject | [Check the focal point](art-direction.md#check-cropping-and-placement) at both extremes. Use a real detail or omit the asset | Deliberate abstraction can convey atmosphere if product evidence is elsewhere |
| Staged portraits, invented interfaces or synthetic scenes imply real customers, inventory or facilities | Check [provenance](art-direction.md#check-representation-and-provenance), factual details, text and signs. Use verified evidence or explicitly illustrative artwork | A concept can show intent when its status is clear |
| A rough vector scene, mismatched emoji, repeated icon tiles or arrows after every label add noise or suggest the wrong action | Inspect [symbols](art-direction.md#check-icons-for-consistency) at actual size. Remove redundant marks and test unfamiliar ones with a label | A consistent family or custom illustration can improve recognition |
| Unresolved image sources, placeholder geometry or missing fonts survive delivery | Load the delivered artifact, then try a missing asset. Verify useful fallbacks and stable dimensions | A temporary skeleton represents a genuine load with a completion or error state |

### Copy and credibility

| Pattern and observable cost | Correction to try | When it earns its place |
| --- | --- | --- |
| Generic benefit claims survive swapping in an unrelated product name. A subheading repeats the headline | Replace filler with an actual capability, constraint or example. Remove copy that adds no information | A short repeated term can preserve orientation across views |
| An abstract call to action hides a cost, destination or commitment | Predict the outcome from the label, then follow it. [Name the consequence](../writing/product-copy.md#name-the-action-and-its-consequence) before users commit | A conventional short label works when its object and effect are obvious |
| Forced contrasts, formulaic fragments, dismissive slogans, exaggerated claims or repeated punctuation crowd out meaning | Use [the audience's language](../writing/rules.md#required). State the verifiable difference and who benefits. Check localized strings in place | Preserve requested voice, intentional rhythm and quotations |
| Decorative steps, checklists or uppercase captions imply an order, benefit or status that does not exist | Keep sequence cues only for real order. Tie claims to observable results and remove invented precision | A verified specification or ordered process can justify repetition |

### Behavior and delivery

| Pattern and observable cost | Correction to try | When it earns its place |
| --- | --- | --- |
| Repeated entrance animation, count-up figures or hover lifts delay reading and imply actions | Show final content immediately. Reserve motion for feedback or orientation and [check reduced motion](motion-design.md#provide-reduced-motion-alternatives) | An expressive sequence can be central to a gallery with a usable static path |
| Pulsing dots, fake typing, drifting logos, elastic movement or endless spinners imply activity or distract from the next step | Compare with motion off. Tie progress to actual work. Provide pause or stop where needed and a recovery path when work stalls | Time-based content or real progress can require ongoing feedback |
| A startup error leaves a visible page inert or a failed reveal hides content. Overflow clips a menu or a floating layer covers the last action | Check runtime errors on load and try the first action. Test reduced motion, failed effects and overlays near scroll edges | Intentional hiding is appropriate for an explicitly collapsed region |
| Secondary controls revert to library defaults or squeeze labels against their edges | Compare the open, populated and failed states. Inspect inner spacing with the longest label and check the hit area separately. Style the [whole interaction](design-systems.md#style-custom-components) | Dense toolbars can stay compact when legible and operable. Keep useful platform pickers |
| Beautiful happy path. No matches, network failure and first use all show the same blank area | Keep the active filter and a way to clear it. Offer retry only for a [safe operation](interaction-design.md#retry-without-duplicating-consequences) | A prototype may omit a state if the omission is explicit |
| A prominent action changes only a toast or mock total. The next view contradicts it | Follow the action to its result, then return. Match [status wording](../writing/product-copy.md#write-an-error-message-or-status-update) to confirmed state | A clearly local preview can show an unsaved change |
| Variant drift. Identical controls change label, radius or disabled behavior between screens | Trace the [component and state](design-systems.md#design-system-generation-and-design-to-code-checks) before changing shared tokens | A compact toolbar and a touch surface can have different densities |
| Selected and focused states look the same. Hover reveals the only action, or the keyboard lands behind an overlay | Test keyboard entry, activation, dismissal and return. Preserve a visible focus cue independent of selection | Extra hover previews are useful when the action is already reachable |
| Desktop composition shrinks intact. Long IDs push actions out of view, sticky chrome covers errors or a fixed crop hides the subject | [Reflow the task](responsive-design.md#choose-a-responsive-layout). Wrap identifiers, move actions and verify the smallest supported size | A genuine two-dimensional grid may need contained scrolling with context |

### Verify the final interface

- **Check the source** against the intended roles and supplied content. Inspect changed tokens, data sources, action targets, missing assets and misleading placeholders.
- **Check the rendered result** at narrow and wide sizes. Zoom out to see what dominates and where sections run together. Return to actual size to inspect the weakest state with realistic text, focus and content extremes. Exercise the main action, a relevant failure and the return path with disposable data. Stop before any real commitment.
- **Triage findings.** Treat detector hits as leads. Reproduce the effect at the reported size and state. Group symptoms with a shared cause. [Prioritize](design-evaluation.md#prioritize-findings) blocked tasks, lost work and misleading outcomes over cosmetic changes. Check a working example before changing a shared style.
- **Confirm the result** against the brief. Identify what is specific to this product and which decision the design makes easier. Separate actual failures from taste. Fix and retest in scope, or report findings without edits for review-only work. When only source or screenshots are available, identify what remains unverified.

## Evidence behind the checks

Compare [Impeccable's contextual audit](https://github.com/pbakaus/impeccable/blob/main/skill/reference/audit.md), [Anti-AI-Slop's comparison across screens](https://github.com/muris11/anti-ai-slop/blob/main/skills/antislop-master/SKILL.md) and [Taste Skill's rendered checks](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/scripts/finish-checks.mjs). [Design Creativity Bench](https://arxiv.org/abs/2610.11539) evaluates variation across domains separately from satisfying a brief. These are review methods. Their thresholds and stylistic preferences depend on the task.

Use [Impeccable](https://impeccable.style/slop/), [Kill AI Slop](https://killaislop.com/), [Better Design](https://better-design.com/blog/ai-slop-examples#direct-answer), [Antiwebslop](https://antiwebslop.com/en/slop-patterns) and [Paralect](https://www.paralect.com/blog/signs-of-ai-slop-in-design) for examples. These catalogs overlap. [Practitioner comments](https://news.ycombinator.com/item?id=49290499) also describe useful consistency. Neither popularity nor detector scores establish a defect.

[NN/g's prototyping review](https://www.nngroup.com/articles/ai-prototyping/) and [research on generated interfaces](https://arxiv.org/abs/2607.22928) motivate checking the implementation against the stated design. [Ecommerce research](https://arxiv.org/abs/2502.13499) motivates checking choice and disclosure. Verify accessibility against [applicable criteria](https://www.w3.org/TR/WCAG22/). These checks work offline without external detectors.
