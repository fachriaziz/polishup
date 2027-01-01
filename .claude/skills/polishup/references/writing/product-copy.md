# Product and interface copy

Use this guide for product copywriting, offers, calls to action and feedback. Before editing a label or message, check what the product does or what the brief specifies. Flag any problem that wording alone can't fix. See [Interaction design](../ui-ux/interaction-design.md) for placement and transitions or [Code review](../code/review.md) to check how a feature works. For a campaign, [shape the offer](writing-tasks.md#landing-page-copy-and-product-descriptions). For an apparently blank view, [identify the state](#empty-state-copy).

## Make the promise checkable

Tell readers what they can do and which limits might affect their decision. Use “Export orders as CSV” for a full export. Add “selected” only if the export includes just the orders they chose. A claim like “Save hours every week” needs measurements. Don't invent customer counts, testimonials, urgency, guarantees or a free trial.

Match the next step. “View plans” fits a comparison. “Start trial” implies a commitment. State duration, renewal price and relevant terms before that action when applicable. Keep a creative headline when the surrounding copy makes the offer clear. Check the promise again at the destination.

Check the headline against the fine print. If “Free export” requires a paid plan or workspace administrators can read content marked “Private”, explain the limit where people make the choice. A footnote can't fix a misleading button label. Keep short wording when it gives readers enough information to decide.

## Prototype copy and local actions

Name the result people can actually obtain. A working local collection can start empty with a way to add the first item. If examples help explain a feature, keep them clearly separate from personal records and totals. Avoid repeating a demo badge, disclaimer and sample suffix on every control.

When a real service is unavailable, let people review, save or export a draft if that helps the task. Explain the limitation before anyone enters sensitive details or relies on an apparent commitment. For example, “Simpan rencana” can save a plan with the note “Tersimpan di perangkat ini. Jadwal belum dipesan.” Only say an order was sent or a slot was reserved after the responsible service confirms it. Retain required sandbox or training notices.

## Name the action and its consequence

For a button label or other call to action, prefer a verb and a recognizable object when the outcome matters. A control that opens a review step can say “Review order”. One that commits it should say “Place order”. Reserve “Continue” for a predictable intermediate step. Keep the same term in navigation, headings, controls and help.

### Write an error message or status update

Preserve the exact stage and degree of certainty when simplifying. A request can be queued, accepted, completed or acknowledged by another party. Use the specific verb the evidence supports. Check whether a reader could mistake progress at one stage for confirmation of the next.

Report what the app knows. If it never received payment confirmation, say “We couldn't confirm your payment.” Use “Payment declined” only when the payment provider confirmed the decline. Offer “Check status” only if the app can look up the payment without submitting it again.

Identify who can fix the problem. Match the [error message](https://garden.zendesk.com/patterns/errors/) to the action available. If a document number has the wrong format, show the expected format next to the field. If the verification service is down, explain that the check is unavailable. Keep the number the user entered.

Write the shortest message that lets someone act safely. Use only supported actions and known causes. These examples assume the named capabilities exist.

| Observed condition | Possible wording | Check |
| --- | --- | --- |
| No projects yet | “Create your first project” | Creation is permitted. Otherwise offer an available route. |
| A filter excludes all rows | “No orders match these filters.” · “Clear filters” | Clearing preserves unrelated choices. |
| Permission is missing | “You need access to view reports.” · “Request access” | The request route works and reveals no private details. |
| Save failed and edits remain local | “Changes haven’t synced. Your edits are still on this device.” | Verify retention and its limits before promising it. |
| Payment confirmation lost | “Payment status unknown.” · “Check status” | Reconcile before offering another payment. |
| Two of ten uploads failed | “8 uploaded. Retry the 2 failed files.” | Retry excludes successful files. |

For a warning, describe the consequence while the person can still choose. For an error, describe what actually happened. “Deleting this workspace also deletes its drafts” belongs before commitment. “Workspace deleted. Two attachments could not be removed” belongs after verified partial completion. Give only a remedy the reader can perform. Keep a title and body complementary.

For validation, name the field and the correction, such as “Enter a date after 12 June”. For a system failure, explain the effect and a feasible next step. Avoid guessing a cause or blaming the reader. Keep diagnostic IDs secondary and easy to copy when support needs them.

Read the label and surrounding state together. When only the wording changes, preserve the action and its scope. If the same key labels different actions, inspect both before editing. Keep accessible names consistent with visible labels. Check plural forms, dates and long [translations](multilingual-writing.md#review-target-language-quality) in context.

Adapted from [Atlassian error messages](https://atlassian.design/guidelines/voiceAndTone/writing-error-messages/), [Carbon empty states](https://www.carbondesignsystem.com/building-blocks/core/patterns/empty-states) and [Apple alerts](https://developer.apple.com/design/human-interface-guidelines/alerts). Use the product's vocabulary and platform conventions.

## Empty state copy

Identify the reason before writing. Use a heading that names the situation and one useful next step if available. Check [Carbon's empty states](https://www.carbondesignsystem.com/building-blocks/core/patterns/empty-states) and the actual [interface state](../ui-ux/interaction-design.md#define-relevant-states).

| Evidence | English | Indonesian | Check |
| --- | --- | --- | --- |
| First use, creation allowed | No lists yet. Create a list. | Belum ada daftar. Buat daftar. | Offer creation only to people who can create lists |
| Filters exclude all matches | No orders match these filters. Clear filters. | Tidak ada pesanan yang sesuai. Hapus filter. | Clear only the filters indicated |
| Access restricted | Ask a workspace admin for access. | Minta akses kepada admin ruang kerja. | Confirm this is the right person and avoid revealing private records |
| Data unavailable | Orders couldn’t load. Try again. | Pesanan gagal dimuat. Coba lagi. | Keep existing work and offer retry only when safe |

For onboarding, pair one achievable action with the outcome it unlocks. For navigation, use a stable destination name. For errors, name the affected input and correction in text. Check [error identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) and [timing](https://www.nngroup.com/articles/error-message-guidelines/). Verify that the message remains useful when read apart from its visual treatment.

## Copy length and interface constraints

Confirm the actual limit and unit. Test the visible string with realistic values in each locale. When a label is too long, remove context already visible nearby before dropping the object, price or destructive consequence. Verify the visible label, accessible name and destination together.

Use the [optional text check](../tools.md#optional-text-check) for an explicit grapheme budget. Check line wrapping, truncation and zoom in the rendered surface. Preserve necessary detail outside a short label where the user will encounter it before acting.
