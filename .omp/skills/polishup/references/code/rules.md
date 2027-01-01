# Code rules

Start with [scope and correctness](#scope-and-correctness). Use [anti-slop checks](#anti-slop-checks) to investigate unnecessary complexity and misleading evidence.

## Scope and correctness

### Before adding code

Identify the requested outcome and a case that could disprove it. For a local change, check the affected path directly. For new projects, shared changes or uncertain failures, [choose the depth](workflows.md#choose-the-depth) by consequence and reversibility.

Trace the reported behavior from the real entry point to the responsible code and a caller or test. Check whether correcting an input, configuration or stale override solves it. Reuse compatible project facilities before adding a dependency or public option.

Refactors preserve behavior. For fixes, identify what must change and which callers rely on the rest. Compare the diff with the starting state. Keep necessary caller updates and other people's edits. Remove your own unrelated churn.

### Preserve correctness

- Preserve stored data, access checks, validation, cleanup and failure handling. Share logic only when the rules must change together. Check supported versions against primary documentation when compatibility matters.
- Distinguish missing, empty, zero, false and failed results. A lost response can hide a successful write. [Check retry safety](correctness.md#retries-and-concurrent-edits) before repeating a side effect.
- Derive expectations from the contract. Exercise the failing case and a nearby valid one through an actual caller when possible. Never silence failures, weaken assertions or mock away the behavior under test. Explain any changed expectation.
- For review, [identify the requested revision](review.md#review-staged-changes-and-other-revisions). For changes, run required checks and widen coverage with impact. Ask about unresolved behavior or data choices when they affect the fix.

Before delivery, check for speculative work, hidden failures and tests that merely mirror the implementation. Follow [anti-slop checks](#anti-slop-checks) when these risks arise. Match [verification](verification.md#test-strategy) to the claim and [check the rendered result](review.md#trace-a-frontend-action) for visible changes.

## Anti-slop checks

For an anti-slop code review, trace the cost of each pattern to an actual caller or maintenance task. For examples and exceptions, choose [structure](patterns.md#abstraction-and-structure), [maintenance](patterns.md#maintenance-and-compatibility), [runtime](patterns.md#state-and-failure-handling) or [test evidence](patterns.md#weak-tests-and-evidence).

Keep complexity that protects a real guarantee. A passing example alone cannot establish correctness.

| Signal | Check or repair |
| --- | --- |
| New state synchronized from existing values, background polling or a global store for one view | Derive values at the point of use when cheap and deterministic. Keep independently editable drafts separate |
| A cache, queue, parallel worker or retry loop added “for scale” | Identify the actual bottleneck or delivery requirement first. Check invalidation, ordering and duplicate effects before adopting it |
| Broad type assertions, ignored errors, blanket lint exclusions or tests special-cased in production | Fix the mismatch at its owner. Validate unknown input at the boundary and check a nearby case outside the fixture |
| Another adapter, feature flag, helper or duplicate parser | Find the current owner. Compare semantics and failure behavior before reuse. Keep even a single-use boundary when it enforces a contract |
| Version guessing, preview syntax or fallback branches for unsupported runtimes | Check project targets and official docs for those versions. Avoid mixing examples across releases |
| Clever one-liners, nested guards, repeated validation and catch-and-rethrow wrappers | Make the path traceable. Retain distinct trust boundaries, recovery, cleanup and diagnostic context |
| A sleep that makes a flaky test pass | Wait for the actual event. Keep justified deadlines, scheduling and bounded retry backoff |
| Empty collections on failure, truthiness defaults and optimistic success before persistence | Distinguish failure, missing, empty, zero and false. Confirm the write or handle rollback and uncertain outcomes |
| Tests that only check mocks, copy implementation logic or refresh every snapshot | Assert an independently derived outcome through a real caller. Explain contract changes before updating expectations |
| Renaming for taste, comments describing syntax and stale commented-out versions | Follow local conventions. Keep rationale, units, constraints and required notices. Apply [Writing rules](../writing/rules.md#required) to new prose |
| Unused imports, debug output, scratch files, hardcoded demo responses and abandoned stubs | Clean up work introduced by the change. Keep operational logs, fixtures, evidence and unrelated user work. Regenerate artifacts through project tooling |

For disputed scope, compare [local and shared fixes](implementation.md#choose-the-scope-from-the-failure). For simplification, [test the direct path](implementation.md#review-code-complexity).

