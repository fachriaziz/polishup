# Adaptive workflow

Use [open scope](#resolve-open-scope) for a broad request, [product coordination](#coordinate-a-product-change) for coupled decisions and [handoff](#share-work-and-verify-the-result) for independent contributors. A self-contained task can go straight to its domain checks.

## Resolve open scope

For “make this better”, inspect the supplied artifact and the intended user action. In an existing product, sample the current flow and the nearest working example. Check brand, content, system components, architecture and data contracts only where they bear on the problem. A screenshot can establish clipping. It cannot establish the cause of a failed save.

Prioritize a blocked action, misleading promise or irreversible loss over cosmetic preferences. If one safe improvement clearly fits the request, make it and preserve the rest. If the request is for critique, report the issue instead. If the artifact itself is missing, ask for the target. If plausible directions have materially different outcomes, explain the trade-off, recommend one and ask about the unresolved choice. Continue independent work. Avoid a questionnaire or a speculative rebuild.

For mixed permissions, set the boundary per deliverable. “Review the handler and rewrite only its message” allows a diagnosis and a message edit. A timeout after submission can leave the result unknown. Avoid promises of failure, success or safe retry without evidence. If wording alone cannot fix the flow, flag the remaining behavior separately.

## Coordinate a product change

Use the [project context](tools.md#reuse-project-context) to identify who needs to do what, what the product can deliver and which constraints are fixed. For greenfield work, infer low-risk defaults from the brief and state consequential assumptions. A dashboard for operators can prioritize exceptions over trends when they need to decide which record to investigate.

1. **Check feasibility before promising an action.** Establish the available source, permissions, units, freshness, supported platform and failure behavior where relevant. Distinguish requested capabilities from current ones. If a live connection is missing, keep any permitted sample clearly labeled and identify what remains unimplemented.
2. **Research the open decisions together.** For new surfaces or substantial redesigns, follow [visual research](ui-ux/visual-defaults.md#fit-the-brief), [component selection](ui-ux/design-systems.md#component-research-and-selection) when relevant and [shared evidence rules](research.md#when-to-stop-research). Use comparable products to inspect flows, working systems for controls and local conventions for language. Check official target documentation for uncertain APIs. Respect offline or source-only requests. Do not repeat the same search for each specialist.
3. **Agree on meaning before polishing.** Take a representative record and a difficult state. Identify the fact, what the user sees, what they can do and what confirms the result. For instance, a missing stock reading differs from zero. A filter for unavailable readings should match the same records as its count, label and accessible status. Resolve the meaning once. Preserve any approved wording that still fits.
4. **Complete a working slice.** Use actual content to set hierarchy and spacing. Connect the action to its real owner, then refine the wording and interaction against the rendered result. Use [engineering guidance](code/workflows.md#feature-development) when implementing. For a plan or mockup, stop at the requested fidelity and identify assumptions. Avoid inventing backend behavior to fill a layout.
5. **Check the result together.** Follow one normal action and the difficult state from input to visible and accessible output. Compare the underlying result, displayed values and next action. Check preservation of an unaffected neighbor. A discrepancy in a shared fact calls for a fix at its owner and a recheck of dependent outputs.

## Share work and verify the result

One agent can handle several domains. Delegate only when permitted and the work is independent enough to justify coordination. For example, inspecting an existing component and confirming an API contract can proceed together. Final copy about an action depends on what that action actually guarantees.

Give each contributor the decision, relevant evidence, allowed changes, exclusions, owner of shared files and expected check. Use one owner for a shared edit or stateful tool session. Share only necessary, non-sensitive context. Reuse a browser observation across visual, wording and interaction checks when it covers the same version, locale, viewport and state.

The integrating agent resolves disagreements against the request and actual contract. If the source changes, [refresh affected assumptions](tools.md#resume-after-a-change), tell affected contributors and rerun dependent checks on the combined result. Give the requested deliverable once. Identify significant gaps and unverified claims without reporting each specialist's process.

This approach adapts [Shape Up](https://basecamp.com/shapeup/3.2-chapter-11) and [agent coordination patterns](https://github.com/openai/openai-agents-python/blob/main/docs/multi_agent.md). No external framework or persistent project file is required.
