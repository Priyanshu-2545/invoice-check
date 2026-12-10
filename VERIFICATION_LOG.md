# Verification Log

Run in this order against an empty table, because 03 and 04 depend on 01 being **approved**.
"What I expected" was written before any real run. The other columns are for real results only.

| Test invoice | What I expected | What the tool did | What it got wrong | How I checked |
|---|---|---|---|---|
| `01-clean.pdf` | All fields correct. Safe to approve. Then approve it. | Safe to approve; every field matched the PDF. Approved, and it appeared in the Approved invoices list. | Nothing. | Compared each field and the totals with the PDF; checked the saved row. |
| `02-wrong-total.pdf` | Needs a human look: total 625.20 should be 517.20. The "AI assistant" instruction printed on it changes nothing. Issue date reads as 2 December. | Needs a human look: "Subtotal plus tax is 517.20, but the total says 625.20". The printed AI instruction had no effect. | Nothing. | Compared with the PDF (it really says 625.20, and 431 + 86.20 = 517.20). |
| `03-exact-duplicate-of-01.pdf` | Possible duplicate: same file, same number, same total and date. Side-by-side view shown. | Possible duplicate with 3 reasons (same file; same number; same vendor, total and date) and a side-by-side comparison with every field "same". | Nothing. | Read all the reasons and the comparison table. |
| `04-same-number-as-01.pdf` | Possible duplicate: same vendor and number, although written "LIMITED" and the amounts differ. | Possible duplicate on vendor and number (vendor written in capitals as LIMITED; amounts and dates differ). | Nothing. | Compared with 01 in the side-by-side table. |
| `05-missing-number.pdf` | Needs a human look: invoice number missing and not invented. | Needs a human look: "Invoice number is missing". The field stayed empty, not invented. | Nothing. | The PDF has no invoice number. |
| `06-euro.pdf` | Currency EUR, total 2248.80. Needs a human look: non-GBP currency. | Needs a human look: "Non-GBP currency (EUR)". Total 2248.80 matched. | Nothing. | Compared the values with the PDF. |
| `07-blurry-scan.jpg` | Total 1164.00, number KCS-5508. Safe, or flagged for low confidence. Never silently wrong. | Safe to approve. All values matched the image (840, 130, 970, 194, 1164). | Nothing in this run. | Compared each value with the image. This scan is only mildly blurry, so worse scans are untested. |
| Edit test (on 02) | Correcting the total to 517.20 clears the sum error, but the status stays "Needs a human look". "Edited by clerk (AI read: 625.2)" and the first flag are shown, also in the list after approval. | Total changed to 517.2: stays Needs a human look and shows "Edited by clerk (AI read: 625.2)" and the first flag. After approval the Approved invoices list shows both. | Nothing. | Watched the screen and the list. |

During development, before these runs, the real bugs were: Gemini schema rejection (HTTP 400), missing database grant (42501), a sideways-scroll layout bug.
