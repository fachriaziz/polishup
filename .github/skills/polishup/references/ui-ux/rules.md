# UI/UX rules

Choose the layout for the task and preserve the brand. In a dispatch queue, aligned rows can make overdue requests easier to spot.

## Protect the task

Identify the primary action, the information people need together and the cost of a mistake. Work with actual content and established components. [Locate the instance](../tools.md#resolve-visual-feedback) before changing it. [Trace shared defaults](design-systems.md#reuse-project-conventions) before changing a theme or component.

- Give controls recognizable names and real effects. Keep prices, constraints, focus cues and alternatives available when needed.
- Trace each removal, including a single row or a quantity reaching zero. Use a clear danger treatment for destructive choices. Offer undo that restores the full selection, or [confirm before loss](interaction-design.md#destructive-actions-and-delete-confirmation) if recovery is uncertain or the effect serious. Test cancel or restore and the persisted result with disposable data.
- Distinguish [states](interaction-design.md#define-relevant-states) that require different decisions. Loading, empty, unavailable and failed can look alike. Preserve input and offer recovery only when supported. If another role or service confirms an outcome, [trace the handoff](ux-research.md#service-blueprints-and-user-flows) through interruption and return.
- When examples or schedules are involved, test the [first real record](interaction-design.md#sample-data-and-personal-records) separately from seeded totals and check [time constraints](interaction-design.md#booking-dates-and-time-slots) at commitment. Verify the next action after a panel opens or an edit replaces the original row.
- Check [platform and input](responsive-design.md#adaptive-layout-across-platforms) when choosing navigation or adapting to a device, [text direction](responsive-design.md#right-to-left-layout) for bidirectional content and [onboarding](interaction-design.md#onboarding-and-permission-denial) for first use or denied access. For animated feedback, apply [motion checks](motion-design.md#choose-motion-checks). For tactile cues, check [haptics](audio-and-video.md#haptic-feedback).
- Preserve unrelated presentation during behavior fixes.
- Verify the affected route and recovery when permitted. Try relevant constraints such as narrow space, long labels, keyboard input and reduced motion. A screenshot shows one state and cannot establish keyboard behavior. With source alone, [trace the action](../code/review.md#trace-a-frontend-action) and identify what remains unverified.
- Match visible changes to accessible names or status and the actual result. Check that “Bag (2)” conveys the count once.
- Build the real action when supported. If delivery stops locally, offer a useful local result and [name that outcome](../writing/product-copy.md#prototype-copy-and-local-actions). Disclose meaningful limits before users rely on them. Never invent a successful transaction or infer product attributes from a name or picture.

### Interaction and content defaults

Run these anti-slop checks for every UI/UX task, including reviews and behavior-only changes. Identify the intended result and a plausible failure. Reject defaults that obscure the decision, misrepresent the result or add needless work. For visual decisions, apply [local checks](visual-defaults.md#check-a-local-visual-detail) to one isolated detail or [full checks](visual-defaults.md#review-common-presets) otherwise. A style request overrides only the matching preference.

| Do not introduce by default | Possible alternatives |
| --- | --- |
| Redundant labels, descriptions, helper text, welcome panels, tips, or AI insight panels added to fill a screen | Keep distinct task information. Preserve accessible labels, necessary constraints, and recovery guidance |
| Modal dialogs for routine navigation or multi-section work without a need for interruption or protected focus | Use a suitable page or in-place controls. Retain a scoped dialog when it supports the task |
| An unchanged starter page with placeholder sections, branding, or asset slots, meaningless dashboard metrics, unwired controls, or shortcut hints with no working action | Build the requested content and behavior. Label genuine prototype limits instead of implying working capabilities |
| A generic assistant sidebar, sparkle action or prompt box replacing a known direct task | Keep common actions directly accessible. Explain [what the assistant can change](interaction-design.md#ai-interaction-and-user-control), show a reviewable result and provide recovery |
| A static dashboard dressed as live data with green trend arrows, decorative charts or fabricated timestamps | Label illustrative data. For real comparisons show the period, baseline, units and freshness. An increase can be harmful |
| A sticky action bar or floating widget hiding the last row, keyboard focus or error text | Check the smallest supported viewport with the keyboard open. Keep the final action and focused item reachable |
| A layout fits perfect demo rows, then [shifts under the pointer](performance.md#prevent-disruptive-layout-shifts) as fonts, images or data arrive | Try late, missing and uneven content. Check fallbacks and reserve space. Verify the intended target and keyboard focus survive the update |
| Repeated actions sound identical without the row in view, or a validation error has no link to its field | Inspect [accessible names and relationships](accessibility.md#specify-accessible-structure-and-labels). Keep the visible action in its name. Check that a keyboard user can locate the error, correct it and complete the task |
| One choice dominates while a fee, refusal or exit is buried. A countdown resets on reload | Compare the full cost and effort of accepting, declining and reversing the decision. Surface terms before commitment. Remove [unsupported urgency and deceptive choices](design-ethics.md#identify-deceptive-patterns) |
| A routine action collects unrelated details or forces an account without explaining why | Remove fields that do not change the result. Show required information at the step that needs it and explain sensitive requests |
| A fluent confirmation hides a failed write, duplicate submission or lost selection | Test the actual state after retry, Back or reload with safe data. Preserve the draft and describe the confirmed outcome |

#### Check the result

When permitted, inspect the [rendered component](visual-design.md#check-the-rendered-design) and follow the affected action to its destination and back. Stop before a live commitment. Choose relevant checks such as menus near scroll edges, overlay focus, long labels, missing data and actual foreground/background pairs. Compare the observed result with the promised one. In create or refine mode, fix in-scope failures and repeat the affected steps. In review mode, report the evidence and remedy without editing. Distinguish tested behavior, source-only findings and unverified states.

Use [visual review](visual-design.md#review-generic-design-patterns), [interaction states](interaction-design.md#define-relevant-states), [evaluation](design-evaluation.md), [handoff](design-evaluation.md#design-handoff-and-design-qa), [Writing rules](../writing/rules.md#required) for UI text or the [index](index.md) for other decisions.
