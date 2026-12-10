---
name: release-checklist
description: Check before committing a release or deploying.
---
1. `npm run lint`, `npm test`, `npm run build` all pass.
2. `git status` shows no `.env*` files or real invoice data.
3. `sql/schema.sql` matches `lib/db.ts` and has been run.
4. Env vars set as in `docs/DEPLOYMENT.md`.
5. Smoke-test the live URL with `test-invoices/01-clean.pdf`.
6. Update `CHANGELOG.md`.
