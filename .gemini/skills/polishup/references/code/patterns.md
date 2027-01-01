# Engineering anti-patterns

Use the [inspection method](#inspect-a-suspect-pattern) to check a suspicious change. Pick the relevant examples for [structure](#abstraction-and-structure), [maintenance](#maintenance-and-compatibility), [runtime](#state-and-failure-handling) or [tests](#weak-tests-and-evidence).

## Inspect a suspect pattern

Start with the [short checks](rules.md#anti-slop-checks). Examples use shorthand. Check the actual language, callers and failure contract. A symptom alone establishes neither a defect nor authorship.

For a diff, identify which problem the change introduced. For a broader audit, sample meaningful paths, record omissions and prioritize correctness, access, data loss and reliability before style. Report the trigger, observed consequence, location, smallest remedy and how to test it. Adapted from [Ponytail review](https://github.com/DietrichGebert/ponytail/tree/c01848810e995f356b91dfcf5d1d24fa8c5dda67/skills/ponytail-review) and [audit](https://github.com/DietrichGebert/ponytail/tree/c01848810e995f356b91dfcf5d1d24fa8c5dda67/skills/ponytail-audit).

## Abstraction and structure

| Pattern | Signal | Impact | Problem | Better approach | When to reconsider | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| Premature abstraction | Unrelated callers share a switch | Rule changes collide | format(amount, isInvoice) | Separate precise invoices and rounded summaries | Both must follow one policy | [Policy](review.md#review-duplicate-code-and-policy-boundaries) |
| Unnecessary interface | Mirrors every method of a single class | Two surfaces drift | IClockService mirrors Clock | Use the existing clock directly | A boundary isolates time or an external provider | [Review](https://google.github.io/eng-practices/review/reviewer/looking-for.html) |
| Excessive indirection | Three layers forward identical data | Hard to locate the decision | route → facade → delegate → parser | Route calls the parser | A layer enforces policy or translates errors | [Complexity](implementation.md#review-code-complexity) |
| Overengineered architecture | One atomic change crosses services | New partial failures | Queue a local settings update | Use the existing transaction | Independent availability or durable delivery is required | [YAGNI](https://martinfowler.com/bliki/Yagni.html) |
| Redundant wrapper | Same parameters, result and error contract | Another call to maintain | readName(x) forwards to getName(x) | Call getName directly | Public compatibility, binding or async error semantics differ | [Complexity](implementation.md#review-code-complexity) |
| Speculative feature | Option has no user or requirement | Untested paths accumulate | Add plugin support for hypothetical exporters | Implement the requested export | Committed extensions must already interoperate | [YAGNI](https://martinfowler.com/bliki/Yagni.html) |
| Excessive configuration | Every implementation choice is public | Invalid combinations multiply | Expose the order of parser phases | Keep required order internal | Deployment-specific configuration varies independently | [Config](https://12factor.net/config) |
| Duplicated logic | Two copies of one eligibility rule | Different users receive inconsistent decisions | Cart and invoice implement the same cutoff | Share the eligibility policy and test both callers | Similar formulas have separate owners or effective dates | [Policy](review.md#review-duplicate-code-and-policy-boundaries) |

## Maintenance and compatibility

| Pattern | Signal | Impact | Problem | Better approach | When to reconsider | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| Unnecessary dependency | New package duplicates supported behavior | Extra updates and shipping cost | Add a package for a simple prefix check | Use the supported string operation | Unicode or protocol semantics require specialist handling | [Dependencies](implementation.md#dependency-management) |
| Dead code | No reachable consumer after migration | Obsolete paths attract changes | Leave an unregistered legacy handler | Check exports, registries and consumers before removal | A plugin discovers it at runtime | [Scope](review.md#review-the-scope) |
| Meaningless comment | Narrates syntax | Distracts from constraints | Increment attempt above attempt += 1 | Explain why the first send counts toward the cap | Required API documentation or teaching material | [Review](https://google.github.io/eng-practices/review/reviewer/looking-for.html) |
| Hallucinated API | Method exists only in a generated example | Integration fails at runtime | Invent a client.fetchAll method | Verify the installed paging API and test page two | A local extension supplies the method | [Compatibility](correctness.md#api-and-version-compatibility) |
| Outdated implementation | Example targets another release | Deprecation or incompatible behavior | Use a removed startup hook | Follow the target migration guide and test startup | Older supported releases still require an adapter | [Compatibility](correctness.md#api-and-version-compatibility) |
| Unnecessary rewrite | A local defect triggers wholesale replacement | New regressions obscure the fix | Replace the parser for one missing default | Correct the default and test legacy records | The parser cannot represent a required grammar | [Small changes](https://google.github.io/eng-practices/review/developer/small-cls.html) |
| Inconsistent conventions | One new naming or error scheme | Consumers need special cases | Introduce accountId beside account_id in one payload | Follow the contract and map at the edge | A versioned external schema requires different names | [Style guides](https://google.github.io/styleguide/) |
| Unsafe simplification | Removing async changes failure timing | Callers cannot catch the rejection | Return service() from a synchronous wrapper | Keep async when service can throw before returning a promise | A synchronous throw is the documented contract | [Compatibility](correctness.md#api-and-version-compatibility) |

## State and failure handling

| Pattern | Signal | Impact | Problem | Better approach | When to reconsider | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| Premature optimization | Cache without a measured bottleneck | Stale values and memory growth | Cache every filtered list forever | Measure and derive cheap results on demand | Measured latency justifies a bounded invalidation policy | [Profiling](verification.md#performance-profiling) |
| Excessive defensive checks | Same invariant checked repeatedly in one trusted path | Conflicting rules hide ownership | Revalidate a parsed identifier in every helper | Validate once at the shared boundary | Imports bypass the form or cross another trust boundary | [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html) |
| Silent error handling | A failure becomes a valid empty value | Data loss looks normal | Catch load errors and return [] | Preserve failure separately from no rows | The operation is optional with a documented fallback | [Requests](https://github.com/psf/requests/blob/c184a0aa7339f34552864ca8adcd1b9b5191e9ea/src/requests/adapters.py) |
| Generic errors | Distinct recovery paths share one opaque result | Users retry permanent failures | Report failed for both expiry and outage | Return stable categories and safe next steps | Disclosure would reveal a protected resource | [Logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) |
| Unnecessary state management | Stored copy tracks existing inputs | Results fall out of sync | Mirror visible rows in a second store | Derive rows from data and filter | The user edits an independent draft | [React](https://react.dev/learn/you-might-not-need-an-effect) |
| Unjustified asynchronous complexity | Every item spawns work without a limit | Pool exhaustion or reordered effects | Launch all writes at once | Sequence dependent writes or bound independent work | A small bounded set is genuinely independent | [Pipelines](https://go.dev/blog/pipelines) |
| Stale completion | A slower earlier request wins | Visible data belongs to another selection | Always display the last response to arrive | Check current ownership on success and failure | All ordered events must be processed | [Concurrency](verification.md#async-cancellation-and-concurrency) |
| Unsafe retry | Retry includes an earlier successful write | Duplicate reservations | Reserve again after delivery fails | Retry only a known safe delivery with the same token | Unknown completion needs reconciliation first | [Retries](correctness.md#retries-and-concurrent-edits) |

## Weak tests and evidence

| Pattern | Signal | Impact | Problem | Better approach | When to reconsider | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| Tautological test | Expectation calls production logic | Same defect on both sides | Expect total(rows) to equal total(rows) | Use hand-calculated amounts including zero | Independent reference implementations can serve as oracles | [Test evidence](review.md#challenge-the-evidence) |
| Mock-only confidence | Mock supplies the decision under test | A broken route stays green | Stub eligibility and assert the stub ran | Exercise real policy with an excluded record | A call count is itself contractual | [Test evidence](review.md#challenge-the-evidence) |
| Timing workaround | Sleep hides an ordering defect | Flaky runs and wasted time | Wait a second for delivery | Wait for the delivery event with a deadline | Time is under test using a controlled clock | [Diagnosis](review.md#systematic-debugging) |
| Unreviewed snapshot update | Changed output is approved wholesale | Users lose behavior silently | Refresh all snapshots after a form change | Check the intended diff and assert submission behavior | Reviewed visual or wire format baselines are part of the contract | [Test evidence](review.md#challenge-the-evidence) |
| Fixture-specific code | Production branches on an example ID | Only the demo works | Return a fixed total for order 42 | Compute totals and vary IDs, order and quantities | Explicit sample mode is isolated from production | [Scope](review.md#review-the-scope) |
