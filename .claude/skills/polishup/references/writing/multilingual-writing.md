# Multilingual Writing

Use this guide for translation, localization and creative adaptation. Follow the project's decisions about audience and style. For Indonesian and English, check [local conventions](language-conventions.md#choose-a-language-standard) and [mixed terminology](language-conventions.md#code-switching-and-terminology). See [Accessibility & Inclusive Writing](accessibility-and-inclusion.md) for questions about access or representation.

## Choose the adaptation approach

For localization, start with what people can do in the product. Check the source and target languages, regional conventions and any limits on what you can change. Use the brief and the project's glossary. A short edit rarely needs a separate plan. [Research the target locale](language-conventions.md#research-the-target-locale) when choosing language-specific patterns. For parallel versions, [compare the same decision](language-conventions.md#compare-bilingual-copy).

| Approach | Goal | What to check |
| --- | --- | --- |
| Translation | Express the original meaning in natural language | Change grammar and idioms as needed. Preserve claims, conditions and commitments |
| Localization | Adapt wording and conventions to a particular audience | Check the region as well as the language. Preserve values when changing their format and verify local facts |
| Transcreation | Rewrite creative work to have the intended effect on a new audience | Agree on how much can change. A new slogan may convey a different promise |

Ask which goal takes priority if a creative change would alter an important claim. A joke, title or form of address may need different wording to preserve the relationship between writer and reader. Check how the intended audience uses the language. Avoid assumptions based on nationality.

## Check meaning against the source

Consider a delivery notice. “We can't yet confirm whether 12 orders will arrive on Monday” can become “Kami belum bisa memastikan apakah 12 pesanan akan tiba pada hari Senin.” Both versions leave the arrival date open. “12 orders will arrive late” invents a delay.

Keep the source handy. Compare who does what, who receives it, how much, when and under which conditions. Check negation, certainty, attribution and defined terms. Look for omissions, additions, untranslated text and technical terms used in the wrong sense.

For example, “Administrators may export selected records” limits both who can export and which records they can export. “All users can export every record” removes both limits.

Preserve names, diacritics, identifiers, placeholders, and quotations according to their role. Distinguish transliteration, an official translated name, and a new translation when relevant. If the source is ambiguous or appears wrong, ask or flag the issue instead of silently correcting it while claiming source fidelity. Use [Content & Evidence](content-and-evidence.md#preserve-meaning-when-summarizing-or-revising) for questions about preserving source meaning.

## Review target-language quality

Resolve an ambiguous translation by checking what the control does. “Apply” can mean “Terapkan” for a filter or “Lamar” for a job. Use the same term for the same action in labels, help and error messages.

In Indonesian, keep the form of address consistent throughout a task. A product announcement might say “Kini Anda bisa mengunduh laporan.” The button only needs “Unduh laporan”. In a casual app, “Yuk, buat daftar pertama” can welcome a new user. After a failed save, “Daftar belum tersimpan” tells them what happened.

| English | Indonesian | When to use it |
| --- | --- | --- |
| Payment failed | Pembayaran gagal | The failure is confirmed |
| Payment status unknown | Status pembayaran belum diketahui | Confirmation is missing. The payment may have gone through |
| Check payment status | Cek status pembayaran | The button looks up the payment. Flag a button that submits it again and remove prompts to pay again after confirmation |
| Refund requested | Pengembalian dana sudah diajukan | The request has been submitted. “Dana sudah masuk” would mean the money has arrived |
| Retry failed uploads | Ulangi unggahan yang gagal | Retry only the files that failed. Use “Coba lagi” if the list already shows just those files |
| Upload queued | Unggahan masuk antrean | The upload is waiting to start |
| File uploaded | Berkas sudah diunggah | The upload is complete |
| No orders yet | Belum ada pesanan | The order history is empty |
| No orders match these filters | Tidak ada pesanan yang sesuai dengan filter ini | The current filters exclude all orders. Let people change the filters |

Read the translated message on its own, then compare it with the source. Check whether the wording sounds natural, preserves the writer's [voice](voice-and-tone.md) and makes the same promise. Be especially careful with slogans and idioms. [Bilingual revision and monolingual review](https://translation.ec.europa.eu/languages-and-translation-european-commission/translation-quality_en) answer different questions.

Readers may know the subject well but be less familiar with the language or local conventions. Keep the technical detail they need. If an error could change a decision, seek review from someone who knows the subject and the language pair. Check each language pair separately.

Translating back into the source language, consulting another model or checking a quality score can reveal problems. None proves the translation is correct. Explain what you checked and what remains uncertain. Only call a translation ready to publish if the review supports that claim.

## Preserve values and delivery requirements

Use the source to check whether a date lists the day or month first. If the order is unclear, ask. Keep amounts and times unchanged when adapting decimal separators, units and currency formats. Verify any conversion or change to local facts.

Keep a reusable message together. Check each translation placeholder for changes to its name, delimiters or count. Allow reordering for natural grammar. Supply speaker, action and variable meanings. Use the target locale's [plural categories](https://unicode-org.github.io/icu/userguide/format_parse/messages/), including fractional values if supported. A special zero message is a product decision. For example, “No files selected” may invite a choice, while “0 files uploaded” describes a result. Check expansion with real values. For one simple message pair, the [placeholder check](../tools.md#check-missing-placeholders) can locate differences in named variables. Use the project parser for plural branches or catalogs.

Distinguish a [calendar date](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate) from an instant. A birthday should keep its day across time zones. A scheduled call needs an explicit zone or audience-local rendering. Check examples near midnight before converting.

Identify relevant language changes and text-direction needs. For mixed scripts, isolate dynamic names or IDs using the platform’s bidirectional text support. Inspect adjacent punctuation and numbers in the rendered sentence. Preserve required characters and diacritics. Word translation alone does not verify mixed-direction rendering, assistive-technology pronunciation, or language-switch behavior. Not every borrowed word requires different language markup. Applicable exceptions matter.

Use Writing to check meaning, language, alternatives and what may change. Use UI/UX to check how the text looks and how people interact with it. Use Code to check encoding, semantics, text direction, plural forms, label associations and rendering. Distinguish recommendations from changes you've made and tested.

## Verify the requested result

Check the target against both the source and the intended use. Preserve the authorized degree of adaptation, and keep facts, conditions, values, names, and placeholders intact unless a change was expressly required and supported.

For a review, show the source and translation side by side. Explain the issue, its effect and how to fix it, or ask about the missing context. Keep the review within scope. A translation alone rarely calls for a full accessibility or localization audit.
