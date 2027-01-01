# Responsive Design

Use when space, content, language, orientation, or input changes can affect usability. Reuse [Visual Design](visual-design.md) for hierarchy and [Interaction Design](interaction-design.md) for control behavior.

[Breakpoints](#choose-content-based-breakpoints) · [Variable content](#handle-variable-text-and-data) · [Zoom](#support-text-resizing-and-zoom) · [Input methods](#support-different-input-methods) · [Preserving work](#preserve-work-during-layout-changes)

## Adaptive layout across platforms

Choose by available space, posture, input and task. Verify conventions for the actual platform. A tablet in a narrow window can need the same single pane as a mobile app. A touch screen can also have a keyboard and pointer.

| Context | Decision to test |
| --- | --- |
| Phone, tablet or foldable | Keep the primary action reachable with the keyboard open. Avoid placing a task across a hinge. Respect system gestures and [Back behavior](motion-design.md#page-transitions-and-gesture-navigation) |
| Desktop app or resizable workspace | Check split views, window resizing, focus order, shortcuts and a discoverable pointer path. Preserve selection when panes collapse |
| TV or remote | Show a single clear [focus position](https://developer.android.com/design/ui/tv/guides/styles/focus-system). Traverse rows, overlays and Back with directional keys alone |
| Wearable | On a [watch](https://developer.android.com/design/ui/wear/guides/foundations/design-principles), prioritize a glance and a short action. Check what remains visible when the screen wakes |
| Shared kiosk | Test reach, timeout warning, the chance to continue and clearing personal data between sessions |
| Spatial interface | Keep essential content comfortably in view. Check [comfort](https://developer.apple.com/design/human-interface-guidelines/immersive-experiences), alternative input and an easy return to a stable view |

Test a real change mid-task. Open a record, edit it, narrow the window and expand it again. Check the same record, draft, selection, focus and Back destination against [adaptive quality guidance](https://developer.android.com/docs/quality-guidelines/adaptive-app-quality/tier-2). Distinguish an emulator check from evidence on physical hardware.

## Right to left layout

Set the base direction from the language and content. Use logical start and end. Mirror directional navigation and reading sequences where expected. Preserve the meaning of logos, physical directions, numbers and media controls. Check conventions for the target locale before reversing a chart or timeline.

Test a translated row containing a name, an order ID, currency and punctuation. [Isolate mixed-direction runs](https://www.w3.org/International/questions/qa-html-dir) where necessary. Verify truncation, alignment, caret movement, copying and focus order. Compare the original values after [localization](../writing/multilingual-writing.md#preserve-values-and-delivery-requirements).

## Identify changing conditions

Identify what varies: the available region, task, content, language, enlargement, input, orientation, obstructions, and concurrent work. A desktop can have a narrow split window. A large touch device can use a keyboard. Do not infer exclusive capabilities from a device label.

Choose mobile-first, desktop-first, or another starting point from actual use and constraints. Keep required work available across supported conditions rather than shrinking one ideal mockup.

## Choose a responsive layout

Use fluid sizing, wrapping, stacking, or a different arrangement of panels as the content requires. In a mobile checkout, keep the total and payment action reachable when a long error expands or the keyboard opens.

| Constraint | Possible response | Preserve |
| --- | --- | --- |
| Structure still works at another size | Expand/contract within useful limits | Reading, targets, and proportions |
| Adjacent groups become too narrow | Wrap, stack, or reallocate space | Meaningful order and associations |
| List and detail no longer fit | Show the active pane with a clear route to the other | Selected item, filters, list position, and draft |
| Secondary controls compete with work | Use a recognizable panel or alternative presentation | Discoverability, active restrictions, and required functions |
| Comparison needs two dimensions | Bounded scrolling or a useful alternate view | Row/column relationships, labels, and actions |
| Extra room becomes available | Expose useful context or constrain content | Task priority. No obligation to fill space |

Compare costs: a filter panel can hide restrictions, and cards can make row comparison harder. Preserve semantic groups instead of rearranging visual fragments independently. Reading and focus order need appropriate implementation.

Use [Art Direction](art-direction.md#check-cropping-and-placement) when a crop changes meaning, and [Data Visualization](data-visualization.md) for representation-specific decisions. Technically fitting a chart or screenshot does not make it readable.

## Choose content-based breakpoints

Inspect actual regions through widths and heights. Change presentation where content collides, essential text clips, panes become unusable, or a useful relationship can be restored. A component can be narrow inside a wide window.

Reuse project breakpoints when suitable. Prefer flexible wrapping or a better constraint over adding a new threshold for every mismatch. [Responsive-design guidance](https://web.dev/articles/responsive-web-design-basics) supports content-led transitions.

Check sizes below, above, and between breakpoints, including resizing during work. Prevent layouts from repeatedly switching back and forth. Record important rules, such as stacking editor and preview when either becomes unreadable while preserving the draft and access to the preview.

## Preserve navigation context

Adapt the presentation of navigation to space, destinations, movement frequency, and platform expectations. Keep taxonomy, recognizable destinations, current location, selected state, and routes to important work.

For [list-detail layouts](https://developer.android.com/develop/adaptive-apps/guides/list-detail), decide whether Back moves through previously opened records or returns to the list. In a two-pane layout the list may already be visible. Verify that Back produces a meaningful change, including after a deep link with no prior selection.

Test a round trip. Select a filtered record, narrow the window while editing, then expand it. Keep the active record and draft, restore list context and verify Back returns to the intended place without adding spurious history entries. With no selection, a narrow view can start on the list. See [Material canonical layouts](https://m3.material.io/foundations/layout/canonical-layouts) and [Android adaptive behavior](https://developer.android.com/develop/adaptive-apps/guides/canonical-layouts).

Consider open menus, dialogs, and panels during transition. Keep them usable or deliberately change presentation. If their trigger disappears, use a visible counterpart or logical focus continuation instead of resetting focus to the page start.

## Handle variable text and data

Use representative extremes: long names, localized dates/numbers, error messages, identifiers, unusual units, valid zero/negative values, and late content.

- Allow wrapping or growth when content must be read. Preserve labels and control associations.
- Truncate only when omitted content is not essential now and its full value remains available through a usable route, including touch and keyboard.
- Preserve accurate inspection/copying of long identifiers. Do not alter their contents to fit.
- Distinguish empty, missing, partial, and large datasets. Missing is not zero.
- Keep late content from moving an active target or losing task context.

Adjust the layout before shortening a translation in ways that change its meaning. Check supported scripts, glyphs, line breaks, direction, and local formatting using [Multilingual Writing](../writing/multilingual-writing.md). Text expansion tests can expose layout failures but do not verify a translation.

## Support text resizing and zoom

Text enlargement, zoom, and spacing overrides are separate conditions. Let content grow and reflow while keeping essential controls and relationships usable. Reconsider fixed heights and persistent headers/footers. Do not force zooming out.

Use [Visual Design's scoped requirements](visual-design.md#standards-and-reading-flexibility): text resizing to 200%, combined spacing overrides, and reflow have different conditions and exceptions. For vertical content, the 320 CSS-pixel reflow condition corresponds to a 1280 CSS-pixel starting viewport at 400% zoom. Horizontal content uses the corresponding 256 CSS-pixel height condition.

An essential two-dimensional table or map can qualify for a scoped exception, not exemption of the surrounding page or all text cells. Keep necessary comparison relationships while other content reflows.

## Support different input methods

Provide usable routes through supported touch, pointer, keyboard, and relevant assistive modes. Input can change during one task. Focus, hover, selection, and activation are different states.

Keep essential information and actions available without hover. Additional hover/focus content subject to WCAG 1.4.13, AA, must be dismissible, hoverable, and persistent under its exceptions. Keep the pointer route between trigger and revealed content usable.

Check target area and spacing at actual scale. An icon's visual size need not equal its hit area, but hit areas must not overlap ambiguously. CSS pixels, physical pixels, points, and density-independent units are not interchangeable.

Choose target dimensions for supported input and the actual component or platform. As contextual examples, [Material's density guidance](https://m3.material.io/foundations/layout/grids-spacing/density) uses a 48 by 48 CSS-pixel default target. [Android guidance](https://developer.android.com/guide/topics/ui/accessibility/apps) recommends 48 by 48 dp for touch. [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/accessibility) lists a 44 by 44 pt iOS/iPadOS default separately from smaller minimum values. These are different contexts and units, not one required dimension for every control. A visual icon can remain smaller than its target. Preserve readable text when adjusting density, and inspect target separation, reach, and accidental activation. Dense pointer work and touch use may need different treatments while meeting applicable requirements.

Under [WCAG 2.2](https://www.w3.org/TR/WCAG22/), 2.5.8 Target Size (Minimum), AA, specifies 24 by 24 CSS pixels with spacing, equivalent-control, inline, user-agent, and essential-presentation exceptions. It is a minimum, not an ideal size for all tasks. 2.5.6 Concurrent Input Mechanisms is AAA, with essential, security, and user-setting exceptions. It does not mandate every imaginable input.

Use [Interaction's accessibility guidance](interaction-design.md#accessibility-requirements-and-pattern-guidance) for keyboard and dragging alternatives. Actual semantics and operation require delivered checks.

## Handle orientation and obstructions

Keep essential content clear of relevant cutouts, hinge gaps, persistent overlays, and keyboards. A decorative background can extend into space that important controls cannot.

Inspect short windows and keyboard-open states. Maintain access to the active field, instructions/errors, and next action. Allow scrolling, reduce nonessential persistent chrome, or change presentation when a sticky bar or modal consumes the view.

Use actual platform obstruction behavior, not a universal fixed inset. Under WCAG, 1.3.4 Orientation, AA, permits restriction only when essential. 2.4.11 Focus Not Obscured (Minimum), AA, addresses focused components not entirely hidden by author-created content, with its notes. It does not guarantee full visibility or specify operating-system keyboard behavior.

### Sticky footer and overlay checks

Trigger the state that reveals the bar. Scroll through the middle and end of the content, then Tab and Shift+Tab across its edge. Check the focus ring, label and pointer target together. Extra padding at the end alone can still leave a focused control behind the bar mid-list.

Prefer a separate layout row when space permits. Otherwise account for the actual bar height, wrapping and safe area in the scroll container. Verify focus scrolling after the bar changes height. If it still covers actions in short windows, let it return to the normal flow.

## Preserve work during layout changes

Preserve relevant item, values, selections, filters, step, expanded regions, pending work, and reading context within supported limits. Restore the relevant item or section rather than exact pixel coordinates.

Respect persistence, privacy, authorization, and expiry constraints. Engineering must establish actual behavior. Fitting content into another region is not personalization: reordering tasks based on inferred preferences requires a separate justified decision.

## Check responsive behavior

For web layouts, [check reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) at the applicable equivalent size, including 320 CSS pixels wide for vertically scrolling content. Try a middle width between the design comps. Compare ordinary and unbroken text. If a long identifier displaces the action, check the track minimum, the text item's minimum width and its [wrapping rules](../tools.md#compare-a-component) before hiding overflow. Limit two-dimensional scrolling to content that genuinely requires it.

For a clipped mobile button, check the label and the containing row at the failing width and just above it. For a screenshot-derived layout, vary one real constraint at a time. Try a width between the supplied views, a fallback font, a long translated label or a different supported browser. Watch for a scaled desktop canvas, clipped text hidden by overflow rules and absolute positions tied to one viewport. Adapt the offending group at its actual constraint. Preserve intentional canvases, maps and technical diagrams with appropriate scaling or navigation.

Exercise useful extremes and transitions: narrow/short regions, enlargement, long or localized text, input changes, open overlays, missing or partial content, and return to a previous size. Combine conditions where they could expose a failure, without a full device matrix for every edit.

For example, rotate while editing a selected record and verify the draft and return path. Compare a table before replacing it with stacked cards. Inspect a long translated label in a narrow keyboard-open form.

A static design can specify rules and reveal geometry problems. Resizing or emulation cannot reproduce every device, browser, input method, or assistive setup. Mark untested focus, operation, saved work, and obstruction behavior as unverified.
