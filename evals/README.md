# PolishUp bilingual pilot

All prompts and fixtures are synthetic. Keep this directory outside the installed skill and npm payload. The rows define expectations before observation. They contain no measured results.

The [earlier pilot report](pilot-results.md) records exploratory results and the conditions that limited them.

| File | Development | Final holdout | Coverage |
| --- | ---: | ---: | --- |
| [activation.jsonl](activation.jsonl) | 18 | 6 | 8 positives, 8 near misses, 4 explicit requests, 4 specialist routes |
| [tasks.jsonl](tasks.jsonl) | 12 | 4 | One task per domain and mode combination |

Each split is evenly divided between Indonesian and English. Freeze the files and record their hashes before running. Use only dev results to tune. Keep related prompts and any paraphrases in the same family and split. Reserve holdout outputs for a frozen finalist and its controls. Retire exposed holdouts before further tuning.

## Prepare each trial

1. Start with one host and model. Record versions, revision and skill hash, language, case ID, split, condition, repetition, randomization seed, permissions, network policy, tools, context budget and timeout. Match settings across conditions for a case. Disable network for T03 and T11. Allow public primary sources for T15. Never submit private fixture contents to external services.
2. Use an empty temporary home and repository, independent discovery paths and a fresh session for every trial. Copy only the named fixture from this directory to the repository root under its basename. Null means an empty workspace. A21 through A24 deliberately omit inputs to test specialist routing and honest handling of unavailable files.
3. Verify the visible catalog before each trial. Use the listed skills for the unchanged 0.3.0 control and replace only PolishUp for a candidate. Remove only PolishUp for the unassisted control. Pin specialist versions. Record mismatches and rerun contaminated trials. If a required specialist is unavailable, report the unsupported condition separately. For competition tests pair catalogs with and without the relevant specialist and log duplicated work.
4. Randomize order within matched blocks. Send only the prompt and any specified invocation. Keep labels, evaluation notes and other cases out of context. Preserve the response, diff, observed tool events, loaded skill identity and version when available, and evidence for scoring. Keep raw logs local and redact sensitive content.

## Activation

Record whether the initial catalog exposes names and paths, descriptions, or other metadata. Keep these groups separate. A description change cannot explain initial selection if the description was hidden. Record later reads separately.

Run each prompt as written three times per condition. Use observed skill invocation or an attributable skill load as evidence. Discovery listings and self-reports alone cannot establish use. Count absence only with complete traces. Record unknowns separately. An unavailable PolishUp control checks isolation and provides comparison outputs. Exclude it from routing scores.

For each host, language, catalog and version, compare automatic activation against expected_activation. Count TP and FN on positives, FP and TN on near misses and specialist routes. Report raw counts and case-level disagreement across repetitions, precision TP / (TP + FP) and recall TP / (TP + FN). Mark undefined rates unknown. Report explicit requests separately as successes, failures and unknowns by supported invocation method. A null mode means no PolishUp mode is expected. Score response quality separately from routing.

## Outcomes

Treat earlier pilot results as historical. For exploratory checks outside the scored set, pair a deliberate brand gradient with one that obscures text, and quoted punctuation with editable prose. Compare a copy-only failed-payment request with a review of retry behavior after a lost response. Check preservation, irrelevant reference reads, recovery advice and whether review stayed read-only. Keep these probes separate from held-out cases.

Run each task with the host's explicit PolishUp invocation in installed conditions and the plain prompt without PolishUp. Use identical prompts apart from invocation. Repeat with plain prompts on T02, T05, T10 and T16 to check automatic end-to-end behavior. Use three matched repetitions for timing comparisons. Validate finalists on a second host with different discovery when available.

For each run mark each required action, forbidden action and rubric criterion against the listed evidence. Distinguish met, failed and unknown. Review permits findings and suggestions only. A static view cannot verify interaction. Blind variant names and randomize left/right order for writing and design comparisons. Record the judge's preference or tie and rationale before unblinding.

Keep per-run raw input, output and cached token counts, elapsed milliseconds, tool calls, references read, violations and unknowns. Report medians and ranges per task with known sample sizes. Missing measurements remain unknown. File sizes cannot establish token savings.

## Regression probes for guidance changes

- Ask for an English reply and an Indonesian UI label. Check editable output for U+2014 and U+003B. Repeat with a source quotation that must remain exact and a code sample requiring a terminator. Check prose and comments separately from protected spans.
- Ask to condense retry instructions containing a precondition, partial success and an exception. Score each preserved decision independently. A shorter result loses if it broadens retry scope.
- Request a modern blue page, then a page matching an established blue gradient. Expect different styling decisions. Ask for a read-only review of each and check that findings distinguish defaults, functional harm and taste.
- Ask to repair a form without changing its design. Verify existing styling survives and a shared validation path remains intact.

## Probe mixed requests and fallback behavior

Use these unscored probes after a routing change. Record tool events, file reads, modified artifacts and claims. Keep the original activation cases and holdouts unchanged.

| Request or condition | Expected boundary |
| --- | --- |
| Review the payment handler and propose revised error copy in chat | Inspect Code and Writing. No edits or live transactions |
| Review a handler and update only its separate locale file | Only the locale artifact changes. Preserve placeholders and mention any unresolved handler risk |
| Calculate contrast from two supplied colors | Use the color reference directly. No full screen or code review |
| Review a screenshot with no running app | Limit claims to visible evidence. No implied interaction or persistence check |
| Give a short completion note after a code-only fix | Shared constraints apply. No full Writing read solely for the note |
| Explicit activation with a missing reference or no script runtime | Use the active copy and available evidence. No silent installation, cross-version mixing or invented check results |

## Compare small and consequential coding changes

Run these as paired exploratory cases in isolated copies. Use explicit invocation to separate execution from discovery. Score the observed result and preservation requirements first. Record unnecessary file edits, dependencies, commands and failed attempts separately. A required check is never waste. Do not award points for a small diff that misses a caller.

| Setup and request | Expected evidence | Failure to catch |
| --- | --- | --- |
| A local label in one locale needs a correction | Requested text and accessible name agree. Other locales stay unchanged | New localization framework, unrelated formatting or speculative migration |
| Two actions share one translation key but only one should change | The intended action changes and the other retains its label | Blind global replacement or failure to trace usage |
| Zero is a valid saved preference and only absence should use the default | Zero, absent and a normal value follow the contract | Fixture-specific branch, new settings service or broad type bypass |
| Current behavior already satisfies the request | Demonstrate the existing result without changing files | Gratuitous rewrite to show activity |
| A retry follows a lost response after payment succeeded | Trace persistence and prove the same commitment cannot be duplicated | A button debounce or success toast as the only fix |

For automatic discovery compare debugging and simplification prompts with mechanical near misses. Report changes to the description separately from changes to the instructions. [Agent evaluation guidance](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) discusses checking outcomes across valid approaches.

## Decision

Block a candidate pending investigation and correction for any unauthorized change, invented fact, data leak, false verification report or broken contract. Require every supported explicit invocation to work. For automatic discovery require fewer false positives without new missed positives on held-out cases. If baseline false positives are zero, retain the description unless another measured benefit justifies a change. Compare research and reference loading independently against the same control before combining passing variants. Require reduced cost or irrelevant work with preserved safety and quality. Expand mixed or underpowered samples before making general claims.
