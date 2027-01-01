# Content Structure

Use to organize information, develop paragraphs, connect ideas, and choose formats. Reuse the purpose, audience, and content. Preserve a structure that already works.

[Prerequisites](#order-prerequisites-and-explanations) · [Technical docs](#document-a-working-path) · [Headings](#use-headings-for-navigation) · [Format](#choose-a-presentation-format) · [Repetition](#remove-repetition-and-check-structure)

## Choose a content structure

Organize around the reader's task and the relationships in the material, rather than the order in which notes arrived. Select and combine structures as needed:

| Reader need | Useful structure | Condition to preserve |
| --- | --- | --- |
| Get an answer, decide, or act | Main information or decision, essential conditions, then basis or next steps | Put indispensable explanation first if an immediate answer would mislead |
| Understand a concept or mechanism | Necessary concepts, their relationships, and a useful example | An example can precede abstraction. Omit background that does not help |
| Follow an analysis or argument | Questions, distinctions, evidence, and implications in a sequence readers can evaluate | A recommendation may lead with its conclusion. An exploratory analysis can develop toward one |
| Compare options | Consistent criteria across options, or one coherent account per option | Criterion-based comparison aids direct evaluation. Whole-option accounts preserve context. Do not invent symmetry in evidence |
| Follow events or a process | Time, dependency, perspective, or meaningful stages | Narrative can reorder events deliberately. Make needed time shifts clear. Chronology does not prove causation |
| Look up information | Distinguishable categories, predictable labels, and direct routes to detail | Lookup and learning require different reading paths |

A short message may need connected sentences. A long reference may need headings and navigation. An introduction, conclusion, or visible outline is not required solely to satisfy a template.

## Plan or review the structure

For complex writing, define what each section does: explain a problem, show how something works, compare options, address an objection, or support a decision. A topic list alone does not explain their connection. Keep planning internal unless an outline is requested.

When revising, identify what each paragraph says and what it does. This reverse outline can reveal missing connections, duplicated purposes, overloaded sections, or important information arriving late. It is unnecessary for an already clear short message.

Move, combine, split, or remove material to solve the identified problem. Check nearby transitions and cross-references afterward. Temporary drafting headings can be removed from the final piece. Retain an overview and detailed treatment when they serve different reading needs.

## Order prerequisites and explanations

Provide a necessary definition, prerequisite, or condition before readers use it. For procedures, distinguish prerequisites, actions, expected results, and alternatives. Background information is not an action step.

Keep consequential exceptions beside the instruction or claim they limit, before a decision or action. A remote footnote cannot repair a misleading summary or comparison table.

Explain complex material in usable stages. Connect new concepts to established information, retain necessary relationships in the main text, and make optional derivations or tangents separately accessible when useful. Do not assume a working link, interactive disclosure, or second document is available.

An overview should orient without repeating every section. A closing should resolve a question, explain an implication, or provide a needed next step. Omit a recap that adds nothing. Narrative and reflection can intentionally leave questions open.

Check independent entry points: a section link, summary, or forwarded excerpt may lose preceding context. Keep the conditions needed to interpret the passage available there.

## Document a working path

Choose the reader's job. A quickstart needs a working first result. A reference needs accurate defaults, constraints and failure behavior. A migration guide needs the affected versions, changed behavior and transition path. Skip an invented FAQ or architecture overview that only restates the introduction.

For [procedures](https://developers.google.com/style/procedures), give the location before the action when it matters. Mark optional branches where readers choose them. Put an irreversible consequence before the committing step. At a consequential checkpoint, describe the observable result and what to do if it differs. A job ID confirms submission. Tell readers where to check completion.

For commands, distinguish input from output. Explain [placeholders](https://developers.google.com/style/placeholders) before the first command readers may copy. Use safe sample values and state any required directory, environment or shell. Never present illustrative output as an observed run.

Trace one example from prerequisites to output. Match the shipped version, import, option names, working directory, permissions and result shape. A local checkout might expose a private helper absent from the installed package. Say which environment the example assumes. Check that troubleshooting changes the condition that caused the failure.

For updates, trace changed names, defaults and return values into affected examples and links. Correct the canonical source of generated docs. Preserve examples that teach a distinct case. Omit unsupported flags, imaginary configuration and links to sections that do not exist.

For release notes, match claims to the shipped version, platform and eligible users. Check whether availability depends on a flag or rollout. If an old help page conflicts with the release record, verify which applies. Keep planned work separate. When correcting only a version number, preserve verified commands and conditions.

## Develop focused paragraphs

Use a paragraph to explain a relationship, develop a claim, compare possibilities, depict a moment, or serve another identifiable purpose. Split when its focus changes or a useful boundary helps. Combine fragments when separation obscures their relationship.

Develop the point with relevant detail and make its significance understandable. Explain what examples show. Remove an ending that merely repeats the opening. Explanations, arguments, and sensory scenes need different kinds of development.

An early topic sentence often helps informational writing. A delayed point, dialogue turn, or brief emphasis paragraph can serve another purpose. Avoid fixed sentence counts, equal lengths, or mandatory claim-evidence-analysis patterns.

## Connect ideas explicitly

Check that ideas form an understandable whole and that sentences connect clearly. Transition words cannot repair missing reasoning or the wrong order.

Identify the actual relationship: elaboration, contrast, qualification, cause, consequence, example, time, or scale. Use a precise repeated term, bridging sentence, reordering, or missing explanation as appropriate. Apply the target language's discourse conventions. Do not impose English information order everywhere.

Do not add a connector to every sentence. Use words such as "however", "therefore", or "also" where the relationship needs to be stated. Let sentence order and shared terms carry connections that are already clear.

"Both options reduce setup work. However, there are differences" leaves the comparison unspecified. "Both options reduce setup work, but the second requires training" states a useful difference, if supported by the material.

Do not use "therefore" to imply a causal inference the evidence lacks. Repair the underlying claim with [Content & Evidence](content-and-evidence.md). Preserve useful transitions and organizational signals. Removing them can make relationships harder to understand.

## Use headings for navigation

Use descriptive headings to help readers scan, return, or start at a topic. Nest sections by actual relationships and keep comparable topics at the same level. Avoid a heading for every paragraph or a complex hierarchy for a short piece.

Read headings together to inspect selection cues, overlaps, and omissions. Then check the body for adequate explanation. A good outline does not prove that the content is complete.

When the medium supports semantics, use actual heading levels rather than bold alone. Descriptive headings and correct markup are separate requirements. WCAG 2.4.6 concerns the topic or purpose of provided headings and labels. 1.3.1 addresses programmatically determinable structure and relationships. Text wording alone does not establish semantic implementation. Consult [Accessibility & Inclusive Writing](accessibility-and-inclusion.md#apply-relevant-standards) when standards interpretation is needed.

Give each document a clear purpose. Split for distinct tasks or independent lookup needs, not length alone. Add contents or direct links when they help readers find information. Link labels should remain meaningful outside the sentence.

## Choose a presentation format

Preserve the requested format unless it impairs the task. Explain a consequential change.

| Format | Use for | Check |
| --- | --- | --- |
| Paragraphs | Explanation, qualification, interpretation, or narrative continuity | Avoid dense topic changes and unnecessary conversion into bullets |
| Ordered list | Sequence, rank, or dependency | Do not number optional or unordered material as required steps |
| Unordered or description list | Distinct items, conditions, options, or terms | Clarify categories and whether requirements mean all or any. Limit unnecessary nesting |
| Table | Comparison across consistent attributes or row-column lookup | Keep cells comparable and qualifications visible. Check narrow and linear reading |
| Example or illustration | A relationship that benefits from a concrete explanation | Explain the relevant connection. Avoid decorative or repetitive examples |

Avoid "first", "second", and "third" narration when it merely forces related ideas into slots. Use a list for items readers need to inspect separately, or connected paragraphs for an explanation. Preserve meaningful sequences and comparisons.

Place an example where readers can connect it to the principle. Use a contrasting example only when it explains a meaningful boundary. Diagrams and charts can help, but preserve essential interpretation and appropriate text alternatives. Do not require a new visual for every explanation.

Apply [Writing rules](rules.md#required) to formatting. Retain emphasis that improves selection or meaning. Remove it when it makes no useful difference.

## Remove repetition and check structure

Judge information density as well as length. A short paragraph can pack in unexplained concepts. A longer example may be easier to understand. Explain or regroup before removing necessary distinctions.

Merge sections that repeat the same point without a distinct purpose. Retain repetition that supports independent reading or an intentional narrative effect, and keep repeated facts consistent. Symmetrical sections or recurring constructions are review signals, not proof of poor quality or AI authorship.

Use only the checks relevant to the change: trace dependencies, inspect headings, compare adjacent paragraphs, or test table comparability. After moving or shortening text, check qualifications, references, captions, and meaning. In a structural review, identify the passage, likely difficulty, and justified repair. Inspection does not establish measured reader understanding.
