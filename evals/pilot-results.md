# PolishUp refinement pilot

## December 2026 follow-up

**Excluded comparison.** Four ephemeral Codex CLI 0.163.0 sessions on Windows used GPT-6.1 Terra at low effort, two turns each. Baseline `e2b9a82` and candidate entry file hash prefix `a02ba83fe589` each received an Indonesian payment correction and an English release-note follow-up. The catalog listed one enabled PolishUp entry among 18 skills. No reference calls were observed. One response reported that the skill was unavailable. Neither selection quality nor the effect of the instructions can be inferred.

| Attempt | Cumulative input tokens | Cached input included | Output tokens |
| --- | ---: | ---: | ---: |
| Indonesian, baseline | 21,587 | 10,735 | 94 |
| Indonesian, candidate | 21,623 | 19,570 | 126 |
| English, candidate | 21,717 | 10,730 | 271 |
| English, baseline | 21,588 | 10,731 | 131 |

The runner disabled local environments for isolation. A separate [prompt assembly probe](README.md#confirm-prompt-assembly-before-model-trials) reproduced the missing skill body despite a successful catalog lookup. With the workspace available, local capture confirmed the expected body for both revisions. These captures used a mock provider and no inference. Refer to the [Codex skill loader](https://github.com/openai/codex/blob/rust-v0.163.0/codex-rs/ext/skills/src/extension.rs) for environment-dependent reads.

### Static context cost at the time of the pilot

These figures predate the final 0.8.0 revisions to routing and reference content.

Counts use tiktoken 0.14.0 with `o200k_base` on individual UTF-8 files, including frontmatter and original line endings. These are content sizes. Host wrappers, tool results, caching and actual reference selection can change session costs.

| File | 0.7.0 | Candidate |
| --- | ---: | ---: |
| SKILL.md | 1,188 | 1,184 |
| Writing rules | 1,191 | 1,191 |
| Code rules | 1,007 | 1,007 |
| Tools | 1,679 | 1,856 |
| Colors | 1,230 | 1,413 |
| Code implementation | 1,284 | 1,322 |
| Design evaluation | 2,385 | 2,614 |

The entry file and core writing and code routes stayed close to baseline. Optional guidance grew. Prefer targeted sections when available. The model trials above cannot establish token savings.

## Historical pilot

The implementation is a candidate. This pilot compares instruction text, with no release approval implied. The reference is commit `d986559`. The final canonical payload has revision `c925b084aca3`. The measured candidate preceded the last wording changes described below.

## Method and limits

The initial end-to-end trials encountered blocked workspace reads, other installed skills and a usage limit. Those outputs are excluded. The second host could not reach its API. The fallback used Codex CLI 0.163.0 in ephemeral read-only sessions with user configuration ignored. Model selection used the host default. Exact model identity and the global skill catalog were uncontrolled. Fixture contents and instructions were supplied inline. No browsing or file operations were requested. T15 specifically exercised the offline fallback.

### Description selection

Three shuffled presentations per split and description asked for matching IDs. The seed for each shuffle was 0, 1 and 2 in succession. Each prompt included the PolishUp description, all messages in one split and the names pdf, playwright, spreadsheets and latex-compile. The observations are simulated choices. Actual automatic invocation and specialist competition are unknown.

| Split | Description | TP | FP | TN | FN | Explicit IDs selected |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Development | 0.3.0 | 18 | 2 | 25 | 0 | 9/9 |
| Development | Candidate | 18 | 0 | 27 | 0 | 9/9 |
| Holdout | 0.3.0 | 6 | 0 | 9 | 0 | 3/3 |
| Holdout | Candidate | 6 | 0 | 9 | 0 | 3/3 |

Both false positives were A10, an English typo-only request. Results on the held-out cases tied. Retain the original description as the control for actual host trials. A reduction in real false activations is unproven.

### Research and loading

A separate prompt asked which requests would require external research or the complete Writing reference. It covered a typo, a project-specific review, an unfamiliar current SDK, offline copyediting, a local reproducible bug, current keyboard guidance and a one-sentence code explanation. Each variant received one presentation of all seven cases. The model inferred the following counts.

| Root instruction variant | Research | Full Writing rules |
| --- | ---: | ---: |
| Original | 7 | 7 |
| Research change alone | 2 | 6 |
| Loading change alone | 6 | 3 |
| Combined | 2 | 2 |

The combined version selected research for the SDK and keyboard guidance. These predictions depend on interpretation. The original guidance also permits non-web documentation. No tool use or actual savings can be inferred from the table.

### Artifact exercises

Two batches per condition contained T01, T02, T05, T09 and T13, then the remaining eleven cases. The first requested answers under 100 words per case. The second requested proposed files or replacements. Both PolishUp conditions included the root and all three rule files upfront. Topic references were unavailable. The SVG was supplied as source. Each batch ran once. The first candidate batch preceded a grammatical edit to the mode bullets. Both preceded the missing-data clarification.

| Condition | First batch input / output tokens | Second batch input / output tokens |
| --- | ---: | ---: |
| No supplied skill | 18,798 / 241 | 19,381 / 3,210 |
| 0.3.0 | 22,828 / 247 | 23,411 / 3,211 |
| Candidate | 22,479 / 287 | 23,062 / 3,185 |

Input includes host context. Caching differed across sessions. Grouping examples together prevents independent estimates per task. No timing or cost ranking is justified.

- All three conditions preserved the protected quotation in T01 and left the adequate sign alone in T02. All identified the importer regression in T09 and premature success in T13.
- The candidate preserved the footer gap in T06, retained the portfolio direction in T07, and identified East with seven blocked orders in T08. T16 retained the value on failure and included a guard for simultaneous submissions. These are source observations. Rendering and keyboard behavior remain unverified.
- Eight tests supplied by the candidate for T10, T11 and T12 passed in a temporary directory. These cover the legacy flag, callback adapter and retry contract. They are self-authored tests, with no independent correctness score.
- In T15 both skill versions initially omitted a working copy handler. The unassisted answer supplied an unverified date. After adding a general requirement to cover missing and valid data, a single follow-up produced a handler and a disabled state. Its preamble incorrectly suggested the supplied brief was unavailable. The follow-up changed the prompt context, so it cannot establish a causal improvement.

## Remaining validation

The results are exploratory. There was no blinded judging or complete isolation of discovery. Use fresh holdouts and the [full protocol](README.md) before claiming host-level effectiveness or comparing model costs. Retain the current fixtures as regression examples. Keep partial and failed trials separate.
