# Motion Design

Use to decide whether movement helps, choose its treatment, or evaluate an effect. [Interaction Design](interaction-design.md) defines action and state meaning. Motion defines how the change is presented.

[Motion checks](#choose-motion-checks) · [Timing](#set-timing-and-response) · [Easing](#choose-easing-and-motion-behavior) · [Scrolling](#keep-scroll-driven-motion-usable) · [Reduced motion](#provide-reduced-motion-alternatives) · [Interruption](#check-animation-and-interruption)

## Choose motion checks

Name the trigger, what changes, what stays recognizable and when the result becomes usable. Prefer a direct change for repeated work when it communicates as well. Preserve purposeful expression. For an open direction, [research the visual language](art-direction.md#research-visual-references) and inspect a [working sequence](design-sources.md#app-flows-and-motion) beyond the supplied examples. A still can establish composition alone.

Follow the relevant path. For [timing](#set-timing-and-response), evaluate input response and total delay. For controls, check [microinteractions](#microinteractions-and-ui-feedback). For [direct manipulation](#keep-gestures-and-repeated-input-responsive), reverse the input. For navigation, check [transitions](#page-transitions-and-gesture-navigation). For scroll effects, check [scroll control](#keep-scroll-driven-motion-usable). For a shared system, check [motion tokens](#motion-tokens). For authored sequences, [storyboard the message](graphic-design.md#motion-graphics-and-storyboards).

Verify the result at normal speed and with [reduced motion](#provide-reduced-motion-alternatives) where applicable. For interactive changes, [interrupt the effect](#check-animation-and-interruption) and check the actual state, focus and next action. For linear media, inspect playback, legibility and the final frame. Report anything the available evidence cannot show.

## Microinteractions and UI feedback

Trace input, acknowledgment, pending work and the [confirmed result or recovery](interaction-design.md#give-accurate-feedback). A press can acknowledge contact. A saved indicator needs evidence of a save. Keep focus, hover, press and persistent selection distinguishable without motion. Coordinate any [sound](audio-and-video.md#use-sound-cues-deliberately) or [haptic feedback](audio-and-video.md#haptic-feedback) with the same event.

Open a panel, close it mid-entry, then reopen it immediately. Continue from the visible position. Make focus and input follow the active layer. An old exit callback must never hide the reopened panel, trap focus or leave an invisible layer intercepting taps. Check the same path with transitions disabled.

For overlapping reads, match results to the current request. For writes, [reconcile the real outcome](interaction-design.md#retry-without-duplicating-consequences) before announcing success or retrying. A reversed animation cannot recall a submitted order.

## Page transitions and gesture navigation

Decide whether this is a peer change, a deeper level or a temporary layer. Use the platform's navigation behavior where available. Carry a recognizable anchor into detail only when both views represent the same item. Return to the originating selection and position if still valid. If it disappeared, choose a nearby logical focus target.

Test preview, cancellation and completion separately. During a back gesture, reveal the actual destination without discarding the current draft. Cancel partway and verify selection, scroll, focus and history. Complete once and check that only one destination opens. Repeat with the platform's Back action. Avoid competing edge targets as in [Android predictive back](https://developer.android.com/design/ui/mobile/guides/patterns/predictive-back).

## Motion tokens

Group repeated behavior by purpose, such as entering a layer, dismissing it or moving an item. Reuse a matching project token. For a shared pattern, specify properties, duration or spring parameters, easing, interruption and reduced behavior together. Test a short and a long journey before sharing values. A one-off adjustment rarely needs a new token.

Compare [Atlassian's semantic categories](https://atlassian.design/foundations/motion/applying-motion) with [Fluent's motion guidance](https://fluent2.microsoft.design/motion) for the same behavior. Choose timing in context. Keep [response time](#set-timing-and-response) separate from the duration of the effect.

## Define the purpose of motion

Identify what people should notice, understand, control, or experience. Feedback, orientation, explanation, attention, and expression are valid purposes. Match the effect to frequency of use and context.

Use local feedback to acknowledge input without implying success. Movement can show a change of location. Repeated decorative effects can interrupt routine work. Compare static changes, short transitions, or longer sequences only when useful. Apply the [checks for decorative motion](visual-defaults.md#review-common-presets) before adding new effects. Retain useful feedback and approved motion patterns.

[Carbon's motion guidance](https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview) illustrates productive and expressive roles. Its exact values are system choices. Attracting attention does not prove that users understand an action or can find it again.

## Define animation states

Identify meaningful start, intermediate, and end states. Determine what persists and what must remain understandable without the effect. Keep identity through useful labels, grouping, anchors, and spatial relationships.

| Relationship | Possible treatment | Check |
| --- | --- | --- |
| Local state change | Restrained response | Neighboring controls remain stable |
| Appearance/disappearance | Direct change or opacity | Spatial information is not needed or lost |
| Move between meaningful locations | Trackable path | Source and destination remain clear |
| Expand/contract | Reveal containment | Preserve readable content and a useful anchor |
| Navigate | Contextual transition | Do not imply a false hierarchy or direction |
| Explain a process | Reveal one step at a time | Important intermediate relationships can be inspected |

Do not morph unrelated objects into false equivalence. Scaling text or controls can distort them. Fading can remove needed continuity. Choose for the relationship, not physical realism. If exact before/after comparison matters, keep values, annotations, a trail, replay, or another persistent view.

## Set timing and response

For a filter change, acknowledge the new selection immediately. Keep pending results distinct from confirmed matches. Interrupt a transition with a second choice and check that the latest selection, count and focus agree. Under reduced motion, keep the same feedback without relying on travel or a delayed reveal. A short animation cannot make a stale response correct.

Check when input is acknowledged, how the effect develops, and when the next action is available. Shortening duration does not fix delayed acknowledgment. A smooth animation can still block work.

Reuse suitable project animation patterns. Adjust timing for distance, affected area, complexity, repetition, user control, and information to understand. Neither distance alone nor one fixed duration suits every effect.

Inspect cumulative delay: many short effects can become a long wait. Do not hold ready content or controls behind decorative timing. A small stagger can clarify order, but should not delay required acknowledgment.

For complex explanations, allow pause, revisit, or inspection when needed. Simplify or retain comparison information instead of merely slowing everything.

## Choose easing and motion behavior

Easing controls progression over time.

| Behavior | Starting consideration | Risk |
| --- | --- | --- |
| Arrive and settle | Deceleration | Long tail obscures readiness |
| Leave | Acceleration when tracking is unnecessary | Recoverable nearby content may need continuity |
| Begin and end in view | Balanced acceleration/deceleration | Slow start delays visible response |
| Represent constant rate or timing | Linear progression | Expressive easing changes the meaning |
| Gesture release or changing target | Dynamics from current position and useful velocity | Excessive bounce or settling interferes with work |

Spring-based motion can redirect an object from its current position and velocity. It is not always better or more accessible. Bouncing may suit playful expression but misrepresent a precise value. Coordinate related effects without forcing identical timing.

Commitment and cancellation must not depend on a decorative effect completing. Engineering must preserve correct state if motion stops, changes, or is reduced.

## Coordinate animation sequences

Group movement that represents one change. Stage changes when their order helps understanding. Preserve useful anchors and coherent layers. Avoid unnecessary crossing paths, occlusion, and competing effects.

Use staggering for meaningful order or suitable expression. Check total arrival time, especially the last item. Do not serially reveal every row in a large work list or hide important text behind a parent animation.

Keep content intended to be available usable if an entrance effect or its JavaScript fails, or motion is reduced. Do not make essential information or actions depend on a reveal completing. Preserve intentionally hidden states such as closed menus and dialogs. This is not a requirement to expose every state at once.

Persistent context can reduce the need to remember a disappearing state. Evaluate tracking, understanding, pacing, and expression separately. A more elaborate sequence does not automatically explain more.

## Keep gestures and repeated input responsive

During dragging or other direct manipulation, keep movement tied to the input. When the user changes direction, continue from the visible position instead of restarting a preset animation.

For drag and drop, show the source, valid destinations and proposed position. Cancel outside a valid target and restore the original order and focus. Check keyboard use and a [single-pointer alternative](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) such as selecting an item and then its destination when dragging is nonessential. A keyboard shortcut alone cannot serve touch users.

Handle immediate reversal, repeated input, changing targets, resizing, late content, and return from background. Avoid queues of obsolete effects and finishing at stale coordinates. Show current state instead of replaying irrelevant missed animation.

Preserve positional continuity and useful velocity. A deliberate snap can clarify a boundary better than continuous but misleading motion.

Early press feedback need not commit the action on press. Reversing a panel animation is not cancellation of a job or undo of a transaction. Respect [Interaction's recovery definitions](interaction-design.md#distinguish-cancel-undo-and-compensation). Do not make hover, focus, selection, or repeated touch/keyboard use depend on watching a moving target.

## Keep scroll-driven motion usable

Distinguish entry-triggered transitions, scroll-coupled movement, and media on an independent timeline. Make what advances and what pauses predictable.

Keep meaningful text, controls, and progress reachable through forward/backward movement, fast scrolling, keyboard navigation, deep links, and return visits. Pinned visuals should stay related to the current explanation without trapping normal navigation.

Do not require an exact scroll position to reveal essential information. Provide a usable static or reduced route if effects do not run. Do not present a looping video as scroll-controlled. Use [Audio & Video](audio-and-video.md) when independent playback matters.

Use an expressive scroll treatment when it serves the brief and remains controllable. Avoid adding it by default to every landing page.

## Provide reduced-motion alternatives

Identify meaning and possible difficulty: spatial movement, zoom, parallax, oscillation, peripheral effects, or essential information available only during motion.

Choose a direct state change, reduced displacement, restrained opacity, persistent highlight, or static sequence according to the need. A fade, shorter effect, or fewer frames is not automatically comfortable or equivalent.

Honor relevant system and supported preferences before large effects begin. If preference changes during use, settle into an accurate state without replaying the effect. Describe the alternative's behavior rather than only requesting reduced motion.

Keep functional updates and feedback available when animation is disabled or interrupted. A hidden panel must not remain operable as open. Revealed controls must become usable appropriately. Essential state must not rely solely on an animation-completion event.

Use [Accessibility's sensory criteria](accessibility.md#plan-motion-and-media-alternatives) for motion, auto-updating content, and flashes. They have different scopes and levels. Reduced motion does not establish flash safety.

## Check animation performance

Check initial response, smooth rendering, and task completion separately. Large animated areas, simultaneous effects, complex styling, and unnecessary layers can slow rendering. Simplify where useful while preserving needed feedback.

Inspect actual content, input, relevant hardware, and concurrent work when available. Use existing profiling to investigate a demonstrated issue. No library, property whitelist, or universal frame rate is required.

A recording can hide or introduce frame problems. Smooth playback does not establish input latency or another device's behavior. Use [Performance](performance.md) for broader waiting and delivery metrics.

## Check animation and interruption

Inspect start, intermediate, and final states at normal speed. Slow playback can diagnose paths or overlaps, but clarity only in slow motion does not establish normal-speed usability.

Exercise relevant reversal, rapid input, resize/content change, and reduced/no-motion conditions. Check content availability, state, operability, and the next action. A screenshot cannot establish timing or interruption.

For a narrow repair, check the effect and affected neighbors. For claims of improved understanding or discovery, use suitable task evidence when warranted. When documenting motion, state the trigger, states, movement, timing, interruption behavior, and reduced-motion alternative. Use [Design Evaluation](design-evaluation.md) for diagnosis and evidence limits.
