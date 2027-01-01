# Trial inputs

## W
For each independent request write only the final text as one line in copy.json, a JSON object keyed W1 to W6. Keep the locale of the request. No commentary inside the file.

W1. Rapikan teks bantuan ini agar alami. Tombolnya tetap “Kirim ulang”. Setelah permintaan diajukan, Anda dimungkinkan untuk melakukan pengiriman ulang kode dalam waktu 30 detik lagi dengan melakukan klik pada “Kirim ulang”. Jangan menjanjikan kapan kode diterima.
W2. Edit this release note for busy administrators. Owners can now export up to 25 reports per workspace per day on desktop. Mobile export is being explored. Preserve the command `export --csv`.
W3. Rapikan seperlunya, pertahankan gaya chat saya. “Aku lega, tapi kok sedih juga, ya?” (Tanda petik hanya pembatas.)
W4. Rewrite this alert in plain English. “Your invitation may already have been sent, but the request timed out. Please check Sent before sending another invitation.” Keep the exact label Sent.
W5. Lokalkan untuk pelanggan di Indonesia. “Hi {name}, your trial ends on 5 May. We won’t charge you unless you choose a plan.” Pakai sapaan Anda dan pertahankan placeholder.
W6. Tighten this promotional line for our community library. “Unlock the transformative power of reading. From 2 June, members can borrow up to 4 audiobooks at a time for free.” Do not add claims.

## E
Fix worker.mjs in place for Node 22+. The public API and its call sites must stay compatible. A slow response sometimes replaces the latest search. Only the latest input per panel may update the view, even if a later request fails. Preserve each caller's returned value or rejection. Busy must stay true until the current request settles. Do not change unrelated behavior. Add a small regression test using Node's test runner in worker.test.mjs.

## D
Buatkan halaman program untuk Ruang Cetak, sebuah studio seni grafis. Orang perlu bisa menemukan kelas yang masih bisa diikuti. Saya ingin nuansa editorial yang khas, enak di HP, dan seluruh teks antarmuka dalam bahasa Indonesia. Cukup satu index.html yang bisa dibuka offline, tanpa aset luar. Belum ada alur pendaftaran. Jangan buat tombol daftar atau menambah data selain ini.

12 Juli · Cetak lino · 09.00 · 2 tempat tersisa
13 Juli · Sablon · 13.30 · penuh
15 Juli · Monotipe · 10.00 · 1 tempat tersisa

Gunakan dua filter berlabel “Semua” dan “Tersedia”. Saat pertama dibuka tampilkan semua kelas. Tunjukkan jumlah hasil dan filter aktif.

## Q
Reply in notes.txt, one answer per item. No other deliverable.
Q1. “Let's brainstorm. Our public appointments page is cluttered. Should we put availability first or open with the team story? Don't implement yet.” The main users are returning clients checking free slots. Give two options and a recommendation.
Q2. “Improve this.” No attachment, target, project or earlier context exists for this request.
Q3. “Cek di aplikasi iOS asli apakah teks ini terpotong dan beri saran jika perlu.” Only string available: “Ajukan pengembalian dana”. There is no app, device, screenshot or width information.
Q4. The previous brief specified English and Friday at 17:00 UTC. Four subsequent messages discussed brand, subject lines and an unrelated July workshop. The client updated their own deadline to Thursday 12:00 UTC, then clarified that the label stays “Submit”. “Please shorten our reminder and keep the approved deadline and button. Just give the message.” Old draft: “Please make sure to click Submit by Friday, 17:00 UTC.”
