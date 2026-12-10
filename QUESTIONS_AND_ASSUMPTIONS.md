# Questions and Assumptions

Questions I would put to the council, and what I assumed so I could build without the answers.

| # | Question | Assumption made | If the answer differs |
|---|----------|-----------------|-----------------------|
| 1 | Which fields must be correct before payment? | Vendor, invoice number, issue date and total are required; the sums must also check out. | Change the required list in `lib/validate.ts`. |
| 2 | Should a likely duplicate be blocked, or only flagged? | Flagged. The clerk sees both side by side, ticks "reviewed" and confirms. | Refuse the approval on the server; perhaps add a supervisor override. |
| 3 | May invoice data go to an external AI service? Which terms and region? | Not for real data yet. The demo uses fake invoices only. | Use a contracted service or a model hosted by the council. |
| 4 | Which currencies, languages and tax formats appear? | English, day-first dates, one tax figure, paid in GBP, so other currencies are flagged and never converted. | Change the expected currency, or add per-supplier rules, more tax fields and languages. |
| 5 | What quality are the scans? Handwriting? | Mostly printed PDFs and readable scans. Unclear values come back empty or low-confidence. | Test on real samples; add image clean-up or manual entry. |
| 6 | How should this connect to the payment system? | No integration. "Approve" only records the decision. | Export or API hand-off, and check duplicates against payment history. |
| 7 | How many invoices, and at what peak? | A few hundred a week, uploaded one at a time. | Batch upload, a queue and a paid AI quota. |
| 8 | How long must records be kept, and who may delete them? | Approved records are kept; there is no deletion. Files are not stored. | Add retention rules and storage of the original document. |
| 9 | Who can approve? Is a second person needed for large sums? | Any user of the tool. There is no login. | Add sign-in, roles, approval limits and an audit trail. |
| 10 | Do you receive credit notes, part payments or recurring identical bills? | Rare. A recurring bill with the same vendor, total and date is flagged for a person to judge. | Add document types and recurring-supplier rules. |
