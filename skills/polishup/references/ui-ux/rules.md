# UI/UX rules

Identify the primary task, the information people must see together and the cost of a mistake. Work with actual content and existing components. A dense dispatch queue may need aligned rows sorted by urgency. A portfolio may need an expressive image sequence. Preserve the brief, brand, accessibility and unaffected interactions during repairs.

## Protect the task

For shared components or themes, [trace the design system](design-systems.md#reuse-project-conventions) before changing a default. For a reported visual defect, [locate the affected instance](../tools.md#resolve-visual-feedback) before measuring it.

- Give controls recognizable names and real effects. Remove fake shortcuts, decorative inputs, placeholder content and unsupported proof from finished work. Label intentional mockups.
- Distinguish loading, empty, filtered, restricted, failed and stale content where they imply different decisions. Confirm success at the right scope. Preserve input and offer a safe recovery path.
- Keep necessary labels, prices, constraints, focus cues and alternatives visible or accessible when needed. Test relevant states with realistic text, narrow space, keyboard input and reduced motion.

## Interaction and content defaults

For screen creation or decisions about styling, layout, imagery or motion, also apply [visual defaults](visual-defaults.md). A behavior-only fix keeps unrelated presentation. In review, report issues without applying repairs. A styling exception never permits false capabilities or evidence.

| Do not introduce by default | Possible alternatives |
| --- | --- |
| Redundant labels, descriptions, helper text, welcome panels, tips, or AI insight panels added to fill a screen | Keep distinct task information. Preserve accessible labels, necessary constraints, and recovery guidance |
| Modal dialogs for routine navigation or multi-section work without a need for interruption or protected focus | Use a suitable page or in-place controls. Retain a scoped dialog when it supports the task |
| An unchanged starter page with placeholder sections, branding, or asset slots, meaningless dashboard metrics, unwired controls, or shortcut hints with no working action | Build the requested content and behavior. Label genuine prototype limits instead of implying working capabilities |
| A generic assistant sidebar, sparkle action or prompt box replacing a known direct task | Keep common actions directly accessible. Explain what the assistant can change, show a reviewable result and provide recovery |
| A static dashboard dressed as live data with green trend arrows, decorative charts or fabricated timestamps | Label illustrative data. For real comparisons show the period, baseline, units and freshness. An increase can be harmful |
| A sticky action bar or floating widget hiding the last row, keyboard focus or error text | Check the smallest supported viewport with the keyboard open. Keep the final action and focused item reachable |
| A layout tuned to identical demo rows, always-populated lists and perfect images | Try long, missing and uneven content. Check fallback images and the layout before data arrives |

## Check the result

For [visual feedback](../tools.md#resolve-visual-feedback), confirm the intended instance before editing. A screenshot shows visible issues at its displayed size. A missing focus ring in a still image does not establish a keyboard defect. With source only, [trace the frontend action](../code/review.md#trace-a-frontend-action) and identify what needs a running app.

When permitted, inspect the [rendered component](visual-design.md#check-the-rendered-design) and follow the affected action to its destination and back. Stop before a live commitment. Choose relevant checks such as menus near scroll edges, overlay focus, long labels, missing data and actual foreground/background pairs. State what was checked.

Use [visual review](visual-design.md#review-generic-design-patterns), [interaction states](interaction-design.md#define-relevant-states), [evaluation](design-evaluation.md), [Writing rules](../writing/rules.md) for UI text or the [index](index.md) for other decisions.
