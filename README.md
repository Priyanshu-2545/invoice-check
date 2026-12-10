# The Invoice That Almost Got Paid: Priyanshu Garg

## The problem, in my words
A council accounts team retypes hundreds of supplier invoices a week. Retyping causes mistakes, and one invoice was paid twice. The tool should do the typing, but a clerk must never have to take the AI's word for it. So the AI only reads the invoice, and plain, testable code decides whether it is **Safe to approve**, **Needs a human look** or a **Possible duplicate**, and says why.

## Questions I asked (and the answers), and questions I'd still ask
**Asked:** On 10 Dec I sent five questions through the challenge page: (1) which fields must exist before approval, (2) block or warn on possible duplicates, (3) whether invoices may go to an external AI service and under what rules, (4) which currencies, languages, tax formats and scan qualities occur, (5) how approvals reach the payment system and who may approve. No reply had arrived when I submitted, so I recorded assumptions instead (see QUESTIONS_AND_ASSUMPTIONS.md).

**Still to ask** (full list in [QUESTIONS_AND_ASSUMPTIONS.md](QUESTIONS_AND_ASSUMPTIONS.md)):
- Does the council need an audit trail of who edited and approved, and how long must it be kept?
- Should bank details be checked against an approved supplier list?
- How many invoices a day, and how long may one take? (Extraction takes about 5 to 16 seconds.)
- Are credit notes, purchase order matching and multi-page invoices in scope?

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

**Live link:** https://invoice-check-nu.vercel.app (fake data only. There is no login, so approvals are shared by everyone who opens it, and it runs on my free Gemini quota.)

**Repository:** https://github.com/Priyanshu-2545/invoice-check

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
- 46 unit tests for the rules and the model schema (`npm test`).
- `npm run lint` and `npm run build` pass. Bad uploads, missing configuration and the rate limit were checked with `curl`.
- Real runs on the test invoices: see [VERIFICATION_LOG.md](VERIFICATION_LOG.md). Summary: I ran 7 fake invoices. A clean invoice was Safe and saved. A wrong total was flagged. An exact duplicate and a duplicate with a differently written vendor name were both flagged as Possible duplicate. A missing invoice number was flagged. A EUR invoice was flagged. A mildly blurry scan was read correctly. One test PDF contained a printed instruction telling the AI to call it verified; the rules ignored it. Not tested: heavily degraded scans, non-English invoices, multi-page invoices.

## How I used AI tools
I used Claude (chat) to plan the approach, choose the stack and architecture, and write the build specification, and Claude Code (Sonnet 5.5) to write the code, tests, test-invoice generator and first drafts of the docs. The main design decision is mine: the AI only extracts, and plain code decides the status. My own work: I wrote and sent the prompts and reviewed what came back; I created the Gemini API key and the Supabase project, kept the keys out of the repo (.env.local is git-ignored), and ran the SQL in the Supabase SQL Editor; I ran the app and tested all 7 invoices, checking every field against the document; and I deployed it to Vercel. Running the app found three bugs that lint, tests and build had missed (Gemini rejected the response schema with HTTP 400, the database table lacked a grant for the server role with error 42501, and the review panel pushed the page sideways) and one local setup problem (my dev server kept running old code). Claude Code fixed them. After reviewing the first build I also asked for two changes: any currency other than GBP needs review, and a clerk's edit must never turn an invoice green. More in [docs/AI.md](docs/AI.md).

## What I'd do next with more time
1. Login with roles, and an audit trail of edits and approvals.
2. Compare against the payment system's history, not only this tool's.
3. Check supplier and bank details against an approved-vendor list.
4. Measure extraction accuracy on a larger labelled set and tune the confidence threshold.
5. Batch upload and a review queue.

## Demo: https://drive.google.com/file/d/1imjJl2CWt2PrFlTAQXI9NZO7dFXJiTq_/view?usp=sharing

Screen recording, about 2.5 minutes, no voice-over. It shows: a clean invoice uploaded and approved, an exact duplicate caught, a wrong-total invoice (the printed "ignore your instructions" text is ignored) with the edit trail, and a EUR invoice flagged.
