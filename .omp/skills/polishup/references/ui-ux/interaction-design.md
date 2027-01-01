# Interaction Design

Use for controls, action scope, states, validation, feedback, recovery, and interruptions. [Performance](performance.md) develops waiting and delivery. [Information Architecture](information-architecture.md) develops destinations and task sequence.

## Contents

- [Actions and consequences](#define-actions-and-consequences), [controls](#make-controls-recognizable), and [priority](#set-action-priority)
- [States](#define-relevant-states) and [feedback](#give-accurate-feedback)
- [Onboarding](#onboarding-and-permission-denial) and [AI assistance](#ai-interaction-and-user-control)
- [Validation](#prevent-errors-and-validate-input) and [recovery](#provide-useful-recovery)
- [Safe retries](#retry-without-duplicating-consequences) and [cancel, undo, and compensation](#distinguish-cancel-undo-and-compensation)
- [Notifications and confirmations](#choose-notifications-and-confirmations), [destructive actions](#destructive-actions-and-delete-confirmation), [background work](#keep-complex-and-background-work-understandable)
- [Behavior checks](#check-interaction-behavior) and [accessibility requirements](#accessibility-requirements-and-pattern-guidance)

## Onboarding and permission denial

Start with the first useful outcome. Let people attempt the task with the minimum required setup. Explain unfamiliar actions where they occur. Keep optional tours skippable and accessible later. Check [onboarding](https://developer.android.com/design/ui/mobile/guides/patterns/onboarding) from a fresh start, a deep link and a returning session.

Request [access](design-ethics.md#explain-permissions-and-data-use) when the capability is needed. If location access is denied, offer a manual search where supported. If access is indispensable, explain the blocked step, preserve work and show how to proceed without an automatic prompt loop. Test refusal, later revocation, account changes and return after setup.

Follow the first success through repeat use, interruption and exit. Resume the right draft for the right account. A reminder should reopen the relevant item and handle stale or missing content. Make optional reminders easy to stop. Check what remains after sign-out or cancellation.

## AI interaction and user control

Identify what assistance adds to the existing task and keep a direct path when possible. Explain what context is used, what the system can change and which outputs need review. Distinguish a suggestion, a partial response, an approved action and a confirmed result. Avoid unsupported confidence scores.

Before a consequential action, show the target, scope and changes. Respect existing authorization. Let people inspect, edit, dismiss or stop where supported. Explain any work that continues. Preserve manual edits across retries and make it possible to [correct a bad result](https://learn.microsoft.com/en-us/agents/design-guidelines/human-centered-design) without starting over.

Test a plausible wrong suggestion, a stale source and an interrupted action. If a draft was generated but delivery failed, keep the draft and show the delivery state. Check for duplicates before resending. Never treat generated prose as evidence of an external effect.

## Define actions and consequences

For actions with important consequences, define the purpose, affected items, availability, when the action takes effect, and how completion is confirmed. Distinguish selecting, previewing, applying, saving, submitting, and publishing. Immediate settings, saved drafts, and external actions need different feedback.

Make scope clear before commitment: one record, a workspace, selected items, or all matching results. An accepted request may still be running. Transfer can finish before processing. Local saving can precede synchronization. Say when the outcome is unknown.

## Make controls recognizable

Match labels, shape, placement, and state to the actual behavior. A clickable-looking surface must offer the expected action. Map controls to the correct target. A row control must not silently affect another row or a shared setting.

| Decision | Starting choice | Check |
| --- | --- | --- |
| Navigate | Link or established navigation control | Predictable destination |
| Execute | Button or established action control | Clear target and consequence |
| Choose one option | Radio group or single-selection picker | Visible comparison versus space and hidden choices |
| Choose independent options | Checkboxes or multi-selection | Selection remains separate from execution. Mixed states are accurate |
| Change a setting | Switch or established two-state control | Current state and save timing, accurate rollback after failure |
| Find a value in a large/changing set | Searchable selection | Recognizable values without exact internal names |
| Set a quantity | Direct entry, stepper, or range control | Precision, limits, units, and usable alternatives |
| Manipulate directly | Dragging or gestures when useful | Discoverability, scope, accidental activation, and alternatives |

Keep focus, hover, selection, and commitment distinct. Do not make required actions available only through hover, hidden gestures, or shortcuts. Retain discoverable paths while adding accelerators for experienced users when useful. A cue being noticed does not establish that its meaning is understood.

### Set action priority

Use the project's supported button hierarchy to distinguish the main action from supporting or routine actions. A toolbar or repeated record list may need low-emphasis controls rather than a prominent button for every action. Communicate destructive consequences without making every destructive option the dominant action. [Carbon's button guidance](https://www.carbondesignsystem.com/building-blocks/core/components/button/guidelines) explains emphasis and variants. Its secondary-button semantics, placement, and action counts are system conventions, not universal rules.

Keep equivalent actions predictably labeled and sized within their context. Use a label that states the actual outcome. Let it wrap or choose a supported layout when necessary rather than removing essential meaning. Add an icon only when it improves recognition. A different input mode, density, or task importance can justify a supported size or emphasis variation.

Use concise labels that distinguish actions in their visible and accessible context. A conventional label such as Continue can work when the next step is clear. Replace generic wording when distinct destinations or consequences are otherwise unclear. Keep helper text for constraints, formats, prerequisites, or recovery, and remove text that only repeats the label. Preserve needed labels and accessible descriptions. Use [Writing](../writing/index.md) for substantive wording or tone decisions.

## Define relevant states

Choose the distinctions relevant to this task. States can coexist. Refreshing one panel need not replace the entire screen with loading.

| Situation | Communicate |
| --- | --- |
| Initial loading | What is being prepared and what remains available |
| Refresh | Existing usable content, update scope, and freshness |
| Empty collection | Why no items exist and a relevant permitted next action |
| No results | Query or filters and a way to broaden them |
| Queued/running/waiting | Actual stage and useful available actions |
| Confirmed success | What completed, at which scope |
| Failure/invalid input | Affected work, retained input, and useful correction or recovery |
| Partial outcome | Completed, failed, pending, or skipped items separately |
| Disabled/read-only | Unavailable capability and a useful reason or prerequisite |
| Permission/session problem | Access or authentication issue and a permitted next step |
| Offline/unsynchronized | Local, cached, queued, and unconfirmed work |
| Stale/conflicting content | What changed and how to review or resolve it |

Unloaded content is not empty. A filtered result describes only that subset. Keep useful read-only data visible where authorized. A lost connection leaves transaction status uncertain until reconciled.

For a [handoff](ux-research.md#service-blueprints-and-user-flows), separate the request, acceptance and completed result. For example, a return can be approved while a refund is still pending. Show the amount, destination and expected update only when confirmed. Let people find the same record after leaving. [Baymard's research on account self-service](https://baymard.com/research-articles/accounts-and-self-service-ux-research-2026) covers tracking and returns. Verify local policies separately.

Keep the affected region local. If one panel fails, preserve usable neighbors. When a filter returns no matches, leave the filter visible and easy to change. Distinguish denied access from an empty collection without revealing protected records. See [Carbon empty states](https://www.carbondesignsystem.com/building-blocks/core/patterns/empty-states) and [state-specific copy](../writing/product-copy.md#name-the-action-and-its-consequence).

## Give accurate feedback

Acknowledge meaningful input promptly. Distinguish receipt, pending work, and completion. Keep safe unaffected content usable. Scope blocking to the actual dependency, and preserve selection and context during updates.

Make feedback available through relevant access modes, not only color, sound, animation, or a transient visual change. Associate messages with their task. Do not repeatedly move focus or announce every small update.

An optimistic update shows the expected result before server confirmation. Use it for low-risk, reversible actions only when failure can be handled. Define pending feedback, rollback, retained input, and an explanation. If two edits overlap, failure of the first must not restore a snapshot over the second. Reconcile affected records and filtered lists. Prefer confirmed updates when predicting the server result would duplicate complex policy. See [concurrent optimistic updates](https://tkdodo.eu/blog/concurrent-optimistic-updates-in-react-query). Wait for confirmation when a false success could mislead an important decision. Progress measurement and waiting patterns belong in [Performance](performance.md).

## Prevent errors and validate input

Start with the decisions the form asks people to make. [Baymard's checkout research](https://baymard.com/blog/checkout-flow-average-form-fields) supports reducing unnecessary fields before compressing steps. In a delivery flow, keep the address until pickup actually replaces shipping. Reconfirm any change in price or delivery time. For several errors on one page, consider the [W3C guidance on listing errors](https://www.w3.org/WAI/tutorials/forms/notifications/) with matching inline messages and links to the affected fields. A single local edit may need only its own error and correction.

Expose important requirements before commitment. Distinguish required input, accept legitimate formats, and preserve meaningful names or identifiers when normalizing presentation.

Keep a field's purpose recognizable after entry. Prefer a persistent visible label. When context makes it redundant, retain an appropriate programmatic name. A placeholder alone is not a dependable label. Keep necessary units, formats, and help available rather than disappearing with input. [WAI's labeling guidance](https://www.w3.org/WAI/tutorials/forms/labels/) explains the distinction between visible context and accessible naming. Group related fields and keep labels clearly associated with their controls. Choose widths for expected content without forcing users to guess missing information.

Validate the earliest reliable fact. [Apple](https://developer.apple.com/design/human-interface-guidelines/entering-data) encourages timely feedback. [Baymard's checkout research](https://baymard.com/research-articles/inline-form-validation) shows the cost of premature errors.

- On first entry, show constraints before typing. A partial date can still become valid. Wait for a meaningful completion signal such as leaving the field or trying to continue.
- After an error, clear it as soon as the correction is verifiable. Recheck dependent fields together. A remote check belongs to the submitted value. Ignore obsolete responses and distinguish pending, unavailable and rejected.
- On submission, recheck the complete input at the trusted boundary. A valid field can still conflict with another field or a changed record.

For inline editing, distinguish leaving a field from committing a change. Blurring a long draft to consult another panel should not silently publish or discard it. Provide explicit Save and Cancel when the consequence is unclear. See [Atlassian inline edit](https://atlassian.design/patterns/inline-edit).

Place correctable errors near their controls. A summary can help locate multiple errors but does not replace local explanation. Preserve valid entries and useful focus. Explain what a positive check proves: valid syntax does not establish deliverability, authorization, or successful payment.

### Booking dates and time slots

For a future visit or pickup, test a past date, an earlier time today, the last valid slot and a closed day in the service's time zone. Check the end time where duration matters. A field can accept a valid date that the service cannot use. Keep historical entry available in tasks that need it.

Recheck availability and cutoffs when committing or exporting. On changes, invalidate stale selections and downloads, explain what changed and retain unrelated input. Distinguish a venue being open from a specific event being available. A saved personal plan does not reserve capacity.

### Sample data and personal records

Use an empty state or keep demo data in a separate preview. A badge alone cannot prevent examples from changing personal results. Keep sample rows out of live balances, counts, reminders, filters and exports. If a sandbox intentionally mixes examples with edits, make that scope explicit and keep it separate from the live workspace.

Test the transition from a fresh start to one real record using disposable local data. Predict the totals from that record alone. Save, reload, edit and remove it. Check the list, summary, detail and any export against the same scope. An intentionally empty list should stay empty after reload. Never discard existing records based on guessed sample names.

## Provide useful recovery

Explain what is affected, what remains intact, and the useful next action. A service failure, expired session, forbidden action, invalid entry, and edit conflict need different recovery. Avoid unsupported causes, blame, or recovery-time promises.

Offer an action that can change the situation: correct input, reauthenticate, request access, inspect newer information, safely retry, or use an alternative/support route. A specialist may need diagnostic detail, but an opaque code is not the entire explanation.

### Retry without duplicating consequences

For an unconfirmed consequential request, provide a way to check or reconcile its status before another commitment. Check payment status after a timeout before allowing a retry. A missing confirmation can hide a successful charge. Test both outcomes to avoid a duplicate payment. [Safe-retry guidance](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) explains the underlying uncertainty. Verify [duplicate protection and conflict handling](../code/correctness.md#retries-and-concurrent-edits) before promising a safe retry.

When automatic retries are supported, limit them, show waiting status, prevent overlapping submissions, and offer a stop or next action where feasible. Choose retry timing for the service. Disabling a button alone cannot guarantee that an action runs only once.

### Distinguish cancel, undo, and compensation

- **Cancel:** request that unfinished work stop. It may arrive too late or leave completed portions.
- **Undo:** reverse a supported prior change within a defined scope and availability.
- **Compensation:** counter an effect with another action, such as a refund. It may take time or not restore every consequence.

Closing a dialog or dismissing a notice need not stop a job. Keep cancellation pending until confirmed. If completion came first, explain the outcome and remaining choices.

Undo must restore the relevant state, not just remove a message. Consider shared edits and dependencies. A fleeting toast may not provide sufficient time or a durable recovery route for the task.

## Choose notifications and confirmations

Choose placement, persistence, and interruption by urgency, context, required action, and the cost of being missed.

| Need | Starting response |
| --- | --- |
| Correct local input | Nearby accessible guidance |
| Understand an ongoing condition | Persistent contextual status |
| Receive a routine result | Evident state change or nonblocking acknowledgment |
| Act later | Retrievable notification or status |
| Decide before safely proceeding | Focused blocking interaction when justified |

Choose persistence by the cost of missing the message. [Material snackbars](https://m3.material.io/components/snackbar/overview) can remain until action. [Fluent toasts](https://fluent2.microsoft.design/components/web/react/core/toast/usage/) can track ongoing work but reserve critical information for a more appropriate surface. A saved preference may need only its new visible state. An interrupted upload needs a recoverable queue even after the notice closes.

Group repetitive low-priority notices without hiding distinct important events. After dismissal, keep unresolved conditions discoverable where needed. Clear obsolete notices when the condition resolves. Keep any required action reachable beyond a transient toast. [Fluent message bars](https://fluent2.microsoft.design/components/web/react/core/messagebar/usage) illustrate the distinction between hiding a notice and resolving its cause.

Use a modal for a focused task or decision that justifies blocking the current view. Frequent work, long comparisons, or tasks needing background context may fit an inline region, panel, or page better. Scrolling alone does not make a modal wrong. [Carbon's modal guidance](https://www.carbondesignsystem.com/building-blocks/core/components/modal/guidelines) illustrates task and sizing choices. Preserve focus, dismissal, return context, and access under the chosen pattern.

### Destructive actions and delete confirmation

Trace each destructive action to the moment data changes. Deleting one saved record, clearing a collection, replacing a draft and removing access can have different consequences even on the same screen. An editor with a Delete button is not itself a confirmation dialog.

| Consequence | Protection | Verify |
| --- | --- | --- |
| A reversible local choice | Apply it directly and show the new state | Reversing it restores the previous value |
| Recoverable removal | Offer an accessible undo or a discoverable restore path. Explain any expiry | Restore the item, its relationships and derived values. A notice alone cannot undo deletion |
| Irreversible loss, uncertain recovery or a serious effect on others | Before committing, identify the object, scope, consequences and whether recovery is possible. Use a specific action label and a clear cancel path | Cancel leaves the original intact. Confirm applies once to the reviewed scope |

Choose protection proportional to the cost of a mistake. [Google Drive](https://support.google.com/drive/answer/2375102?hl=en) distinguishes moving to trash from permanent deletion. Check the actual product's recovery guarantees. Avoid repeated prompts for routine edits.

For cart removal, test an item with a nondefault quantity or configuration. Reopening the catalog and rebuilding the choice is not undo. Restore the item, options, quantity and recalculated total together. If that cannot be guaranteed, offer a specific inline confirmation with a safe cancel path. Check the last row and any alternate route through quantity controls.

Use a [danger button](https://www.carbondesignsystem.com/building-blocks/core/components/button/guidelines) for destructive choices. A lower-emphasis danger color, often red, can distinguish a row action from routine edits. Reserve stronger emphasis for the final destructive commitment. Pair color with explicit wording and a visible focus cue. Keep destructive actions away from repeated taps.

For a [confirmation dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), direct initial focus to a safe choice for hard-to-reverse actions. Prevent an accidental Enter or second tap from accepting the destructive choice. Keep dismissal safe before commitment. If an editor is already open, consider an inline review step that preserves the draft.

Use disposable data. Test cancel, confirm or undo, then reopen or reload if persistence is promised. Check related results, remaining focus and failure feedback. For example, removing one entry can change a shared total. Verify that cancellation preserves both and restoration recalculates the total. See [error prevention](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html) for the scope of the accessibility requirement.

## Keep complex and background work understandable

Expose outcomes needed for decisions without reproducing every internal step. If work continues away from the view, provide a way to return to status and results. Clarify the effect of leaving, closing, canceling, and retrying.

Make bulk-selection scope explicit, including selections beyond the visible page or changing search results. Recheck important eligibility before commitment. A refresh must not silently broaden selection.

For example, "7 updated, 2 failed, 1 still running" describes a partial outcome when those counts are known. Identify affected items and allow retry or correction of that subset when supported. Do not repeat completed external actions.

Distinguish local edits, queued changes, remote confirmation, and conflicts. Promise persistence through closing or reauthentication only when supported. Reconnection can reveal changed data or permissions. It is not permission to replay everything.

## Check interaction behavior

Exercise relevant alternatives: corrected input, repeated activation, delay, lost confirmation, denied access, partial completion, cancellation, and return. Check recognition, predictable scope, accepted versus completed work, recovery, and retained focus/input. A small control does not require every scenario.

Use actual behavior and relevant input/access modes when available. A screenshot cannot establish keyboard operation, live announcements, persistence, or recovery. For broader method choices use [Design Evaluation](design-evaluation.md).

### Accessibility requirements and pattern guidance

For web work targeting [WCAG 2.2](https://www.w3.org/TR/WCAG22/):

| Criterion | Level | Boundary |
| --- | --- | --- |
| 2.1.1 Keyboard | A | Keyboard-operable functionality, except functions inherently dependent on movement paths rather than endpoints |
| 2.5.7 Dragging Movements | AA | Single-pointer alternative without dragging, except essential dragging or unmodified user-agent functionality. Keyboard alone is insufficient for this criterion |
| 3.3.1 Error Identification, 3.3.3 Error Suggestion | A, AA | Describe automatically detected input errors in text. Give known correction suggestions unless they jeopardize security or purpose |
| 3.3.4 Error Prevention (Legal, Financial, Data) | AA | For legal/financial commitments, stored user-controllable data changes/deletions, and user test-response submissions, supply reversibility, input checking/correction, or review/confirmation/correction. A modal is unnecessary for routine saves |
| 4.1.2 Name, Role, Value | A | Programmatically available control identity, state, value, and changes |
| 4.1.3 Status Messages | AA | Relevant status messages in markup can be presented by assistive technology without receiving focus. Not every update must be announced |

For a [modal dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), contain keyboard interaction and provide an accessible exit. Consider focusing the heading for long structured content or the least destructive action for an irreversible choice. On close, return to the trigger when appropriate. If deleting a row removed it, move to a logical neighbor or the empty-state action. APG describes a pattern, not a conformance verdict. Delivered semantics and support require actual checks. Use [Accessibility](accessibility.md) for wider barriers and conformance scope.
