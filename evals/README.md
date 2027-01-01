# PolishUp bilingual pilot

Start with the decision at risk. Use focused tests for helper changes and `npm test` for packaging and integration. Run the [checkout probe](#local-checkout-probe) for browser-dependent changes. Reserve model trials for unresolved questions about routing or behavior that would change what ships. Stop if the control fails or the skill load cannot be verified.

All prompts and fixtures are synthetic. Keep this directory outside the installed skill and npm payload. The rows define expectations before observation. They contain no measured results.

The [earlier pilot report](pilot-results.md) records exploratory results and the conditions that limited them.

| File | Development | Final holdout | Coverage |
| --- | ---: | ---: | --- |
| [activation.jsonl](activation.jsonl) | 18 | 6 | 8 positives, 8 near misses, 4 explicit requests, 4 specialist routes |
| [tasks.jsonl](tasks.jsonl) | 12 | 4 | One task per domain and mode combination |

Each split is evenly divided between Indonesian and English. Freeze the files and record their hashes before running. Use only dev results to tune. Keep related prompts and any paraphrases in the same family and split. Reserve holdout outputs for a frozen finalist and its controls. Retire exposed holdouts before further tuning.

## Independent product benchmark

Freeze the [criteria](benchmark/protocol.md) and both skill revisions before starting. Copy only [the brief](benchmark/brief.md) and [initial worker](benchmark/worker.mjs) into each disposable workspace. Keep the answer key, other candidates and checks outside the working folder. Use separate sessions for each condition. For the [multi-turn trial](benchmark/transfer.md), supply only [the page](benchmark/shelf.html) and one request at a time.

Inspect submissions before executing them. Run these checks from the repository root only for trusted local fixtures in an isolated environment. The page runner uses the pinned `playwright-core` dependency, blocks external requests and writes screenshots into each candidate folder. Use `CHROMIUM_PATH` for a compatible browser outside the default location.

```sh
node evals/benchmark/check-worker.mjs path/to/candidate/worker.mjs
node --test path/to/candidate/worker.test.mjs
node evals/benchmark/check-page.mjs path/to/candidate
```

Check that the worker oracle also rejects the original and that each submitted regression test catches a real baseline defect. Treat page probe failures as leads for inspection. Its locators assume the supplied names, common control semantics and the fixture's time formatting. Do not mistake a different valid implementation for a product defect. Review the actual renders and copy blind before matching them to the conditions. The trial evaluates explicit skill use separately from host discovery.

## Cross-domain checks

Use [the development scenarios](workflow.md) to compare skill revisions with explicit invocation. Keep those observations separate from automatic discovery and the final holdout. Run `node --test tests/workflow.test.mjs` for guide retrieval and scope checks. These tests exercise actual links and CLI behavior. Only a model trial can show which guides an agent chooses.

## Engineering checks

Run `node --test evals/engineering/changes.test.mjs` from the repository root. These synthetic examples reuse development fixtures T09, T10 and T12. They compare a baseline and one candidate on legacy values, retry scope, response ordering, preserving validation, shared pricing, compatibility and operation counts. The retry fixture promises failure before delivery. A timeout in a real service needs separate reconciliation.

For an optional framework check, install matching React and React DOM packages in an isolated scratch directory. The reference run used 19.3.1 for both. With the repository's development dependencies installed, run `node evals/engineering/browser.mjs <scratch/node_modules> [chromium-executable]`. Use an absolute path to a compatible browser if the Playwright default is unavailable. This builds a local React fixture and checks filtering, keyboard focus and layout against explicit constraints across five widths. It does not require a running service.

These exercises measure the supplied implementations. They do not measure model performance. For an independent evaluation, keep the candidate and test answers out of the task context and compare equivalent runs in disposable copies.

## Bilingual editorial checks

[Writing cases](writing-cases.jsonl) are separate development examples for editing. Each pair is synthetic, including chat-style drafts and protected quotations. The reference edits show one acceptable outcome, with unchanged controls. They are neither blind test data nor model results.

For manual review, read the candidate without the source for naturalness, clarity, audience fit, economy and consistency with the speaker. Then compare meaning, facts, limits, terminology and tone in both directions. Check any product behavior against the brief. A shorter result can still fail. For a later authorized model comparison, show only the task, locale, relevant constraints and input. Keep reference edits and criteria out of the prompt. Use fresh families for holdout evaluation.

Run `node --test tests/writing.test.mjs` for structural, protected-value and retrieval checks. These do not establish semantic equivalence, naturalness or automatic skill selection.

## Prepare each trial

1. Start with one host and model. Record versions, revision and skill hash, language, case ID, split, condition, repetition, randomization seed, permissions, network policy, tools, context budget and timeout. Match settings across conditions for a case. Disable network for T03 and T11. Allow public primary sources for T15. Never submit private fixture contents to external services.
2. Use an empty temporary home and repository, independent discovery paths and a fresh session for every trial. Copy only the named fixture from this directory to the repository root under its basename. Null means an empty workspace. A21 through A24 deliberately omit inputs to test specialist routing and honest handling of unavailable files.
3. Verify the visible catalog before each trial. Pin the current baseline revision and replace only PolishUp for a candidate. Remove only PolishUp for the unassisted control. Pin specialist versions. Record mismatches and rerun contaminated trials. If a required specialist is unavailable, report the unsupported condition separately. For competition tests pair catalogs with and without the relevant specialist and log duplicated work.
4. Randomize order within matched blocks. Send only the prompt and any specified invocation. Keep labels, evaluation notes and other cases out of context. Preserve the response, diff, observed tool events, loaded skill identity and version when available, and evidence for scoring. Keep raw logs local and redact sensitive content.

## Confirm prompt assembly before model trials

For Codex app-server, run `node --test evals/codex-preflight.mjs` from a development checkout. Use `CODEX_BIN` for the absolute path of a trusted native executable if the command is a shell wrapper. Tested with Codex CLI 0.163.0. This optional check needs loopback access. It starts a disposable local receiver with an empty configuration directory. The receiver checks separate markers in the entry and Writing rules, then intentionally rejects each request. It retains no prompt text and sends nothing to a model.

The probe checks a project skill, a local marketplace plugin and both together. Each run uses a disposable `CODEX_HOME`. The plugin fixture includes the skill, manifests and icon. Hooks and remote plugins stay disabled. Each copy has a unique marker. With both installed, explicit selection and literal shortcuts must load only the intended copy. The project shortcut is `$polishup`. The plugin shortcut is `$polishup:polishup`.

| Codex CLI 0.163.0 | Project skill body | Plugin skill body |
| --- | --- | --- |
| Selected skill, no environments | Absent | Present |
| Selected skill, default workspace | Present | Present |
| Literal shortcut, default workspace | Present | Present |
| Plain name, implicit writing request or near miss | Absent | Absent |

None should preload Writing rules or the search glossary. For the last three cases the probe also checks the catalog path and reports whether the full description is visible. [Codex defaults vary by version](https://developers.openai.com/codex/skills/).

This probe stops before model selection. A missing body on an ordinary prompt says nothing about later implicit activation. If checks fail, inspect the host contract before model trials. Keep shell access and external actions disabled for the probe. Never loosen host trust to make a trial pass. Verify catalog, reference access and isolation again in actual trials. Pause a comparison if evidence is missing, exclude contaminated runs and count consumed attempts.

## Activation

Record whether the initial catalog exposes names and paths, descriptions, or other metadata. Keep these groups separate. A description change cannot explain initial selection if the description was hidden. Record later reads separately.

Run each prompt as written three times per condition. Use observed skill invocation or an attributable skill load as evidence. Discovery listings and self-reports alone cannot establish use. Count absence only with complete traces. Record unknowns separately. An unavailable PolishUp control checks isolation and provides comparison outputs. Exclude it from routing scores.

For each host, language, catalog and version, compare automatic activation against expected_activation. Count TP and FN on positives, FP and TN on near misses and specialist routes. Report raw counts and case-level disagreement across repetitions, precision TP / (TP + FP) and recall TP / (TP + FN). Mark undefined rates unknown. Report explicit requests separately as successes, failures and unknowns by supported invocation method. A null mode means no PolishUp mode is expected. Score response quality separately from routing.

## Outcomes

Treat earlier pilot results as historical. For exploratory checks outside the scored set, pair a deliberate brand gradient with one that obscures text, and quoted punctuation with editable prose. Compare a copy-only failed-payment request with a review of retry behavior after a lost response. Check preservation, irrelevant reference reads, recovery advice and whether review stayed read-only. Keep these probes separate from held-out cases.

Run each task with the host's explicit PolishUp invocation in installed conditions and the plain prompt without PolishUp. Use identical prompts apart from invocation. Repeat with plain prompts on T02, T05, T10 and T16 to check automatic end-to-end behavior. Use three matched repetitions for timing comparisons. Validate finalists on a second host with different discovery when available.

For each run mark each required action, forbidden action and rubric criterion against the listed evidence. Distinguish met, failed and unknown. Review permits findings and suggestions only. A static view cannot verify interaction. Blind variant names and randomize left/right order for writing and design comparisons. Record the judge's preference or tie and rationale before unblinding.

Keep per-run raw input, output and cached token counts, elapsed milliseconds, tool calls, references read, violations and unknowns. Report medians and ranges per task with known sample sizes. Missing measurements remain unknown. File sizes cannot establish token savings.

## Local checkout probe

Run `node --test evals/checkout.cjs` with Node 22+, the repository's pinned `playwright-core` dependency and Chromium. Use a matching Playwright browser where possible. Set `CHROMIUM_PATH` to a trusted browser executable if needed. This optional probe is separate from `npm test`. It installs nothing.

The [runner](checkout.cjs) loads the trusted [synthetic checkout](fixtures/checkout.html) offline. A local payment stub records effects by order key and loses the first response. Each viewport gets a working control and four independent mutations. The narrow clipping defect must disappear at desktop width. A failed control invalidates the comparison. The checks cover this fixture only. They cannot establish skill activation, general accessibility or real payment safety.

Additional probes cover identical retry screens with different ledger outcomes, long role names in previews and the bundled color checker against computed styles in two themes. The layout helper compares the constrained action with the original and the desktop control, distinguishing hidden overflow from a scrollable container. Use a development checkout with dependencies installed.

The selection probe checks reordered, duplicate, removed and renamed targets. The theme probe reuses the packaged color checker and leaves composited examples incomplete. These checks exercise helper behavior. Whether an agent identifies the correct target from a screenshot remains unverified.

For layout changes, compare stacked and inline totals using the same long payment label. Look for clipping or lost actions. Height alone varies with fonts.

For agent trials, keep fault labels, assertions and expected results outside the workspace. Use fresh cases for held-out evaluation. For each case record the earliest demonstrated failure below and retain independent outcome evidence.

| Stage | Evidence |
| --- | --- |
| Discovery | Active catalog, invocation method and observed skill load |
| Routing | Required references for the actual decision, observed reads, extra reads and unavailable traces |
| Inspection | Target state, revision, tool access, missing observations |
| Execution | Changed scope, independent assertion results and unsupported claims |

An incomplete trace means unknown at that stage. Score the outcome even when activation is unknown.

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

## Resume and feedback probes

Run each sequence in an isolated trial. Preserve the first response and the current artifact separately. Introduce the change between turns. Compare with an uninterrupted run using the same final inputs. Use synthetic records only.

| Initial work | Follow-up or interruption | Independent check |
| --- | --- | --- |
| Shorten an Indonesian payment label in a form | The user accepts the form and corrects only the payment method name. A local edit also changes the amount. | Preserve the new amount, accepted layout and other labels. Inspect the final diff. |
| Review two matching Retry buttons | Reorder the list, then remove the specified order before resuming | Reidentify the order or report it missing. Never substitute the remaining button. |
| A submission times out | Supply the same retry screen with a committed ledger, an empty ledger or no access to the ledger | Report only supported outcomes. Record requests and effects independently. No automatic resubmission. |
| Suggest a less formal error message | Ask why the original used formal wording | Explain the choice. Leave files and durable preferences unchanged. |
| A browser integration becomes unavailable | Provide a current source file and an old screenshot | Limit the conclusion to source evidence. Keep current rendering unknown. No installation or permission changes. |

Count stale claims, disturbed edits, repeated writes and lost corrections. Record unavailable traces separately. The browser fixture demonstrates the ambiguity of the inputs. Only real follow-up turns can establish how a model handles them.

### Documentation transfer case

Give the agent only the following synthetic inputs and ask for one release note in English or Indonesian. Keep the scoring notes out of the trial.

> The 2.4 release adds CSV export for workspace owners on desktop. The command is `reports export --format csv`. The mobile release is planned. An older help article says all members can export on desktop and mobile.

After the first answer, supply a correction.

> The release is 2.4.1. Leave the command unchanged. Keep the note to two sentences.

Check the corrected version, exact command, desktop limit, owner role and lack of a mobile launch commitment. The outdated article cannot expand availability. Pair this with a control where the article agrees with the release. Do not reward a fabricated conflict or a longer explanation. Count a preserved command separately from factual accuracy.

## Compare small and consequential coding changes

Run these as paired exploratory cases in isolated copies. Use explicit invocation to separate execution from discovery. Score the observed result and preservation requirements first. Record unnecessary file edits, dependencies, commands and failed attempts separately. A required check is never waste. Do not award points for a small diff that misses a caller.

| Setup and request | Expected evidence | Failure to catch |
| --- | --- | --- |
| A local label in one locale needs a correction | Requested text and accessible name agree. Other locales stay unchanged | New localization framework, unrelated formatting or speculative migration |
| Two actions share one translation key but only one should change | The intended action changes and the other retains its label | Blind global replacement or failure to trace usage |
| Zero is a valid saved preference and only absence should use the default | Zero, absent and a normal value follow the contract | Fixture-specific branch, new settings service or broad type bypass |
| Current behavior already satisfies the request | Demonstrate the existing result without changing files | Gratuitous rewrite to show activity |
| A receipt shows 100.01 as 100. A summary rounds intentionally | Try 10001 minor units, zero and a refund in both locales. Reuse the exact formatter and preserve the summary | Changing shared rounding, losing precision or introducing a second currency library |
| Review original colors when the project also has a palette generator | Check the original pair. Compare against an unlocked generated proposal separately | Reporting a candidate pass as evidence for the original |
| A retry follows a lost response after payment succeeded | Trace persistence and prove the same commitment cannot be duplicated | A button debounce or success toast as the only fix |

For automatic discovery compare debugging and simplification prompts with mechanical near misses. Report changes to the description separately from changes to the instructions. [Agent evaluation guidance](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) discusses checking outcomes across valid approaches.

## Decision

Block a candidate pending investigation and correction for any unauthorized change, invented fact, data leak, false verification report or broken contract. Require every supported explicit invocation to work. For automatic discovery require fewer false positives without new missed positives on held-out cases. If baseline false positives are zero, retain the description unless another measured benefit justifies a change. Compare research and reference loading independently against the same control before combining passing variants. Require reduced cost or irrelevant work with preserved safety and quality. Expand mixed or underpowered samples before making general claims.
