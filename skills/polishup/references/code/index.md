# Code References

Choose the section that answers the current question. Follow the [workflow](workflows.md#choose-the-depth) if the scope is unclear.

Apply [Code rules](rules.md#scope-and-correctness) and other rules relevant to the output.

| Reference | Use when |
| --- | --- |
| [Workflow](workflows.md#choose-the-depth), [new project](workflows.md#new-project), [feature](workflows.md#feature-development) | Decide how much discovery and planning the work needs |
| [Architecture](workflows.md#architecture-review), [technical debt](workflows.md#technical-debt) | Compare boundaries, migration cost and intentional compromises |
| [Debugging](review.md#systematic-debugging), [async work](verification.md#async-cancellation-and-concurrency) | Distinguish causes, control completion order and check cleanup |
| [Engineering anti-patterns](patterns.md#inspect-a-suspect-pattern) | Investigate a suspected problem with examples and exceptions |
| [Tests](verification.md#test-strategy), [tools](verification.md#static-analysis-and-tooling), [handoff](workflows.md#parallel-work-and-branch-handoff) | Select checks, isolate work or evaluate review feedback |
| [Frameworks](verification.md#framework-research), [security](verification.md#secure-development), [profiling](verification.md#performance-profiling) | Verify a version, access boundary or performance claim |
| [Frontend action](review.md#trace-a-frontend-action) | Distinguishing interactive behavior from a convincing demo or stale local state |
| [Diagnosis and review](review.md) | Tracing symptoms, callers, legacy records, partial completion and retries |
| [Abstraction and duplication](review.md#review-duplicate-code-and-policy-boundaries) | Deciding whether a layer protects a contract or two rules should change together |
| [Readability](implementation.md#readability) | Choosing names, organizing control flow, or deciding which comments and documentation help |
| [Scope examples](implementation.md#choose-the-scope-from-the-failure) | Deciding whether a local fix is enough or a shared change is necessary |
| [Simplicity](implementation.md#simplicity) | Choosing reuse, fix location, change scope, confirmation, dependencies, configuration, or generated-file updates |
| [API compatibility](correctness.md#api-and-version-compatibility) and [dependencies](implementation.md#dependency-management) | Check support, package identity and version constraints |
| [Error handling](correctness.md#error-handling-and-validation) and [result states](correctness.md#result-states) | Preserve meaningful distinctions and validate inputs |
| [Operational scope](correctness.md#operational-scope) | Verify access boundaries or investigate resource use |
| [Retries and concurrent edits](correctness.md#retries-and-concurrent-edits) | Lost responses, duplicate effects, stale edits and retry amplification |
| [Correctness](correctness.md) | Checking API and version compatibility, clarifying required behavior, connecting it to product paths, distinguishing result states, handling failures, or checking relevant risks |

Use review to test a claim, implementation to choose the scope of a fix and correctness to check its contract. Consult specialist guidance for platform-specific constraints.
