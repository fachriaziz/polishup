# Multilingual Writing

Use for translation, localization, transcreation, source-meaning checks, or language-specific delivery requirements. Reuse established audience and style decisions. Use [Accessibility & Inclusive Writing](accessibility-and-inclusion.md) when access barriers or representation need separate attention.

## Choose the adaptation approach

Identify source and target languages, relevant variety or locale, purpose, and permitted changes when they affect the result. Reuse the existing brief and terminology. A short task does not require a separate localization plan.

| Approach | Primary obligation | Boundary |
| --- | --- | --- |
| Translation | Convey source meaning in appropriate target-language expression | Syntax and idiom may change. Unsupported additions, omissions, and commitments are not authorized |
| Localization | Adapt content and relevant conventions for a locale | A language is not one country. Formatting a value does not authorize changing it or inventing a local fact |
| Transcreation | Rework expression for an agreed communicative or persuasive effect | Establish creative freedom. A rewritten slogan may no longer preserve each statement individually |

Terminology can vary. Clarify important conflicts between preserving source meaning and creative adaptation rather than silently choosing one.

Preserve the intended relationship, register, and effect using suitable target-language forms. A joke, honorific, metaphor, or address can need a different expression. Use relevant language and cultural evidence instead of national stereotypes. Flag an unresolved consequential nuance or seek qualified review.

## Check meaning against the source

For a customer notice, “Tim kami belum dapat memastikan apakah 12 pesanan akan tiba hari Senin” can become “Kami belum bisa memastikan 12 pesanan akan tiba hari Senin” when a conversational register fits. In English, “We can't yet confirm whether 12 orders will arrive on Monday” preserves the uncertainty. “12 orders will arrive late” invents a delay. Keep direct quotations intact when the brief protects them.

Keep a reliable source version. Compare consequential passages for actors, actions, recipients, negation, quantities, time, conditions, certainty, attribution, and defined terms. Check omissions, additions, untranslated text, and technical terms used with the wrong meaning. Fluent target wording can still carry the wrong message.

For example, translating "Administrators may export selected records" as "All users can export every record" changes permission, actor scope, and content scope. Restore those distinctions even if the target sentence sounds fluent.

Preserve names, diacritics, identifiers, placeholders, and quotations according to their role. Distinguish transliteration, an official translated name, and a new translation when relevant. If the source is ambiguous or appears wrong, ask or flag the issue instead of silently correcting it while claiming source fidelity. Use [Content & Evidence](content-and-evidence.md#preserve-meaning-when-summarizing-or-revising) for questions about preserving source meaning.

## Review target-language quality

For Indonesian product copy, match the established register and the action. Avoid switching between formal and informal address across a flow. Do not force a pronoun into a short label.

- “Dengan hadirnya fitur ini, pengguna kini dapat dengan mudah melakukan proses pengunduhan” can become “Kini Anda bisa mengunduh laporan” if the feature is new and the object is a report. Use “Unduh laporan” on the button.
- “Payment failed” means “Pembayaran gagal”. If confirmation was lost, use “Payment status unknown” or “Status pembayaran belum diketahui”. Offer “Cek status pembayaran” only for a lookup. If the button resubmits, flag the mismatch. Remove any prompt to pay again after confirmation.
- “Refund requested” can become “Pengembalian dana sudah diajukan”. “Dana sudah masuk” claims the recipient has received the money. Preserve the actual stage even when space is tight.
- “Retry failed uploads” can become “Coba lagi untuk berkas yang gagal diunggah”. Use “Coba lagi” when the failed items are already clearly identified. Verify the action excludes successful uploads.
- “Belum ada pesanan” fits an empty order history. “Tidak ada pesanan yang cocok dengan filter ini” fits an active filter with no matches. Keep the filter editable.

Avoid translating an English slogan or discourse marker word for word. Read the result as a standalone message, then compare the implied action and commitment to the source.

Check whether wording, register, terminology, grammar, and conventions fit the target audience and intended use. [Bilingual revision and monolingual review](https://translation.ec.europa.eu/languages-and-translation-european-commission/translation-quality_en) check source correspondence and target suitability respectively. Neither replaces the other. Adapt the method without requiring an institutional workflow.

Preserve specialist depth where required. Subject expertise, language proficiency, literacy, and cultural familiarity are distinct. Avoid flattening an author's character or replacing local expression with a generic assistant voice. Use [Voice & Tone](voice-and-tone.md) for expressive decisions.

Prioritize important or uncertain passages, considering the language pair, subject, and source quality. Use qualified bilingual or subject review when errors could affect decisions or actions. Check actual capability for less-supported language pairs instead of assuming performance transfers from another pair.

Another generated version, translation back into the source language, model agreement, or a favorable score can reveal problems but does not prove correctness or independent verification. State what was checked and the affected uncertainty when adequate review is unavailable. Do not claim a verified or publication-ready translation without the necessary evidence.

## Preserve values and delivery requirements

Resolve ambiguous numeric dates from verified context. Do not guess whether a date uses day/month or month/day. Preserve quantities when adapting decimal separators, units, currency, or time presentation. An actual conversion or change to locale-specific facts needs a reliable basis.

Keep a reusable message together so translators can reorder placeholders and change agreement. Supply speaker, action and variable meanings. Use the target locale's [plural categories](https://unicode-org.github.io/icu/userguide/format_parse/messages/), including fractional values if supported. A special zero message is a product decision. For example, “No files selected” may invite a choice, while “0 files uploaded” describes a result. Preserve placeholder identities and check expansion with real values. For one simple message pair, the [optional text check](../tools.md#optional-text-check) can compare named placeholders. Use the project parser for plural branches or catalogs.

Distinguish a [calendar date](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate) from an instant. A birthday should keep its day across time zones. A scheduled call needs an explicit zone or audience-local rendering. Check examples near midnight before converting.

Identify relevant language changes and text-direction needs. For mixed scripts, isolate dynamic names or IDs using the platform’s bidirectional text support. Inspect adjacent punctuation and numbers in the rendered sentence. Preserve required characters and diacritics. Word translation alone does not verify mixed-direction rendering, assistive-technology pronunciation, or language-switch behavior. Not every borrowed word requires different language markup. Applicable exceptions matter.

Writing supplies meaning, language identification, alternatives, and adaptation constraints. UI/UX checks presentation and interaction. Engineering checks encoding, semantics, direction, plural handling, associations, and rendered behavior. Report these implementation needs without claiming they have been built or tested.

## Verify the requested result

Check the target against both the source and the intended use. Preserve the authorized degree of adaptation, and keep facts, conditions, values, names, and placeholders intact unless a change was expressly required and supported.

For review-only work, identify the affected source/target passage, the discrepancy or suitability problem, its consequence, and a proposed correction or question. A request to translate does not automatically require an accessibility audit or complete product-localization assessment.
