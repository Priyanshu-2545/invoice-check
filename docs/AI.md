# AI use

## In the product
- **Job:** read one document and return JSON. It makes no decisions.
- **Model:** `GEMINI_MODEL`, default `gemini-3.6-flash` (a stable Flash model at the time of writing), called with `generateContent`. Google now calls this API legacy and recommends its Interactions API; moving would only touch `lib/gemini.ts`.
- **Schema:** `lib/schema.ts` is sent as a JSON schema and used again to validate the reply.
- **Missing values:** the prompt says to return null and never guess or fix sums.
- **Confidence:** 0 to 1 per key field, reported by the model. Below 0.7 means review. It is a hint, not a measured probability.
- **Failures:** one retry after 2 seconds on HTTP 429; then a clear message. Other errors, bad JSON or a schema mismatch give a friendly error, never a crash. Only the status code is logged.
- **Prompt injection:** invoice text is untrusted data (see [SECURITY.md](SECURITY.md)).

## AI coding tools used to build it
Claude Code (Claude Sonnet 5.5) wrote the code, tests, scripts and document drafts from my specification, checked the Next.js docs in `node_modules` and Google's model pages, and ran lint, tests and build.

What I did myself, and how I checked the AI's work:
- What I read and can explain: lib/validate.ts (each rule and how it sets the status), lib/gemini.ts (the prompt, schema and retry), app/components/ReviewPanel.tsx (how flags, edits and the approve button behave).
- What I changed or rejected, and why: after reviewing the first build I asked for two changes. Any currency other than GBP needs review, and a clerk's edit never turns an invoice green, so the review trail is kept.
- Where the AI was wrong or I did not trust it: three bugs that lint, tests and build missed. Gemini rejected the response schema (HTTP 400), the database table lacked a grant for the server role (42501), and the review panel pushed the page sideways.
- What I verified myself: all 7 test invoices, field by field (see [VERIFICATION_LOG.md](../VERIFICATION_LOG.md)), and that the keys are kept out of git.
