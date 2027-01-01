# Design Systems

Use to choose components, keep repeated design decisions consistent, or decide what shared structure a project needs. Tokens, component libraries, and a complete design system are optional.

[Reuse or extend](#reuse-combine-extend-or-create) · [States](#define-component-structure-and-states) · [Themes](#coordinate-themes-and-density) · [Tokens](#decide-when-to-use-tokens)

## Reuse project conventions

Start at the rendered instance. Follow its import to the component and the winning style to the theme entry point. Compare the nearest story or approved design with the version in use. A local override can be intentional. Identify what governs the requested change before editing a shared default.

- Existing labels, action placement, saving behavior, selection, feedback, and navigation.
- Available components, supported states, content limits, platform variants, and gaps.
- Deliberate adaptations versus defects, drift, and migration differences.

Preserve useful conventions and repair known barriers. A token names a shared design value. A component combines structure, behavior, and states. A pattern combines elements for a task. Check suitability and accessibility in use. These distinctions do not require a fixed project taxonomy.

For a color mismatch, trace the semantic role through its aliases in the affected theme and state. Use [nearby tokens](../colors.md#find-nearby-tokens) to find candidates, then [check the actual pair](../colors.md#check-existing-roles). Two roles can match in light mode and diverge in dark mode. Keep the role that expresses the intended behavior.

When comparing alternatives, vary one design decision with the same content, state and viewport. Use [component measurements](../tools.md#compare-a-component) for fit and spacing. Check focus and behavior on the actual route before recommending a shared change.

## Choose components by task

Before choosing a component, identify the user's decision, affected items, when the action takes effect, comparison needs, required information, recovery, and input methods.

A visual match is insufficient if it changes single to multiple selection, commits unexpectedly, or cannot express a needed state. Inspect compositions too: a row containing a link and menu must distinguish their targets. Making the entire card clickable does not resolve conflicting actions.

Names vary between systems. Menus, pickers, tabs, and segmented choices can look similar while having different purposes and keyboard expectations. Use [Interaction Design](interaction-design.md#make-controls-recognizable) for detailed control selection.

## Component research and selection

For a new flow, name the decision that matters most and where people might get stuck. Start with the closest working project pattern. For a narrow repair, keep it if it meets the need. For a new or unresolved pattern, compare [component references](design-sources.md#components-and-feedback) and [patterns for that task](design-sources.md#components-by-task). Check the [platform kit](design-sources.md#ui-kits-and-design-resources) when matching a system.

1. Inspect the same decision in a comparable shipped product and a working component example when accessible. Look past the landing page. Check what opens, what stays in view, what commits and where focus returns. If access is limited, distinguish observed behavior from documentation or inference.
2. Compare [control patterns](#choose-a-control-pattern) with the real choices and least convenient state. A few frequent filters may work better in view. A long list may need search. An occasional edit can open in place while a multi-step change may need room to review. Pick the simplest option that preserves context and recovery.
3. Default to [custom styling](#style-custom-components) across the interaction. Reuse accessible controls and preserve useful platform behavior. Match the surrounding product in every state, including secondary surfaces and feedback. A reference library need not become a dependency.
4. Exercise a representative control and a less obvious one in the rendered flow. Use pointer, keyboard and touch where available. Inspect the [state changes](#active-states-and-selection), including the open or selected result. Fix mismatches and repeat. Mention the influential example and decision briefly for new work.

## Style custom components

Custom UI styling starts with a complete interaction. Design custom controls, content and containers as a group. Compare the main view, its controls and the view they reveal at actual size. Align typography, spacing, surfaces, [icons](art-direction.md#icon-selection) and feedback by role. Replace mismatched browser or library defaults. Reuse components that already fit.

Follow only the relevant detail.

| Decision | Check |
| --- | --- |
| Orientation | [Navigation](information-architecture.md#choose-navigation-by-scope-and-movement), current location and return path |
| Browsing and comparison | [Grouping](visual-design.md#group-related-elements), density, row targets and [filters](#choose-a-control-pattern) |
| Input and selection | [Fields](#native-components-and-form-controls), [pickers](#dropdown-styling-and-native-select-controls), validation and persistence |
| Revealing details | [Disclosure](#disclosure-collapse-and-accordion), [panel placement](responsive-design.md#handle-orientation-and-obstructions) and focus return |
| Actions | [Priority](#design-buttons-by-action-priority), [icon labels](#icon-only-buttons) and [feedback](#button-states-and-feedback) |
| Changing content | [States](#active-states-and-selection), [recovery](interaction-design.md#provide-useful-recovery) and [focus after updates](design-evaluation.md#focus-after-sorting-and-updates) |

## Native components and form controls

Custom-style the field, label, value and indicator as one unit. Start with semantic controls. Prefer a tested accessible project component when the interaction needs more control than the platform offers. Verify keyboard, touch and form behavior before replacing a working control.

| Control | Adapt to the product | Preserve and test |
| --- | --- | --- |
| Text and number fields | Align labels and values. Reserve room for units, clear actions and errors | Editing, input mode, paste, autofill, validation and text scaling |
| [Select or dropdown](#dropdown-styling-and-native-select-controls) | Design the closed trigger and, where supported, the open list. Make the longest choice readable | Selection, cancellation, keyboard search, form values and mobile picker |
| Date and time | Match the surrounding field and keep a clear format hint where needed | Use the platform picker when it serves the task. Check locale, limits and manual entry before replacing it |
| [Checkbox or radio group](https://www.w3.org/WAI/tutorials/forms/grouping/) | Group the choices and make each label clickable. Try an accent color first, or a styled option row with an explicit indicator | Group name, single versus multiple selection, focus, mixed and disabled states, high contrast and keyboard behavior |

Avoid blanket resets. Keep platform-owned surfaces when they improve input or accessibility. [Fluent](https://fluent2.microsoft.design/components/web/react/core/dropdown/usage) discusses mobile picker trade-offs.

## Disclosure, collapse and accordion

A collapsible panel works well for optional detail attached to one object. Use an accordion for a related group of sections. Keep essentials visible. If a short description is the main reason to compare items, try showing it directly. Allow multiple sections to stay open when comparison matters.

- Design the summary row, indicator, divider, inset and expanded text together. Use one aligned chevron or plus/minus pair over semantic `details` and `summary` where suitable. Hide the default marker only when a replacement works. Keep the icon decorative and the row operable.
- Make the closed and expanded states distinguishable without hover or color alone. Test a wrapped label, a long panel, visible keyboard focus, Space and Enter. Ensure expansion keeps the trigger in reach, avoids covering the next item and leaves collapsed content out of the tab order. Preserve the indicator with reduced motion.
- For a custom [disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/), keep the trigger's expanded state synchronized with panel visibility. For an [accordion](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/), associate each heading button with its panel. Give repeated triggers an identifiable context. Avoid duplicating native keyboard handlers.

## Design buttons by action priority

Match button design to the action hierarchy. Give equally valid choices equal emphasis. Compare [Fluent examples](https://fluent2.microsoft.design/components/web/react/core/button/usage) in context. Keep [destructive actions](interaction-design.md#destructive-actions-and-delete-confirmation) away from routine ones.

Try the longest label with its icon and shortcut. Match baseline, optical weight and side padding. Drop optional hints before shrinking targets. Keep visible wording in the [accessible name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html).

## Icon-only buttons

An icon button needs a recognizable action and a localized accessible name. Keep text for ambiguous, infrequent or risky actions. A calendar could mean availability, history or a new event. Use a link for navigation. Hide decorative icons from assistive technology and announce a changing count once. Check [symbol choice](https://atlassian.design/components/icon/usage), [direction](art-direction.md#arrow-icons-and-checkmarks) and touch target independently.

## Button states and feedback

Make the action clear before [hover](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/hover). Run the [state checks](#active-states-and-selection), including pending feedback and failure. Repeat the action after the label changes or a neighbor appears. Keep the target stable and explain any unavailable action.

## Active states and selection

Match each active state to the control's role. A selected state persists after release while keyboard focus can move elsewhere. Test the sequence on the same control, including when more than one cue is present.

| Interaction | Visible check | Behavior to verify |
| --- | --- | --- |
| Hover, then hold | The hover state clarifies the hit area. The pressed state acknowledges contact without moving the target | Release outside to cancel a standard button press. Touch can complete the task without hover |
| Release, then move away | A momentary action returns to rest or shows its outcome. A chosen filter keeps a shape, check or other persistent cue | The result matches the displayed choice. Use toggle semantics only for a genuine toggle |
| Hover a neighbor, then Tab | The original selection remains apparent while focus moves independently | Enter or Space works as appropriate. The focus outline survives selection, clipping and forced colors |
| Navigate or scroll | A current destination stays distinct from a hovered link | Verify the route, deep link and Back. For tracked sections, test the last section even when it cannot reach the top edge |
| Expand, dismiss or disable | The indicator and visible content agree. An unavailable action never looks ready on hover | Confirm focus and the next available action after dismissal |

Use [Carbon button states](https://carbondesignsystem.com/components/button/style/) to compare press and hover. Distinguish [the current item](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA26) from a [toggle](https://www.w3.org/WAI/ARIA/apg/patterns/button/). Use [focus and selection](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/) for composite controls. Scope hover to the actual action so a noninteractive row or card never promises a click.

## Dropdown styling and native select controls

Identify the decision first. A sort order changes the view. A status field can edit a record. Keep the current value, scope and consequence legible. Make a separate save step clear if changes are pending.

1. Try visible choices for a short frequent decision when space permits. For a single value from a list, use a styled select or an established project picker. Use a tested [combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) when people need to search.
2. Inspect the closed field beside adjacent controls. Reserve space at the inline end for one indicator. Make a replacement arrow ignore pointer events and restore a visible indicator in forced colors. Verify that the entire field opens the picker.
3. Open the picker. Check current choice, option spacing, long labels, scrolling, cancellation and focus return. Verify touch, keyboard and disabled behavior. If the platform draws the popup, record what you could inspect. Use [customizable selects](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Customizable_select) only with a working fallback. Preserve form submission, accessible naming and keyboard behavior.

## Choose a control pattern

| Need | Approach | Verify |
| --- | --- | --- |
| One choice among visible variants | Style [grouped radio controls and labels](https://www.w3.org/WAI/tutorials/forms/grouping/) as product-specific options | Selected, focused and unavailable are distinct. Keep names, grouping, arrow keys and form submission |
| A short list, date picker or file input | Style the field, label, indicator and feedback. Keep the supported picker when it handles input well | Test the actual browser, mobile input and fallback. Some popup surfaces belong to the OS |
| Search through many choices | Prefer a tested project control. Use a [combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) if filtering is needed | Check typing, arrow navigation, selection, Escape, empty results, focus and accessible state |
| Status filter | To filter status, compare a visible group of mutually exclusive choices with a styled picker. Use a menu for commands | Verify which records and totals are affected. Keep the current value obvious after focus moves and provide a way to clear the filter |
| Quantity stepper | Pair an editable number or readable count with named increment and decrement actions | Test the last unit. If decrement now removes the row, signal the change visibly and [protect the removal](interaction-design.md#destructive-actions-and-delete-confirmation). Verify limits and the updated total |
| Optional detail | Compare always-visible copy with a [disclosure or accordion](#disclosure-collapse-and-accordion) | Check the expanded item, alignment, return path and neighboring items |
| High-frequency action or filter | Tune type, hit area, visible state and icon spacing to the surrounding work | Check touch, keyboard, pending and failure states. Move focus away and check that selection remains clear without color or shadow, including in forced colors |

Use [appearance](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/appearance) selectively. If replacing a drawn indicator, supply its visible states and test [forced colors](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors). Preserve platform overrides and [control semantics](accessibility.md#choose-control-semantics). Avoid rebuilding keyboard behavior for a cosmetic detail. If the brief requires control over a system-owned surface, explain the trade-off and verify any replacement on the target platform.

## Reuse, combine, extend, or create

| Situation | Starting response | Trade-off |
| --- | --- | --- |
| Existing component supports the task and states | Reuse its suitable configuration | Repair relevant defects instead of copying them |
| Several existing elements can express the relationship | Compose them | Check nested actions, focus, and duplicate feedback |
| Same role needs a bounded variation | Supported variant or scoped adaptation | Avoid options whose combinations obscure intent |
| Task needs different behavior or structure | Appropriate local solution using useful foundations | Specify access, states, content, and maintenance |
| Recurring gap has coherent needs across uses | Consider a shared component or pattern | Account for compatibility and affected consumers |
| Difference is temporary or migration-specific | Keep it explicit and bounded | Prevent accidental reuse as the new convention |

Do not stretch a component through complex exceptions merely to claim reuse. A valid one-off need does not require several future consumers. Recurring shapes do not necessarily share behavior.

Share components when repeated needs, stable behavior, change cost, and maintenance justify it. Avoid fixed reuse counts, percentage-fit rules, or generalizing every duplicate.

## Define component structure and states

For a new or materially adapted component, clarify in existing annotations or documentation:

- Purpose, boundaries, required and optional content.
- Behavior, commitment, input, focus, and feedback.
- Relevant available, focused, selected, loading, error, empty, disabled, and read-only states.
- Meaningful variants with selection cues, such as emphasis, density, size, or orientation.
- Long, missing, translated, and growing content.
- Required capabilities and limits of the supplied artifact.

States may coexist: selected content can remain focused or visible while loading. Cover plausible combinations and consequential transitions, not every mathematical combination.

Smaller does not necessarily mean less important. Disabled differs from read-only. Loading is not merely a color. If a variant changes semantics or commitment, specify that difference. Removing a visible label affects discovery and accessible naming, even if an icon fits better.

## Maintain component consistency

Compare the same role across screens: identification, action scope, state, feedback, and recovery should remain predictable. Compare different roles that look alike too: selecting, saving, navigating, and making a destructive commitment may need distinguishable treatment.

Keep useful vocabulary and ordering. Consistency does not require identical coordinates or workflow steps. Adapt platform behavior where appropriate while retaining concepts and identity. A native-looking control should not contradict familiar native behavior.

Ask whether differences follow role, content, context, locale, platform, or intentional identity. Investigate unexplained differences before standardizing them.

## Coordinate themes and density

Reuse supported themes and settings. Check real text, surface, border, icon, and state combinations. Palette replacement or inversion does not establish contrast or hierarchy.

For shared themes, trace a [color role](design-sources.md#color-systems-and-themes) from its value through the semantic token to the rendered state. Try a selected row with keyboard focus and an invalid field. Verify that selection, focus and the error remain separately recognizable. If a shared token changes, check an unaffected consumer in every supported theme before widening the fix.

Compact density can support comparison, but must preserve readable content and usable targets. Responsive and multilingual variants should retain operations and meaning while adapting presentation. Use [Visual Design](visual-design.md) and [Responsive Design](responsive-design.md) for those decisions.

Distinguish supported customization from unknown local overrides. A shared-role change may affect many screens. A local defect does not automatically justify changing the global default. Inspect relevant combinations of themes, states, content, and access settings rather than an exhaustive theoretical matrix.

## Decide when to use tokens

Tokens can coordinate recurring values, role-based themes, cross-tool exchange, and maintenance. Use existing tokens by intended role, not because today's color or size matches. Equal values can represent different roles and legitimately diverge later.

For example, a muted label and a disabled action might share a gray today. Keep the label legible when the disabled style changes. [Atlassian's token guidance](https://atlassian.design/foundations/tokens/design-tokens/) illustrates role-based selection. Its naming scheme is local to that system.

Without tokens, use consistent project values or variables as needed. Add shared names when they resolve ambiguity or repeated work. Do not introduce a large palette, several alias layers, or a pipeline without a concrete need.

For exchange between tools, consult the [Design Tokens Community Group (DTCG) reports](https://www.designtokens.org/technical-reports/) and verify actual tool support. The 2025.10 reports are Final Community Group Reports, not W3C Standards. An exchange format does not determine usability or a universal naming scheme. Matching names do not prove synchronized roles or values.

## Choose and adapt system guidance

Start with the installed system and its actual version. For a new direction, compare the relevant [design system references](design-sources.md#design-system-references) with current guidance for the target product and platform. For a small fix, consult external guidance only for unresolved questions. Match the platform, input, content density, language, component states and maintenance model. Check for deprecated variants, previews and feature flags before relying on an example.

A product can provide evidence about a workflow while its design system answers a different question about implementation. Decide separately whether to reuse a component, adapt a principle or leave the existing convention alone. A documented component is not evidence of how the public product currently looks. Avoid introducing a dependency for a visual resemblance.

Check related choices together: type with control height and padding, density with readability and target size, foreground colors with backgrounds, and layout with input, reading direction, and platform behavior. Keep equivalent roles consistent within comparable contexts. Borrow principles and supported relationships without copying a source's whole identity, token names, or every house rule. Follow existing names and semantics when using an actual implementation rather than pretending renamed resources behave differently.

For a small project, establish only the needed spacing and type roles, semantic color pairs, control emphasis and states, and consistent borders, corner radii, and elevation. Use [Visual Design's spacing guidance](visual-design.md#choose-a-spacing-scale) only when no suitable convention exists. No token package, complete library, or named-system selection process is required. Inspect representative real content, a form/control, relevant failure or focus states, and a constrained layout before repeating the choices. Record consequential choices in existing project notes when useful.

Keep source scope beside consequential examples: a calibrated font pair, native target size, or system-specific variant is not a universal standard. Make a justified adaptation when needed without claiming it was prescribed or validated by a source.

A small site may need consistent controls. A growing product may justify shared components. A multi-product organization may need broader stewardship. A design kit and a code library are separate adoption decisions.

Change established projects at a scope preserving usable consistency. Identify affected uses, incompatibilities, and transition needs when changing shared decisions. Do not silently mix incompatible versions or report planned migration as complete. A brief note can suffice. Avoid governance and release machinery for a one-page task.

## Design system generation and design-to-code checks

Build or reconcile the smallest complete example of the interaction that will repeat. A search field, results and clear action expose spacing, hierarchy, input, feedback and recovery better than a tray of swatches. Check a second instance before promoting a one-off choice to a shared rule.

1. Trace a real instance from design role to component, variant, token or local value, computed result and behavior. Check the owning theme and platform. Resolve discrepancies against the intended contract before copying either side.
2. For a new system, choose the smallest set of surface/text pairs, type roles, group gaps, target sizes and emphasis levels needed for that example. Use the existing project's units. Separate stable meaning from theme values where it prevents drift.
3. Test the transitions that could lose work. A filtered list keeps its query when it returns no matches. Clearing it restores scope and leaves focus on a usable control. A failed refresh may keep stale data with an explicit status. Neither should resemble an empty account.
4. Compare design and implementation at the same viewport, content, locale, theme and state. Inspect baselines, wrapping, crop, icon alignment, focus and the hit area. Trace a mismatch to the role, theme, wrapper or specific instance. Recheck another consumer and the opposite state after a shared change.

For example, if a selected row disappears into the background in dark mode, inspect the selected surface and foreground as a pair. A global accent change can also affect links and charts. Repair the faulty mapping and test the row with keyboard focus. Record new conventions in the project's existing source of truth only when requested or needed for reuse.

## Check consistency across uses

Check affected components with realistic content and relevant states:

- Does the component fit the task, scope, and commitment?
- Are similar roles predictable and intentional differences understandable?
- Do content, locale, theme, input, and access variations remain usable?
- Does the actual implementation support the designed variant and behavior?
- Does shared complexity solve a real need?

Static comparison can reveal visual drift, but cannot establish keyboard operation, semantics, recovery, or compatibility. Inspect rendered behavior when available. A reputable library does not guarantee that the resulting interface is usable or accessible.

For example, reconciling immediate-save versus explicit-Save behavior may matter more than matching colors. A design-kit variant unavailable in code needs a supported adaptation or scoped extension, not a claim that it has been delivered.

Coordinate content meaning with [Writing](../writing/index.md) and implementation structure and dependencies with [Code](../code/index.md).
