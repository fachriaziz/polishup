# Visual Design

Use for hierarchy, grouping, layout, spacing, typography, color, density, and visual detail. Apply [UI/UX rules](rules.md#protect-the-task) and [visual defaults](visual-defaults.md#fit-the-brief) unless already in context. Reuse the established task, content, and identity. Use [UX Research](ux-research.md) when those are unresolved, or [Art Direction](art-direction.md) when the decision concerns concepts or imagery.

## Contents

- [Hierarchy](#set-visual-hierarchy) and [grouping](#group-related-elements)
- [Layout and spacing](#define-layout-and-spacing), including [spacing scales](#choose-a-spacing-scale)
- [Typography](#define-typography-styles) and [color](#define-color-roles-and-contrast)
- [Density](#choose-content-density), [borders, shadows, and shape](#use-borders-shadows-and-shape)
- [Visual details](#refine-visual-details) and [generic patterns](#review-generic-design-patterns)
- [Rendered checks](#check-the-rendered-design) and [accessibility requirements](#standards-and-reading-flexibility)

## Set visual hierarchy

Identify what people need to notice, read, compare, or do now. Distinguish the main work, supporting context, secondary options, and important conditions. Several elements can share priority in a comparison. Every screen does not need one dominant CTA.

Combine size, weight, contrast, placement, grouping, and spacing. Reduce competing emphasis before enlarging the main element. Keep important costs, limits, and conditions readable beside the affected choice.

A marketing page, reading view, and operations dashboard need different emphasis. Check hierarchy against their actual use, rather than a standard hero or equal-weight card grid.

Read the screen twice. At a glance, identify the subject, the current choice and the next action. At normal size, trace a label to its value, condition and control. Repeat after a choice changes the task. If each repeated action competes with the summary, reduce its visual weight while keeping its target and label easy to find.

## Group related elements

Use related cues together. One visual rule does not determine every grouping.

| Cue | Application | Problem to check |
| --- | --- | --- |
| Proximity | Associate labels, values, help, and actions | A heading appears attached to the preceding section |
| Similarity | Give comparable roles a recognizable treatment | Different roles look interchangeable |
| Boundaries | Enclose an independent object or task when useful | Nested cards fragment a continuous comparison |
| Alignment and continuity | Connect rows, columns, and sequences | Drift associates a control with the wrong item |
| Foreground and background | Separate useful content from context | Texture or overlays obscure meaning |
| Repetition and difference | Establish a pattern and identify exceptions | Unique styling everywhere, or identical styling hiding a real distinction |

Choose spacing, alignment, boundaries, and surfaces for the relationship and intended identity, within the permitted direction. Clear grouping alone does not justify removing an intentional frame or surface. Check at actual display size.

## Define layout and spacing

Establish content regions and shared alignment lines. Allocate space by reading and comparison needs. Equal columns and symmetrical sections are optional. A narrow identifier column and wide description column can serve a table better than equal widths.

Reuse the project grid and spacing scale. If none exists, establish a small set of relationships: within items, between related items, between groups, and around major regions. Do not build a token catalog for one page.

For a new multi-column layout, separate the content area from navigation and side panels. Align major containers to shared columns. Use internal spacing for labels, icons, and controls rather than forcing every element onto the page grid. [Atlassian's grid guidance](https://atlassian.design/foundations/grid/) makes this distinction. A simple stack may need no column grid. Choose a bounded reading width, wider comparison area, or fluid workspace by the content, without imposing one column count or maximum width everywhere.

Usually keep related items closer than separate groups, considering type size, alignment, and borders together. Equal gaps can hide hierarchy. Arbitrary gaps can imply relationships that do not exist.

Inspect text baselines and visible contours as well as bounding boxes. Use optical corrections sparingly, without replacing a coherent layout with unrelated offsets. Test real labels, wrapped values, errors, and translations. Let containers grow or reorganize instead of shrinking text or clipping conditions to maintain equal heights.

### Whitespace and grouping

Use white space to show what belongs together. Inspect the rendered gaps between visible edges, including space around the glyphs, image padding and icons. A page can fit its viewport and still feel crowded.

| Symptom | Compare in the same viewport | Keep the change if |
| --- | --- | --- |
| A header feels packed against the edge | Compare its outer margin with the content below. Try moving a secondary item to another line | The title and main action remain easy to find with a longer value |
| Filters run into results | Compare spacing within the filter group with the break before the first result. Let the group wrap or give it a row | The heading still belongs to the results and a wrapped option stays with its peers |
| Adjacent items compete | Compare two items with different title lengths. Adjust column count, gutters or action alignment | Each price or status belongs to the right item and the next row has a clear start |
| A dense list is hard to scan | Align comparable values and add space at group boundaries first | People can scan several rows without losing useful context or shrinking targets |

Change one relationship at a time. Compare the busiest and sparsest states, including wrapped labels, larger text and newly visible feedback. A fixed ratio or a larger gap everywhere can separate a label from its value or push the decision off screen. Check [persistent bars](responsive-design.md#sticky-footer-and-overlay-checks) separately.

### Section spacing and negative space

Read the entire page at reduced scale to find the dominant subject, the pauses and the next decision. Then inspect each transition at actual size. A clear gap inside a component says little about the space between sections.

1. Compare visible edges across three distances. Check a label against its value, a group against its neighbors, and the end of one task against the start of the next. Include the apparent weight of photos and headings. A hard divider can leave both sides crowded.
2. If a major break looks like another row gap, try more space at that boundary while keeping related details together. Compare with removing a competing surface. For example, if totals repeat the filters, try counts on the filters and measure how soon a real item appears. Leave an unused column empty when it gives the subject room.
3. At wide and narrow widths, scroll through the join. Check the subject's crop, the action's distance from its description and the next heading's connection to its content. Let the composition breathe on wide screens. On compact screens, remove lower-priority material before reducing every gap. Keep dense comparisons together when separation would make them harder to read.

Use the project's scale where possible. [Carbon spacing](https://www.carbondesignsystem.com/building-blocks/foundations/spacing/overview) shows how small details and larger layout intervals can coexist. Choose by the perceived grouping, without enforcing one ratio or requiring the next section to fit on screen.

### Split hero alignment

Check the hero and the following section as one composition. Compare the text inset, image crop, outer gutters and the next heading's starting edge. Align what should read together. Intentional offsets can give an editorial image prominence. Check for accidental strips of background, clipped subjects, awkward single-word lines and gaps that look like a second margin.

Resize through the width where a line wraps and past the container's maximum width. A growing heading can make one column taller while a capped image leaves a strip below it. For a flush split, let content determine the row height and fit the image to that area. If the subject would be lost, change the crop, text measure or stacking point. Check how the result changes when fonts settle or text enlarges.

Try one quieter transition using the same content. Increase separation between sections or simplify a competing group while preserving the space between a heading and its own controls. Compare full-page and actual-size views. Keep the version that makes the next group easier to identify without disconnecting it.

### Clean UI and visual clutter

A clean layout gives each group a clear job. When a screen feels busy, compare the current view with a simpler version using the same text, data and viewport.

1. Trace the path from the entry point to the decision. Temporarily hide a repeated tagline, status dot, decorative frame or instruction. If nothing useful disappears, omit it or move it to the relevant step. Keep distinctive artwork, accessible names, costs and constraints that help the decision.
2. Inspect one crowded region beside a quieter one. Compare the gap inside a control, the gap to its label, the break between groups and the page edge. If the relationships look identical, adjust the boundary that is unclear. Try removing a divider or nested surface before adding more padding.
3. Recheck after a change. Compare the first and second step with the longest real label, a validation message or a newly visible action. Check a short viewport as well as a narrow one. If the next action drops out of reach, reclaim space from less useful material first.

For a browsing page, let the subject lead and leave a clear break before filters or results. For repeat work, shorten the route to the next item. Keep related values close and aligned. [Progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/) suits occasional options when people can still discover them.

### Choose a spacing scale

Establish the relevant task, content, input, density, and direction before choosing spacing. For a new interface with material gaps, use [UX Research](ux-research.md#set-an-initial-design-direction) to resolve them through available evidence, focused questions, or proportionate research. Settled context does not require another design-system comparison.

For custom layouts without an established scale, start with real content. Set a close gap for a label and its value, a larger gap between groups and enough room for the intended input. Try those relationships on a crowded row and a sparse section before naming reusable steps.

Keep equivalent relationships consistent. Check visible edges, type metrics and optical balance at narrow and wide sizes. [Atlassian spacing](https://atlassian.design/foundations/spacing/) illustrates how a scale can support both compact details and larger groups. Use the project's own units and steps when available. Keep text scaling, hit areas, safe areas and native metrics independent of the spacing grid.

### Build the composition from constraints

Place the item that resolves the main question first. Sketch the reading order with real text before filling a grid. Give fixed obligations such as a price or row action enough room, let prose or names absorb remaining space and define which content moves together. A wider window may warrant a comparison pane or a better image crop. A longer line of prose rarely benefits.

Test just before and after the first collision, including inside a split pane. For an order row, keep ID and status associated when date and action move below. For editorial work, protect reading measure and caption proximity when the image expands. For a campaign, verify that the first crop still communicates the offer and leaves a visible next action.

## Define typography styles

Try one family before pairing fonts. For a second face, compare accents, price alignment and wrapping in the actual languages and weights. Check the fallback with the display font unavailable.

Build the typography scale around body text, headings, labels, values and captions. Coordinate size, weight, spacing, and placement without creating a separate style for every nesting level.

Select type for reading conditions, supported scripts, distinguishable characters, and product character. Check glyph coverage and fallback. Choose the [typeface and fallback](#choose-a-font-for-the-product) deliberately. Data views need distinguishable digits, letters, punctuation, and units.

Adjust font size, line length, line height, weight, and letter spacing together. The same nominal size can look different across fonts. Tight line height can obscure accents. Excessive line height separates related lines. Long lines can be hard to follow, while narrow columns cause frequent wrapping. [Butterick's line-length guidance](https://practicaltypography.com/line-length.html) offers roughly 45 to 90 characters as a starting range for Latin-script body text, not labels, tables, all scripts, or every viewport.

Keep characters distinguishable when adjusting tracking or weight. Do not compress lettering or shrink important text to preserve a decorative composition. Change the wrapping or available space when needed.

Preserve script conventions. Check diacritics, punctuation, numerals, line breaks, and mixed-direction content. Do not apply Latin uppercase, tracking, hyphenation, or left alignment mechanically to another writing system. Keep units near values. Use consistent numeric alignment and suitable tabular figures when comparison benefits. Monospace is not required for every number.

Read real content at its intended size and enlarged. A font sample alone does not show whether product text is readable.

When no type guidance exists, select a small set of matched styles for the actual font, task, script, and platform. For example, [Carbon's type sets](https://www.carbondesignsystem.com/building-blocks/foundations/typography/type-sets) pair 14/20 CSS pixels for productive body text and 16/24 for expressive body text, calibrated with IBM Plex. These are contextual size/line-height examples, not mandatory defaults for another font. [Spectrum's typography guidance](https://spectrum.adobe.com/foundations/typography/typography-system) explains platform and script differences. Use appropriate native text styles and user preferences. Preserve their metrics instead of rounding to the spacing grid.

Give recurring roles recognizable size, weight, and spacing relationships. A local panel heading need not be as large as a page title. Select larger expressive type when the brief supports it. Do not create hierarchy by making every heading huge or every secondary label faint. Visual size and semantic heading level are separate decisions. Check the actual font, adjacent controls, wrapping, and enlargement before repeating the styles.

### Choose a font for the product

Start font selection with brand files, available weights, language coverage and usage rights. For new files, [find free fonts](asset-sources.md#free-fonts) licensed for the intended delivery, including self-hosting or app distribution when needed. Compare plausible faces with the same real title, price, identifier, long label and reading passage as relevant. Judge the letterforms, rhythm, width and tone at the size people will see. Distinguishable numerals can matter more than a dramatic headline. An expressive face can earn its place when the title itself carries identity.

When selecting a new face, render candidates side by side. Try a price such as Rp649.000, a plate such as D 1428 KJ or a long button label in the actual component. For columns, try tabular figures in the text family first. Reserve monospaced type for cases where fixed character widths aid the task or express a specific identity.

Choose a family for each distinct role and a compatible fallback. Test what the browser actually renders on controls as well as headings. Set control typography explicitly or inherit the appropriate project style. If a system stack fits, define its hierarchy, metrics and spacing. Avoid relying on the browser's default font or an unverified font import.

Check [loading and fallback](https://web.dev/articles/font-best-practices) on a slow or unavailable connection. Watch line breaks, clipping and movement of the next action. Load only the scripts, weights and styles the product needs. Use approved local assets for offline work.

### Inspect actual typefaces and variable fonts

Set the reading style first. Compare a heading, two lines of body text, a control, a caption and a dense value at their actual widths. Use a change in weight or space before adding another size. A long heading that pushes the item price out of context may need a smaller step or a different composition. Test the actual fallback and loaded face in both states.

With a [variable font](https://web.dev/articles/variable-fonts), inspect its supported axes and ranges. Test the weights the application requests, including intermediate values. Optical size can change spacing and stroke detail. Check small labels at native size and headings at their largest use. Verify that a selected weight does not shift neighbors or truncate a translated option. Preserve platform text scaling and avoid simulated weights when the family lacks a cut.

## Define color roles and contrast

For button contrast, check the label against its fill and the control against the adjacent surface separately. Inspect focus and hover on the same theme.

Assign roles to content, surfaces, boundaries, actions, selection, status, and identity. Reuse established mappings. Check actual foreground/background pairs, including transparency, imagery, gradients, and relevant states.

Without color guidance, define only needed roles: page/surface, primary/secondary text, border, action and its label, focus, selection, and relevant status pairs. Keep each foreground with its intended background. A label suitable on an action fill may fail on a pale surface. [Material's color-role guidance](https://m3.material.io/styles/color/roles) explains pairing and layering. Select actual colors for identity and verified contrast, not a default brand palette. When focused and selected states coexist, preserve selection while adding a distinguishable focus cue.

Preserve role meaning across themes. Brand, status, selection, and action can share a hue without sharing a treatment. Avoid contradictory meanings and add non-color cues for essential distinctions. Inspect actual foreground/surface pairs after customization in light, dark, selected, focused, hovered, and disabled states. Inverting colors, choosing a token, or reusing a palette does not establish hierarchy or contrast. Keep useful metadata readable rather than making it resemble unavailable content.

Color associations vary with language and context. A hue does not guarantee trust or conversion. Contrast calculations answer a specific question, not every reading, hierarchy, or accessibility question. Use the scoped requirements below.

### Develop a palette by role

Anchor the palette in an existing asset, product material or approved brand color. Decide what needs the strongest attention. For an operational tool, a persistent bright accent on every navigation item can drown out a late shipment. For a gallery, quiet surfaces may leave the artwork to carry color.

When choosing new roles, compare [color systems](design-sources.md#color-systems-and-themes) on one difficult screen. Start from a surface and its text, then add the action, selection and warning only where needed. Try a muted brand color beside the strongest status color. Remove hue temporarily and check whether hierarchy and meaning survive. Restore color and check the actual pairs.

For a new palette, compare alternatives on the same populated screen. Vary where color appears as well as the hue. Try letting the subject carry the color, then giving the primary action or exception more emphasis. Keep the treatment that best directs attention without hiding quieter states.

Test the accent against real product images, a missing image and a contrasting variant. Decide which colors belong to the content and which communicate interface state. Keep selection, urgency and brand expression distinguishable when the same hue appears in all three. Pair color with text, shape or an icon for meaning.

Build the neutral range around adjacent surfaces, boundaries, main text and secondary text. Adjust lightness for distinction and chroma for emphasis. Close hues can unify related groups. Opposing hues can separate roles but cannot replace labels. Test the palette on a populated screen before creating more steps. [Generate candidates](../colors.md#generate-candidates) only for unresolved roles.

For each theme, pair surface, action, selected and error fills with their own foregrounds. Test selected plus focus and hover plus error, then check an image or translucent surface at its least readable point. [Filter tokens](../colors.md#filter-tokens-by-contrast) only against a known background. Inspect rendered composites separately. Retain a brand hue in imagery or accents when it cannot carry small text.

## Choose content density

Keep information visible together when people must compare it. A dense operational table can reduce navigation and memory work. Turning every row into a large card can make comparison harder. An expressive reading page can legitimately need more space and pacing.

Adjust row height, controls, gaps, widths, labels, and emphasis together. Remove redundant decoration before making text smaller. Whitespace should separate, connect, pace, or emphasize. Excessive gaps can break a group or push important context out of view.

Use repeatable relationships with variation where function changes. Equal section heights, alternating left/right blocks, and identical feature groups are not required. Check whether the intended reader can find and compare what matters without avoidable scrolling or memorizing. Minimalism is not a universal quality standard.

## Use borders, shadows, and shape

Use borders, surfaces, shadows, rounding, and layering to communicate grouping, interaction, depth, or identity. Keep treatment consistent with its role. Raising a static paragraph like a movable object can imply a capability it lacks.

Choose the separation needed: spacing can group a continuous task, a boundary can distinguish an object, and elevation can identify an overlapping layer. Do not give every container the same shadow or roundness by default. For nested rounded surfaces, inspect the relationship between outer curve, inset, and inner curve. Independently chosen radii can produce uneven corners. Preserve appropriate native materials or project geometry rather than imposing one radius everywhere.

When a platform uses [native materials](https://developer.apple.com/design/human-interface-guidelines/materials), preserve the distinction between navigation or controls and the content beneath them. Inspect text and icons as light, dark and busy content scrolls behind them. Check reduced transparency where supported. If the backdrop competes with the action, strengthen separation or use an opaque surface. A platform convention does not justify adding decorative glass to content cards.

Apply the [visual defaults](visual-defaults.md#fit-the-brief) before adding effects or decorative containers. Within an approved direction, adjust an effect's strength, area, placement, or contrast when it competes with content. A style need not improve task speed to serve expression or identity.

## Refine visual details

Compare equivalent elements in the same context: role, alignment, spacing, type, boundaries, icon proportions, and state treatment. Repair accidental differences. Preserve intentional variants.

Inspect clipping, collisions, line breaks, truncated conditions, baseline drift, long or missing content, large values, and translated labels. Address unreadable information or misleading hierarchy before low-impact adjustments. Match precision to the deliverable: a discovery sketch does not need production polish.

### Review generic design patterns

Use the [visual examples](visual-defaults.md#review-common-presets) to identify the element, effect and proportionate fix. Distinguish a preference from a usability defect. Even a requested style needs clear hierarchy and readable content. For each repeated container, ask which objects it groups and whether the relation remains clear without the extra frame. Preserve boundaries needed for selection, drag targets or independent actions.

Check priority, proximity, density, and wording before adding styling. Retain meaningful status badges and useful constraints. For claims with an unclear basis, check supplied records before judging them. Flag unverified claims, use honest placeholders, and never invent proof.

For decorative controls or polished happy paths with unresolved states, define relevant actions and states using [Interaction Design](interaction-design.md). Use [Motion Design](motion-design.md) for movement. Label illustrative mockups and prototype limits rather than implying unavailable capabilities.

Try substituting an unrelated product name. If the same claims and priorities still fit, revisit the evidence and task. Leave familiar patterns alone when they serve the task, especially forms and navigation.

For example, reduce a decorative dashboard introduction when it hides urgent comparisons. Allow pricing conditions to wrap rather than clipping them for equal card heights. Preserve a readable asymmetric portfolio while repairing collisions.

## Check the rendered design

Start with the closest shipped component. If a design file is available, match its variant, tokens and content to the implementation. Confirm which source governs any mismatch. For a new direction, state the assumption that most affects the design.

Reuse a project preview or [Storybook interaction](https://storybook.js.org/docs/writing-stories/play-function) when available. Check its args, mocks, theme and viewport against the actual route. A story can show that a menu opens while missing clipping from a parent on the page. Verify the relevant boundary in the app when possible.

Compare task priority with visible emphasis. Blurred or grayscale views can reveal grouping but cannot verify readability or task success.

Separate aesthetic response, predicted usability, and observed outcomes. An attractive interface can still obstruct work. A screenshot reveals its displayed state. Unshown behavior remains unverified. Use [Design Evaluation](design-evaluation.md) when a decision needs a different evaluation method.

### Standards and reading flexibility

For web work targeting [WCAG 2.2](https://www.w3.org/TR/WCAG22/), retain these distinctions:

| Criterion | Level | Requirement and boundary |
| --- | --- | --- |
| 1.4.1 Use of Color | A | Color is not the only visual means of conveying essential information or distinctions |
| 1.4.3 Contrast (Minimum) | AA | Text/images of text normally need 4.5:1. Qualifying large text needs 3:1. Large text is at least 18 point or 14 point bold, or equivalent CJK size. Apply the specified incidental-text and logotype exceptions |
| 1.4.11 Non-text Contrast | AA | Needed control/state information and meaningful graphic parts need 3:1 against adjacent colors, subject to inactive, unmodified user-agent, and essential-presentation exceptions |
| 1.4.4 Resize Text | AA | Except captions and images of text, text can grow to 200% without losing content or functionality |
| 1.4.12 Text Spacing | AA | Preserve content/function when the relevant overrides apply together: line height 1.5 times font size, paragraph spacing 2 times, letter spacing 0.12 times, word spacing 0.16 times, with the language/script exception. These are tolerance conditions, not required authored defaults |
| 1.4.10 Reflow | AA | Preserve information/function without two-dimensional scrolling at 320 CSS-pixel width for vertically scrolling content, or 256 CSS-pixel height for horizontally scrolling content, except parts requiring two-dimensional layout for use or meaning |

Secondary importance is not a contrast exception, and decorative borders are not all subject to non-text contrast. Meaningful reading sequence also needs appropriate programmatic representation under 1.3.2, A. Coordinate actual rendering and semantics with Engineering. Use [Accessibility](accessibility.md) for applicability and broader access checks.
