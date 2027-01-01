# Engineering verification

Choose a [test strategy](#test-strategy) that can disprove the claim. Reuse [project checks](#static-analysis-and-tooling) and stay within the authorized environment.

## Test strategy

For a defect or new rule with a clear contract, prefer test-driven development. Demonstrate that the test fails for the expected behavior on the baseline, implement the smallest complete change, verify it passes and refactor while it stays green. A missing fixture, import error or wrong runtime is a setup failure. For legacy cleanup, start with passing characterization tests. For a mechanical edit, a focused existing check can suffice.

| Risk | Evidence | What could still escape |
| --- | --- | --- |
| Pure calculation | Independently derived examples at, below and above a boundary. Add invariants or generated cases for many combinations | Serialization, registration and persistence |
| Adapter, storage or version change | Contract or integration test with the real adapter and disposable data. Try older records, failure and partial completion | Real deployment settings, callers outside the workspace |
| Critical user journey | Exercise the shipped route, observable outcome, recovery and relevant keyboard or other input path | Unchecked devices, network conditions and accessibility tools |
| Shared dependency, build or public API | Run affected consumer suites, supported target matrix and install or import the packed output in isolation where available | Environments outside the tested matrix |

When a flaky test passes on rerun, investigate shared state and ordering. Wait for the actual event with a deadline. For an unrelated failure compare an equivalent baseline without reverting user changes. After the last edit rerun affected checks and required project gates. Confirm exit status, selected test count, skips and output identity. State the limits of any partial run.

See [Microsoft Engineering Fundamentals](https://microsoft.github.io/code-with-engineering-playbook/automated-testing/), [Superpowers verification](https://github.com/obra/superpowers/tree/v7.1.0/skills/verification-before-completion) and [regression examples](review.md#challenge-the-evidence).

## Static analysis and tooling

Read contributor guidance, task scripts, CI and workspace configuration before choosing commands. Inspect what a script does, including network, generated output and write modes. Prefer a configured, locked tool through the project's runner. For untrusted projects, inspect first and isolate execution. Avoid introducing a dependency just to produce a metric.

- For formatting, lint and type checking, use the owning package and actual project config, including generated types. In review use non-writing modes or static inspection. Verify which files were included. Avoid global format changes.
- For dependency inspection, trace imports through workspace manifests, lockfiles, build scripts, optional targets and the packed artifact. Use the existing dependency tree and advisory tools within data-sharing limits. Triage results against deployed versions and reachability.
- For dead code detection, combine compiler or analyzer results with dynamic loading, runtime registration and public exports. For duplication analysis compare why the rules change. For complexity measurement, inspect nested decisions and actual change history. A threshold can prioritize inspection but cannot establish a defect.
- For build verification, exercise the output users receive with a normal consumer. A source test can pass when packaging omits files. Check generated diffs and unrelated changes after running tools.

## Framework research

Start with [supported targets](correctness.md#api-and-version-compatibility). Resolve the actual dependency graph for the affected package, then check the matching official reference, changelog and migration notes. Compare the documented example with installed declarations or source and reproduce the uncertain call in a minimal supported environment. Verify the real integration afterwards. If evidence conflicts, separate observed behavior from the supported contract. If offline, state what remains uncertain.

Check the idiom specific to the decision. In a client framework, determine who owns state, which code runs on server and client, and when cleanup happens. For compiled targets, check feature flags, toolchain and platform availability. For libraries, test imports, types and failure semantics through a consumer. Research version-specific behavior on demand.

Examples of different ownership decisions in real projects:

- [Commander](https://github.com/tj/commander.js/blob/6d7d1143f1a681dae2116f216cf255212a6208f8/lib/option.js) isolates the interaction of positive and negative options. Inspect [parser tests](https://github.com/tj/commander.js/blob/6d7d1143f1a681dae2116f216cf255212a6208f8/tests/options.required.test.js) for externally observable errors.
- [Requests](https://github.com/psf/requests/blob/c184a0aa7339f34552864ca8adcd1b9b5191e9ea/src/requests/adapters.py) maps transport failures to [public exceptions](https://github.com/psf/requests/blob/c184a0aa7339f34552864ca8adcd1b9b5191e9ea/src/requests/exceptions.py). Removing this layer changes recovery options.
- Go's context package pairs [cleanup tests](https://github.com/golang/go/blob/371ba8d4f3f1af045923d00f53984f48568b7818/src/context/x_test.go) with [benchmarks](https://github.com/golang/go/blob/371ba8d4f3f1af045923d00f53984f48568b7818/src/context/benchmark_test.go) for different workload shapes. Neither replaces the other.

## Secure development

Identify the actor, resource, permitted effect and untrusted inputs. Check permissions at the action for each entry point. Use isolated fixtures for allowed, denied and wrong-owner cases. Confirm no unintended write or private output on denial. Check that validation covers structure, domain bounds, size and resource cost. Keep parameterized operations, context-sensitive output handling and the project's established security libraries.

Use safe public errors and useful internal diagnostics. Keep tokens and sensitive data out of URLs, logs, test output and research queries. Check that fallback and retry paths preserve the same policy. For external components, verify [dependency identity and support](implementation.md#dependency-management). Follow current platform guidance for the exact boundary.

See OWASP on [authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html) and [logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html).

## Async cancellation and concurrency

Decide whether all results matter, the latest request wins or results must commit in order. Track ownership per consumer. For search, start A then B, finish B first and A last. Check stale successes, failures and loading indicators. Repeat with B failing and with two independent views. Cancellation can save work. A late completion may still need an ownership check.

Bound concurrency by downstream capacity and memory. Decide how to handle partial failure, stop producing work when consumers leave and release handles, timers, subscriptions and locks on every exit. Verify cancellation while waiting and during work. A cancelled request does not prove a remote write rolled back. Check [retry safety](correctness.md#retries-and-concurrent-edits), [Go pipeline cancellation](https://go.dev/blog/pipelines) or [AbortSignal](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal) as applicable.

## Performance profiling

Define the user-visible problem, workload and acceptable trade-off first. Record build mode, data distribution, concurrency, cache state and environment. Reproduce under comparable conditions, separate queueing, network, CPU, rendering and storage costs, then profile the dominant component. For interactive delays, separate input delay, event processing and presentation using [web.dev](https://web.dev/articles/optimize-inp).

Change one suspected bottleneck. Repeat on the same inputs and a contrasting case, compare distributions when measuring time and check memory, errors, ordering and output equality. For example, indexing a price list avoids repeated scans on large batches but allocates memory and may cost more for a single early match. Preserve which duplicate wins. Report operation counts as counts. Only report latency gains if measured. Drop unnecessary tuning when the issue is absent or trade-offs outweigh the gain.
