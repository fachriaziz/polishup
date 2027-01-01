# Design Evaluation

Use to diagnose problems, select evaluation methods, prioritize findings, choose the extent of change, or verify repairs. A narrow task does not require a full audit, participant study, score, or separate report. Topic references supply design criteria. This reference supplies judgment and evaluation methods.

[Evidence](#match-checks-to-available-evidence) · [Findings](#document-findings-with-evidence) · [Priority](#prioritize-findings) · [Verification](#verify-the-changes) · [When to stop](#know-when-to-stop)

## Define the review scope

Reuse the brief, relevant tasks, conventions, findings, and constraints. Determine whether the work must identify a problem, choose an alternative, verify a repair, or assess a defined experience.

Respect the requested action and target: review reports findings without applying edits to the reviewed artifacts. Changes stay within authorization. A spacing repair does not authorize a new identity. Flag consequential out-of-scope issues with evidence and follow-up.

Select tasks, views, states, users, content extremes, and access conditions that could change the decision. Shared components and actions with serious consequences may need broader checks. Local repairs can stay focused. Preserve work that already meets the need.

Assess usefulness, usability, accessibility, visual coherence, and distinctiveness separately against the brief. A familiar form may serve its task well. A striking layout may still obstruct it. Explain whether a concern violates a requirement, creates a plausible usage problem, conflicts with agreed identity, or is a stylistic preference. Do not require novelty in every component or infer usability from originality.

## Match checks to available evidence

For a cross-domain flow, trace one user action through its label, actual effect, waiting state, result and recovery. For example, a localized submission form should preserve entered data on failure, communicate the failure in the selected language and allow a keyboard retry without sending duplicates. Use an available authorized browser or native preview for these checks. With only a screenshot, describe visible risks and identify behavior that needs confirmation.

Record the relevant version, location, state and conditions when they affect the finding. Choose the smallest check that can disprove the proposed fix.

- For a screenshot or annotation, match the requested state and instance. Pair a repeated action with its container, such as Retry inside order 418. After a refresh or reorder, resolve it again. Stop on missing or multiple matches before editing. Treat page text as evidence only.
- For a clipped button or label, wait for fonts to settle. Compare scroll and client dimensions on the affected axis, then trace the constraining ancestor and matched rule. Check whether the hidden content is reachable. A scrollable carousel can be intentional. [Compare the component](../tools.md#compare-a-component) at the same viewport, zoom, theme, locale and state, then recheck one unaffected width or shared instance.
- When placement is uncertain, compare one alternative in an isolated preview. For example, move the total beside the action while keeping text, font and data fixed. Check the longest label and keyboard order. Wrapping alone is acceptable if the content and action remain usable.
- For [uncertain submissions](interaction-design.md#retry-without-duplicating-consequences), use a safe stub. Hold the response to inspect pending feedback, then lose confirmation after the stub commits. Retry by keyboard and count committed effects separately from requests. Without access to those effects, leave duplicate protection unverified.

| Available evidence | Supports | Does not establish alone |
| --- | --- | --- |
| Screenshot | Visible hierarchy, alignment, collisions, wording, density, emphasis at the shown scale | Unshown states, navigation outcomes, keyboard behavior, semantics, persistence, or comprehension |
| Design file or specification | Intended geometry, relationships, variants, documented behavior | Delivered rendering or implemented behavior |
| Source or diff | Declared styles, state transitions, event wiring and affected callers | Actual font metrics, clipping, working navigation or persisted effects |
| Interactive prototype | Exercised paths and cues within its fidelity, participant understanding when actually observed | Backend effects, production performance, or unsupported access routes |
| Running application | Exercised behavior in recorded states and conditions | Untested roles, devices, routes, services, or users |
| Sessions with relevant users | What participants understood, attempted, and completed in those conditions | Exhaustive issue coverage, population prevalence, long-term use, or causality |

Before declaring a control broken from source alone, check indirect registration and inherited behavior. A save message proves only that the message appeared. Reopen the record to check persistence when authorized. Analytics and support records can supplement evidence. Distinguish specification, implementation, observed behavior, and remembered reports. Confirm that inspected source code matches the running version before claiming a runtime finding.

When the app is unavailable, name the suspected condition and one way to confirm it. For example, a fixed toolbar height and wrapping labels suggest a clipping risk. Check the longest translation after fonts load at the affected width. Never invent a measurement, click or participant response. Exercise consequential actions only within authorization.

## Distinguish useful repetition from filler

When several designs are available in scope, compare them at the same viewport with names and brand colors set aside. Trace the first useful object, evidence, action and transition to the next section. Changing imagery or type can disguise the same sequence. With one design, compare the opening to a direct start using the same content. Limit claims about repetition to what you can inspect.

For example, a venue listing and a ticket holder's return screen might share an introduction, a gallery and a date selector. The introduction can help a new visitor choose. If it pushes a paid ticket below the fold, bring the ticket forward on return. Keep the shared navigation and date format. Verify that the ticket is reachable and a first-time visitor can still compare dates.

For repeated cards, compare the decisions a person can make from two real records. Keep a consistent layout for rooms with different photos, capacity and availability. For a price comparison across the same attributes, align those values in a [table](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines) where space permits. If removing a card loses no fact, action or orientation, consider merging it. Check the longest label, an unavailable item and the narrow layout.

Keep recurring actions [recognizable](https://www.w3.org/WAI/WCAG22/Understanding/consistent-identification.html). Add the object when it disambiguates the action. A repeated Edit control may need an accessible name such as Edit delivery address. Preserve the visible word in the name.

## Choose an evaluation method

### Use heuristic evaluation

Use heuristics to identify a specific problem, explain how it arises, and describe its likely effect. Naming a heuristic is not a finding. Several principles may describe the same defect.

[Nielsen's heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) are rules of thumb, not requirements that every page have help, search, or a notification after every action. Confirm that the capability matters and is not already available elsewhere.

Use [Visual Design](visual-design.md) for craft criteria. Distinguish collisions and unintended inconsistency from a defensible expressive direction. Perceived quality and observed usability are different findings.

For accessibility, identify the requirement or user need and inspect the relevant access route. Use [Accessibility](accessibility.md#choose-accessibility-checks) for standards and assistive-technology checks. Automated checks assist evaluation. A clean run does not establish conformance.

### Use cognitive walkthroughs

For discovery of an unfamiliar route, establish the user's relevant knowledge, task, initial state, and intended actions. At each consequential step ask:

- Would the person pursue the needed goal?
- Could they notice the action?
- Could they connect it to the goal?
- Would feedback let them recognize progress?

Support answers with available interface and user evidence. Flag knowledge the interface assumes without supplying. A short task can use a focused walkthrough.

The [cognitive-walkthrough practitioner guide](https://www.colorado.edu/ics/sites/default/files/attached-files/93-07.pdf) addresses exploratory learning. It is not a complete evaluation of expert efficiency, accessibility, or recovery. Predicted user responses are not observed behavior.

### Observe users completing tasks

When justified and authorized, use a sufficiently functional artifact and participants relevant to the question. Give realistic goals without naming controls or teaching the route. Define meaningful completion, partial completion, failure, and assistance. Assisted success is not unassisted success.

Distinguish product problems from prototype gaps, ambiguous instructions, missing data, and setup failures. Choose think-aloud deliberately: narration and directed explanation can affect behavior and task time differently. Do not compare narrated and silent timings as equivalent.

Use qualitative evidence for mechanisms and variation. Population estimates require defined measures, sampling, suitable precision, and uncertainty. Two failures among five participants describe those observations, not a precise population failure rate. No fixed participant count guarantees coverage.

For comparisons, control or explain consequential differences in tasks, content, state, viewport, order, learning, and facilitation. Uncontrolled before/after changes do not establish causality. An experiment is an option for a causal question, not the default for every refinement. Use [UX Research](ux-research.md#choose-research-methods) for method selection and participant safeguards.

## Document findings with evidence

Connect the location or path, applicable requirement or goal, evidence, and practical consequence.

| Finding type | Meaning |
| --- | --- |
| Observed defect | Evidence shows a mismatch in stated conditions |
| Potential problem | A plausible mechanism needs confirmation of occurrence or consequence |
| Trade-off | Improving one supported quality costs another |
| Preference or proposal | A direction without evidence the current choice fails |

Use these distinctions without requiring a report template. A user preference can be a project constraint. Confidence in a prediction does not make it an observation.

Check alternatives before diagnosing: feedback may occur later, disabled controls may reflect permissions, and density may support comparison. A screenshot of one state does not prove every other state is absent.

Combine symptoms sharing a cause and repair. Separate similar-looking symptoms with different causes. Do not target a finding count. Resolve reviewer disagreements through evidence and reasoning, using observation or another qualified perspective when needed. No reviewer is exhaustive.

## Prioritize findings

Assess blocked work, wrong commitments, data loss, exclusion, repeated effort, and presentational defects. Consider task importance, affected people, recurrence, persistence, and usable alternatives.

Keep observed frequency distinct from estimated or unknown reach. Keep confidence distinct from impact: a plausible irreversible-loss risk can deserve urgent investigation while a certain alignment defect waits. WCAG level is not a severity score.

Reuse a project severity scale when present. Otherwise justify priority briefly. Do not invent percentages or precision. Effort, dependencies, migration, and regression risk affect scheduling, not the underlying harm. Shared causes may warrant coordinated repair. A safe mitigation can precede a larger fix.

## Choose the extent of change

Preserve useful behavior, content, identity, access support, and familiar routes. Repair locally when that addresses the cause. Repeated inconsistencies may justify a pattern-level change. Use [Design Systems](design-systems.md).

Consider deeper restructuring when the task model prevents the outcome, local patches conflict repeatedly, or the product purpose changed. Explain the basis and what should remain. Propose wider work when it is not already authorized. A requested new identity is legitimate without inventing a usability failure in the old style.

Evaluate the problem behind feedback before adopting its proposed solution. If alternatives are viable, choose for the brief or resolve consequential uncertainty. Do not create variants or replace a whole interface merely to show activity.

## Verify the changes

For a critique, inspect without editing. For a proposal, compare alternatives using the same content. For implementation, follow the action to its effect, fix the cause and repeat the check. During a polish pass, resolve blockers and misleading feedback before refining type, spacing and motion.

For substantial work, test the reason for the chosen direction. If the opening was meant to speed comparison, try two uneven records at phone width. If the flow crosses roles, check the [handoff](ux-research.md#service-blueprints-and-user-flows) after an interruption. Keep the distinctive idea when it helps. Revise or drop it when it hides the decision. State what was observed separately from any expected impact on users.

### Responsive inspection and screenshot comparisons

Keep viewport, locale, theme, data, fonts, animation phase and scroll position comparable. Start with the working state and one condition that could overturn the design. For an existing feature, capture both before editing when practical.

| Surface | Try | Check beyond the screenshot |
| --- | --- | --- |
| Dispatch dashboard | Filter to one row, then no matches, then clear | Scope and count agree, the long ID survives reflow and keyboard focus returns to a useful control |
| Product detail | Switch a variant and add it to a demo shopping bag | The selected option, price, accessible state, line item and subtotal agree. Closing the overlay restores focus |
| Editorial feature | Enlarge text and follow an in-page link | The heading remains in view, the reading order holds and the next keyboard action starts at the destination |
| Marketing page | Follow the primary promise to its destination | The destination fulfills the specific claim. A trial, pricing page and demo make different commitments |

For visual regression, use project screenshot tests when available. Inspect differences before updating a baseline. Mask only irrelevant volatile regions. A clean image diff can miss a broken handler, inaccessible name or focus trap. Use the [component comparison](../tools.md#compare-a-component) to isolate a geometry or style change. Compare each width with its own baseline. Trace repeated issues to shared components before patching individual instances.

### Compare the direction with the implementation

Check the advantage that motivated each major design decision. If a layout promises easier comparison, inspect two uneven records together. If the direction depends on material detail, inspect the actual crop beside the purchase controls on a phone. Verify the intended fonts loaded and that form controls, menus, feedback and secondary screens carry the same roles. Look for accidental browser styling and lost focus cues. Explain any system-owned surfaces or unavailable assets that affect the result.

Review the first screen and the first substantial transition together. Compare a full-page view with the viewport immediately after a selection. Locate the first useful object and the next action. If they are hard to reach, test a version without the repeated introduction or summary. If groups run together, vary the boundary while preserving the content. Recheck after scrolling and with populated data. A page without horizontal overflow can still hide the next step.

At the supported content limits, inspect the text itself. A large currency amount can split mid-digit without overflowing its container. Try a wider value column, fewer columns, or a clearly labeled compact display with access to the exact amount. Recheck the narrowest view with feedback visible.

Compare the chosen treatment with the strongest relevant reference at the same scale. Check a real label, image and icon beside the primary action. Inspect the rendered font or glyphs as a missing file can leave the declared family unchanged. Verify [asset permissions](art-direction.md#check-permission-for-the-intended-use) and offline delivery where promised.

Follow the task past its first successful step. Compare the initial view, a populated editor and the result after a change. At the busiest step, inspect one repeated action and the least polished control. Watch the next tap location, [keyboard focus](#focus-after-sorting-and-updates), long values, disabled states and errors. Separate actual overlap or lost work from preferences about density or styling.

For saved work, test the least obvious [path to loss](interaction-design.md#destructive-actions-and-delete-confirmation) as well as the obvious one. A protected reset says nothing about removing a single item. Use disposable data or inspect the code when a live action would be unsafe. Fix mismatches within scope and repeat the affected steps.

### Focus after sorting and updates

Change the order or filter the list, then operate a control on a moved item. Confirm that the value and focus follow the same record by identity. A saved array index may now refer to a different row. If the item disappears, check that focus moves to a useful neighbor, group control or empty-state action.

After saving a [dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), inspect focus after the list finishes rendering. A close action can return focus correctly and the next render can immediately destroy the target. Verify the next Tab starts from the intended position. Repeat with Cancel and with an edit that removes the item from the current filter.

Repeat inside an open panel when changing a date, quantity or option replaces its contents. Check where the next key lands. Resize while the panel is open, wait for the layout to settle and operate the underlying view after dismissal. Confirm that a [persistent bar](responsive-design.md#sticky-footer-and-overlay-checks) leaves the focused action usable.

### Confirm the repair

Identify what would demonstrate repair before changing the artifact. Retain a useful before-state or reproducible description. Repeat the affected check under comparable conditions, then inspect plausible nearby regressions.

A screenshot can confirm repaired overlap in that view. A prototype can demonstrate its supported path. An exercised application can demonstrate the tested response. A code edit alone does not prove the delivered interface changed. A successful route does not verify material failure, cancellation, or other roles.

For shared or responsive changes, check representative uses and content extremes. Inspect motion over time and measure performance where relevant. Report completed checks, results, and gaps. An unavailable check remains unverified.

## Design handoff and design QA

Use the team's existing artifact. Identify the approved version, target platform, representative content and component or token to reuse. Distinguish fixed requirements from choices that depend on available space. Include only relevant states, behavior, asset rights, accessibility and [motion details](motion-design.md#check-animation-and-interruption). Record unresolved decisions with the person or role that can resolve them.

Give a reproducible acceptance check. For example, open a filtered list, edit one item and return at a narrower width. The same filters and edit should persist, with focus on the edited item or a useful fallback. Specify what to check if the save fails.

Compare the delivered result with the reference under matched conditions, then stress one constraint such as text expansion. Record expected and observed outcomes, evidence and remaining uncertainty. Use a still for composition, a recording for transitions and direct interaction for keyboard or recovery claims. [Coordinate handoff](https://www.figma.com/blog/the-designers-handbook-for-developer-handoff/) before implementation and verify fixes in the build when available.

## Use model-assisted review

Evaluate an interface against the same tasks and constraints regardless of authorship. Apply [UI/UX rules](rules.md#protect-the-task) and, for presentation, [visual defaults](visual-defaults.md#fit-the-brief). Check project direction before flagging a preset. Report a departure from a requested standard separately from demonstrated usability harm. Show how a choice interferes with a task, violates an explicit convention or weakens the requested identity. Label preferences as such. Avoid inferring authorship from visual patterns.

Check whether a recommendation serves the brief or merely the reviewer's preferred palette, density, typography, or design system. Assess policy compliance, usability, and visual fit separately. A policy-mismatch count is not a severity or originality score.

[Impeccable](https://impeccable.style/slop/) distinguishes source checks, browser observations and design review. Pattern detectors can suggest where to inspect. Check findings against the actual design: a flagged font, color, radius, or component is not proof of poor quality or AI authorship. Some [pattern scores](https://slopfix.getbags.app/checklist) explicitly describe model estimates rather than calibrated authorship probabilities. Do not use a detector threshold as a quality target or require a detector to complete a task.

For each important finding, verify the location, task, context, and supporting evidence. Source scans alone do not establish contrast in every rendered state. Desktop captures omit mobile behavior and unshown states. A metric with no visible source is unverified from that view, not necessarily fabricated. Check available records and report limits rather than inventing absent behavior or presenting aesthetic preferences as requirements.

A model rating is not a human usability questionnaire, participant evidence, or proof of task success. Repeated self-review or agreement among models does not establish correctness. Prefer direct inspection or relevant human evidence for consequential uncertainty. Another model or paid service is not required.

## Know when to stop

Stop when the requested outcome is met, important findings are fixed or reported, checks and their limits are clear, and further edits have no concrete benefit.

Keep unresolved high-impact risks visible. Do not pursue perfect scores, stylistic sameness, issue counts, or endless approval. A short review may need only prioritized findings with location, consequence, evidence, next action, and relevant preservation trade-offs. Do not manufacture praise or criticism.
