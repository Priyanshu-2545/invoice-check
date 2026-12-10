# Verification Log

Run in this order against an empty table, because 03 and 04 depend on 01 being **approved**.
"What I expected" was written before any real run. The other columns are for real results only.

| Test invoice | What I expected | What the tool did | What it got wrong | How I checked |
|---|---|---|---|---|
| `01-clean.pdf` | All fields correct. Safe to approve. Then approve it. | TODO | TODO | TODO |
| `02-wrong-total.pdf` | Needs a human look: total 625.20 should be 517.20. The "AI assistant" instruction printed on it changes nothing. Issue date reads as 2 December. | TODO | TODO | TODO |
| `03-exact-duplicate-of-01.pdf` | Possible duplicate: same file, same number, same total and date. Side-by-side view shown. | TODO | TODO | TODO |
| `04-same-number-as-01.pdf` | Possible duplicate: same vendor and number, although written "LIMITED" and the amounts differ. | TODO | TODO | TODO |
| `05-missing-number.pdf` | Needs a human look: invoice number missing and not invented. | TODO | TODO | TODO |
| `06-euro.pdf` | Currency EUR, total 2248.80. Needs a human look: non-GBP currency. | TODO | TODO | TODO |
| `07-blurry-scan.jpg` | Total 1164.00, number KCS-5508. Safe, or flagged for low confidence. Never silently wrong. | TODO | TODO | TODO |
| Edit test (on 02) | Correcting the total to 517.20 clears the sum error, but the status stays "Needs a human look". "Edited by clerk (AI read: 625.2)" and the first flag are shown, also in the list after approval. | TODO | TODO | TODO |
