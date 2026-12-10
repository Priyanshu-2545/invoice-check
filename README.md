# Invoice That Almost Got Paid: Priyanshu Garg

## The problem, in my words
A council accounts team retypes hundreds of supplier invoices a week. Retyping causes mistakes, and one invoice was paid twice. The tool should do the typing, but a clerk must never have to take the AI's word for it. So the AI only reads the invoice, and plain, testable code decides whether it is **Safe to approve**, **Needs a human look** or a **Possible duplicate**, and says why.

## Questions I asked (and the answers), and questions I'd still ask
**Asked:** _TODO: list any questions you actually sent and the replies, or write "None: I worked from the brief and recorded assumptions instead."_

**Still to ask** (full list in [QUESTIONS_AND_ASSUMPTIONS.md](QUESTIONS_AND_ASSUMPTIONS.md)):
- Should a possible duplicate block approval, or only warn?
- May invoice data be sent to an external AI service, and on what terms?
- Which currencies and tax formats appear, and should foreign currency need review?
- How does an approval reach the payment system, and who may approve?

## Assumptions I made
- Warn, don't block: a clerk can approve a flagged invoice after ticking that they reviewed it.
- "Already paid" means "already approved in this tool".
- UK context: day-first dates, "today" is London time. The council pays in GBP; any other or missing currency needs a look (`EXPECTED_CURRENCY` in `lib/validate.ts`).
- A clerk's correction is welcome but never silent: an edited invoice is not shown as safe.
- Required: vendor, invoice number, issue date, total. A sum that cannot be checked counts as failed.
- Money may differ by 0.01 for rounding. Invoices over 2 years old need a look.

## What I built and how to run it
Next.js (App Router, TypeScript, Tailwind), Gemini for extraction, Zod for validation, Supabase (Postgres) for approved invoices. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

1. `npm install` (Node 20 or newer).
2. Create `.env.local` with `GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, and optionally `GEMINI_MODEL` (default `gemini-3.6-flash`).
3. Run [sql/schema.sql](sql/schema.sql) in the Supabase SQL Editor.
4. `npm run dev` and open http://localhost:3000. Fake invoices are in `test-invoices/`.

**Live link:** _TODO_

**Privacy note.** Each uploaded file is sent in full to Google's Gemini API, so names, addresses, amounts and anything else printed on it leave the council. Free-tier terms can allow Google to use submitted content to improve its products. Use fake data only. Before real use I would ask the council for a data protection assessment, a paid or contracted AI service with no training on its data, an agreed processing region and a retention period. The tool does not store the file, but it does store the extracted fields of approved invoices.

**Known limits**
- **No login.** Anyone with the link can view and approve. Demo use only.
- Duplicates are only compared with *approved* invoices.
- A misread that is internally consistent (say, a wrong vendor name) can still show green. Bank details are not checked.
- Confidence scores are the model's own opinion and are not calibrated.
- The AI's first reading and its flags are saved with each approval, but not who edited or approved, or each step of the edits.
- Discounts, shipping lines outside the subtotal, mixed tax and VAT-inclusive prices may be flagged wrongly.
- The server trusts the file hash and the "first reading" the browser sends back, so the trail is not tamper-proof.
- The rate limit is per server instance. Files are limited to 4 MB (Vercel rejects over 4.5 MB).

## How I checked it works
- 44 unit tests for the rules (`npm test`), written before the rules.
- `npm run lint` and `npm run build` pass. Bad uploads, missing configuration and the rate limit were checked with `curl`.
- Real runs on the test invoices: see [VERIFICATION_LOG.md](VERIFICATION_LOG.md). _TODO: summarise the results._

## How I used AI tools
I used Claude Code (Claude Sonnet 5.5). From my written specification it wrote the code, tests, test-invoice script and first drafts of these documents, and ran lint, tests and build. _TODO: say what you reviewed, changed, rejected and learned._ More in [docs/AI.md](docs/AI.md).

## What I'd do next with more time
1. Login with roles, and an audit trail of edits and approvals.
2. Compare against the payment system's history, not only this tool's.
3. Check supplier and bank details against an approved-vendor list.
4. Measure extraction accuracy on a larger labelled set and tune the confidence threshold.
5. Batch upload and a review queue.

## Demo: <link to a 3-5 minute video>
