# Engineering workflows

Follow [scope and correctness](rules.md#scope-and-correctness) and [choose the depth](#choose-the-depth) by risk. An audit stops at substantiated findings unless changes were also requested.

## Choose the depth

- **Local change.** Read the caller, its closest implementation and one relevant example or test. Confirm the expected difference, edit at the owner and verify the example plus a nearby case. Stop if the existing behavior already meets the request. A local name change rarely needs a plan.
- **Uncertain failure.** [Isolate the cause](review.md#systematic-debugging) before editing. A short diff can still affect every customer.
- **New behavior.** [Trace a thin slice](#feature-development) through the real entry point. For a [new project](#new-project), establish a runnable baseline first.
- **Shared or hard to reverse.** For data changes, permissions, releases or multiple consumers, map affected versions and failure costs. Compare feasible [boundaries](#architecture-review), plan independently verifiable steps and identify recovery. Clarify only material choices the project cannot settle.

Expand when evidence contradicts the initial diagnosis, more entry points share a policy or a failure leaves durable effects. Reduce scope when one isolated correction explains the symptoms. Keep a short plan in context unless the project, handoff or user needs a document.

## New project

Establish who will run it, where, which input must produce which outcome and what needs to persist. Inspect surrounding workspace conventions, supported targets and delivery constraints. Choose a maintained starter only when it fits the deployment model and its generated dependencies are justified. Avoid overwriting existing files.

Start with one runnable path, including its failure state. Expose only configuration that varies in practice. For a deployed service, separate [deploy-specific values](https://12factor.net/config) from source. Use the platform's secret facility. A standalone library can accept explicit inputs instead. Verify setup, a documented example and the actual build or distributable in a clean, authorized environment when feasible.

## Feature development

Write one acceptance example and one meaningful exclusion. For “export filtered orders”, decide which filters, roles and ordering apply and whether pagination affects the export. Resolve any consequential ambiguity before encoding a policy.

1. Follow a comparable feature from registration through validation, business rules, storage and presentation, as applicable. Find the existing owner of the decision.
2. Deliver the smallest end-to-end slice. Reuse the policy across list and export if both share it. Keep file encoding separate from authorization. Exercise a denied request and a filter that changes the result.
3. Check an existing consumer and the new path. Update affected examples, failure documentation, configuration and generated outputs. Follow [compatibility rules](correctness.md#api-and-version-compatibility) for mixed releases.

## Architecture review

Trace a request, its data owner, effects and failure path across modules. Which layer enforces each invariant? Who imports whom? Look for cycles, shared mutable state, transport types leaking into policy and changes that routinely span unrelated modules. Confirm with a caller or actual change history.

Compare the current design, a local correction and a new boundary against the same concrete change. Consider independently deployed consumers, team ownership, resource limits, recovery and migration cost. A local function can isolate pricing from receipt formatting. A separate service also needs a reason for independent deployment, scaling or isolation and a plan for partial failure.

For a refactor, characterize public outputs, errors and side effects first. Move one responsibility, check existing and new paths, switch callers and retire the old path only after verifying reachability. Keep unrelated rewrites separate. Use [branch by abstraction](https://martinfowler.com/bliki/BranchByAbstraction.html) for staged replacement when both implementations must coexist. Document the consequential trade-off and a condition for revisiting it.

## Technical debt

A technical debt audit starts from recurring work, incidents or a concrete constraint. Compare the ongoing cost of leaving it alone with repair, migration, review and rollback costs. Use counts from real history when available. Label estimates and avoid fictional time savings or scores based on lines removed.

- Fix a current defect or recurring high-impact burden within scope. Prefer a bounded repair with a regression check. Escalate unresolved data or access risks explicitly.
- Defer a stable workaround when changing it now costs more. In the project's existing tracker or rationale, capture affected callers, current protection, impact and a trigger. For example, retire the legacy reader after the last supported writer migrates and rollback no longer depends on it.
- Leave intentional complexity alone when [a simpler path](implementation.md#review-code-complexity) loses a guarantee. A comment search reveals only documented debt.

Adapted from [Ponytail Debt](https://github.com/DietrichGebert/ponytail/blob/c01848810e995f356b91dfcf5d1d24fa8c5dda67/skills/ponytail-debt/SKILL.md) and [Fowler's debt quadrant](https://martinfowler.com/bliki/TechnicalDebtQuadrant.html).

## Parallel work and branch handoff

For authorized delegation, split only independent tasks with clear ownership, inputs, exclusions and acceptance checks. Keep coupled changes or a shared diagnosis together. Use an isolated worktree when competing changes require it and the project permits it. Check the base, local changes, submodules, ignored files, ports and shared databases. A worktree alone does not isolate external state.

For review, supply the goal, baseline, affected revision, constraints, known risks and checks. Verify feedback against the contract, reproduce disputed claims and explain disagreements with evidence. Inspect the integrated diff, including relevant uncommitted changes. [Rerun affected checks](verification.md#test-strategy) on the combined result. Preserve existing work. Treat committing, publishing, merging, discarding and removing worktrees as separate actions requiring appropriate scope.

For larger changes see [small changes](https://google.github.io/eng-practices/review/developer/small-cls.html) and [Superpowers workflows](https://github.com/obra/superpowers/tree/v7.1.0/skills). Their tooling and ceremony are optional.
