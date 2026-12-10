# Changelog

## 0.2.1 - 2026-12-10
- Deployed to Vercel: https://invoice-check-nu.vercel.app
- The extract route may run for up to 60 seconds (`maxDuration`).

## 0.2.0 - 2026-12-10
- Fixed: Gemini rejected the response schema (HTTP 400), and the SQL lacked a table grant.
- Non-GBP or missing currency needs review.
- Edits keep the AI's first reading and flags, are marked "edited by clerk", and never turn an invoice green. **Run `sql/schema.sql` again.**

## 0.1.0 - 2026-12-10
- Upload PDF, PNG or JPG and extract invoice fields with Gemini.
- Deterministic checks: required fields, sums, dates, confidence, duplicates.
- Review screen with live re-checks, document preview and duplicate comparison.
- Approve (record only) and a filterable list of approved invoices.
- Supabase schema with row level security.
- Fake test invoices and rule tests.
