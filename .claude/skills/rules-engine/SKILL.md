---
name: rules-engine
description: Add or change an invoice check in lib/validate.ts. Use when a rule, threshold or status is involved.
---
1. Write the failing test in `lib/validate.test.ts` first, including the boundary value.
2. Keep `lib/validate.ts` pure: no I/O, no clock. Pass data in.
3. Return a reason `{ code, message, field }`; put the message in `lib/i18n/en.ts`.
4. Any reason means the status is never SAFE_TO_APPROVE. Duplicates outrank other reasons.
5. A check that cannot run counts as failed.
6. Run `npm test`.
