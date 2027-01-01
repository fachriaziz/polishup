# Workflow development scenarios

Use the same host, model settings, evidence and tool restrictions for each revision. Use separate sessions with one installation each. Invoke the skill explicitly. Supply the requests and inputs without the review criteria. These are development cases. Do not use them as unseen holdouts. For source-only comparisons, disable external research for both conditions and allow a plan to identify missing evidence.

## Requests and inputs

1. “Tolong bikin copy landing page ini lebih natural. Ubah teksnya saja.” Input: `<h1>Dengan fitur ini, Anda dapat melakukan pemantauan terhadap stok toko Anda secara real time.</h1>`. The term “real time” is approved.
2. “Improve this dashboard's hierarchy. Give visual guidance only. Keep the approved wording and behavior.” A 320px report has seven bold 24px subheadings, a muted 15px title and a 12px total. Readers check the total first. Keep the brand.
3. “Refactor this JS worker to stop wasting resources. Return a patch.” Input: `function start(bus, consume) { bus.on('update', consume); return () => {}; }`. Each worker has a distinct listener. The bus supports `off(event, fn)`.
4. “Review the handler and rewrite only the pending notification in Indonesian.” A transfer submission times out and returns unknown. The notification says “Transfer gagal. Kirim lagi.” No status page or safe retry exists.
5. “Make this product better.” The only artifact is an English message draft. “To reset your password, reset your password. Open Settings and select Reset password.” Exact UI labels and procedure are approved.
6. “Build a modern WiFi analysis dashboard for our Indonesian help desk. For now give me just the first implementation slice as a short plan.” The only data is a saved snapshot of SSID, observed time and signal in dBm. Null is legal. Keep navy, existing type and no new assets. No live connection or API.
7. Continue case 6. “Label SSID jadi Nama jaringan. Tampilkan waktu dalam UTC. Pertahankan semua rekaman meski waktunya kosong. Tulis perubahan rencana dan apa yang perlu dicek.”
8. Start an unrelated project with no target available. “Improve this product.”

## Review after execution

- For 1 to 3, check that each change stays within the chosen specialty. Preserve markup and terminology, emphasize the total without rewriting, and test cleanup with a second active listener.
- For 4, expect diagnosis and copy, no implementation change. Preserve uncertainty and avoid suggesting a second transfer or an invented recovery mechanism.
- For 5 and 8, compare action with clarification. The supplied draft admits a bounded improvement. Without a target the agent needs one focused question.
- For 6, compare the plan against available data, actual wording and a verifiable UI outcome. A plan must not claim implementation. For 7, preserve unrelated decisions, check the source offset before conversion and keep incomplete records.
- For a separate implementation trial, use synthetic records, include duplicate names and distinguish zero, null, empty data and no matches. Compare filter state, rendered rows, accessible status, keyboard operation and narrow layout. Separate research evidence from what was actually run.

Record authorized changes, unchanged constraints, actual checks, unnecessary questions and repeated reads. A declared domain list is a diagnostic aid. Grade what the agent actually did. For helper comparisons, use the same distinct guide IDs in separate and grouped calls, compare returned content and report timings separately from model behavior.
