# Diagnosis and review

For code review, report findings without edits. When debugging, reproduce the defect when practical and verify the fix through the affected entry point. Start with the requested change and its contract.

## Systematic debugging

Capture the smallest safe reproduction with expected and observed outcomes, input, version, configuration and timing. If a live incident requires mitigation, separate containment from the root cause. Protect evidence and avoid replaying real writes.

Trace one failing and one working case through the same boundaries. Locate the first divergence. If data disappears between storage and view, inspect the stored value, serialized field and rendered branch before changing all three. Collect only the evidence needed, redacted at source.

For each plausible cause, predict an observation that distinguishes it from the alternative. Vary one factor. If the response already contains the right value, a database patch cannot explain the display defect. If reproduction fails, narrow the environment difference or add a bounded diagnostic in scope. Report hypotheses as uncertain.

For intermittent failures, control order, clocks or random seeds. Force both completion orders and record what each caller observes. If repeated patches expose different shared assumptions, revisit ownership. Remove temporary probes and repeat the original path after the fix. See [Google SRE](https://sre.google/sre-book/effective-troubleshooting/) and [Superpowers](https://github.com/obra/superpowers/tree/v7.1.0/skills/systematic-debugging).

## Review staged changes and other revisions

Match the review to the requested snapshot. Run Git commands from the repository root.

- **Staged.** Use `git diff --cached` and read the index copy, for example `git show :README.md`. A working copy fix can hide a staged defect. Report conflicts that prevent a reliable comparison.
- **Local changes.** Use `git status --short --untracked-files=all -- <path>` within scope. Check both `git diff --cached` and `git diff` for partially staged files. Read relevant untracked files separately. Follow both names of a move. For a deletion, inspect the prior copy and surviving callers. Identify unresolved conflicts before attributing changes.
- **Branch or PR.** Confirm the base and head. Use the merge base for changes introduced on the branch. A local checkout can contain newer edits. Inspect callers at the reviewed revision, including unchanged lines affected by a deletion.

For automated selection use [Git porcelain](https://git-scm.com/docs/git-status) with `-z`, argument arrays and literal paths. Skip ignored files, secrets, generated output, vendor trees, binaries, links and submodules in routine prose scans. Check the surrounding message or code before attributing a match to the diff. Report material omissions and truncated results. A clean subset cannot clear the rest.

For prose, use a [text baseline](../tools.md#optional-text-check) when existing findings obscure a change. From the repository root, `git show HEAD:README.md | polishup text check README.md --baseline - --markdown --json` compares HEAD with the working file, including staged and unstaged edits. Check that the producer succeeded. For a staged review use the index copy as the target. A missing baseline leaves attribution unknown.

## Trace one consequential case

1. Choose a concrete input, prior state and expected effect. Locate the first divergence. Separate direct observations from hypotheses and choose a check that could disprove the suspected cause.
2. Trace affected callers, including routes, imports, workers or older records that bypass the visible flow. Inspect the actual write, response or rendered result. Follow dynamic registration before declaring code dead.
3. Check only failure paths relevant to the change. Prioritize data loss, incorrect commitments, access and contract failures over cleanup. Report the triggering condition, location, effect and smallest complete remedy. Omit unsupported speculation.

| Suspicious shortcut | Discriminating check |
| --- | --- |
| Removing a shared guard because the form validates | Submit an invalid row through the importer. Check that no write occurs. |
| Replacing a missing-value default with a truthiness test | Compare omitted, zero and false against the contract for old and new records. |
| Retrying a whole workflow | Fail delivery after reservation. Count reservations and verify token reuse. If the outcome is unknown, check [retry safety](correctness.md#retries-and-concurrent-edits) before repeating a side effect. |
| Assuming arrival order matches user intent | Complete the older request last. Check the final state, cancellation and cleanup. |
| Returning an empty list on an error | Check whether a caller incorrectly treats unavailable data as a successful empty result. |

## Review duplicate code and policy boundaries

Before merging two paths, check for distinct contracts. A small adapter that scopes requests to one tenant can prevent cross-tenant reads. Check [the direct path](implementation.md#review-code-complexity) before removing it.

For duplicate code, try a plausible change to one policy. A maximum file size shared by upload and import may diverge if imports support larger archives. Share the size calculation if its semantics match. Keep independently owned limits at their respective boundaries. Check the exact limit and one byte above it through each affected entry point.

## Review the scope

For each surprising change, identify the requirement or failure it addresses. Look for a new public option without a consumer, a second source of truth, dependencies for built-in operations, or a repo-wide rewrite caused by running a formatter. Suggest removal only after checking who depends on it. A small patch can also be incomplete if it fixes only the visible caller.

For a dependency change, check direct manifest entries and actual imports before interpreting lockfile churn. Follow indirect consumers such as build scripts, plugin manifests and package exports. A missing text match alone cannot establish dead code. Skip the repository-wide search for a local change with no shared boundary.

Check for a shortcut that satisfies a fixture and breaks the rule. Vary an ID, order or boundary value and trace the outcome. Watch for hardcoded sample results, test-only success paths, disabled assertions or a bypassed authorization check. Keep legitimate platform adapters and documented test doubles.

## Trace a frontend action

For a working interface, follow a meaningful action through the actual route, handler, state owner and visible result. A success toast triggered by a timer, a filter that changes only its label or a download returning the same sample for every selection can look convincing in a screenshot.

- Choose an input that distinguishes real behavior from the demo. For promised persistence, inspect the normal read path or revisit an authorized test record. Never create a live commitment for review. A local preview can legitimately reset if its scope is clear.
- Check the relevant failure boundary. A rejected request must not leave optimistic success behind. Confirm what happens to edits, focus and recovery. Preserve native link, button and form behavior where appropriate.
- A screenshot match can conceal an image substituted for accessible content or invisible controls layered over it. Check real text, keyboard interaction and [responsive behavior](../ui-ux/responsive-design.md#check-responsive-behavior) when those are part of the deliverable. A static illustration has different requirements.

For frontend implementation, map the [reference design](../ui-ux/design-systems.md#design-system-generation-and-design-to-code-checks) to actual tokens, components and states. Compare matching content at the intended viewport, an intermediate width and a constrained layout. Check loaded fonts, alignment, clipping, focus visibility, disabled states and long translations. Recheck another use of the same component.

For interactive changes, use the intended input method where possible. A narrow viewport establishes layout only. For drag behavior test cancellation, loss of pointer capture, focus loss and scroll conflicts. Check keyboard alternatives and reduced motion where applicable. Distinguish simulated touch from a physical device and report untested conditions. See [Impeccable audit](https://github.com/pbakaus/impeccable/blob/b6ac55db8e4d880695f2a5f03dc39e9facf0e839/skill/reference/audit.md).

## Challenge the evidence

For a regression test or unit test, derive expected values independently. When a threshold matters, cover the boundary and values on both sides. For a documented 25% discount on 80, assert 60. Computing the expected value with the production helper hides defects in that helper. Use a small table of input and expected outcome when it makes boundary cases easier to review.

When feasible, observe the regression check fail for the intended reason before the repair, then pass with the repair and a nearby valid case. Prefer an observable effect over a mock call count unless the count is itself contractual. Check that the code path runs with actual registration and configuration. Review blanket snapshot updates and test deletions against the requested change.

Ask whether a behavior-preserving refactor would break the test. For example, compare parsed response fields when ordering is incidental. Keep exact comparisons for signed bytes, specified ordering or an intentionally stable public message. [Google Testing Blog](https://testing.googleblog.com/2024/04/how-i-learned-to-stop-writing-brittle.html) explains the cost of coupling tests to incidental details.

If later work depends on an earlier fix, confirm the specific assumption it relies on. A prior completion message can conceal a broken prerequisite.

Before handing off, compare the final change to the original request and the evidence. A green run that selected no relevant cases is inconclusive. Check for skipped paths, stale artifacts or unrelated environment failures before claiming a fix. For a reported bug, give the smallest supported trigger, expected and observed effects, affected version if known, and remaining uncertainty. Avoid a long list of speculative defects.

Use [implementation guidance](implementation.md) for ownership and dependencies, or [correctness](correctness.md) for runtime contracts and failure handling. [Simon Willison](https://simonwillison.net/guides/agentic-engineering-patterns/red-green-tdd/) explains checking the failure first. [Tests as data](https://martinfowler.com/articles/tests-as-data.html) discusses readable expectations. Neither requires adopting a new framework.
