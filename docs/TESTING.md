# Testing

## Approach (test first)
For each rule in `lib/validate.ts`: write a test that describes it, watch it fail, then write the rule. The rules are pure (today's date and earlier invoices are passed in), so the tests need no keys, network or database.

Covered: correct invoice, each required field, wrong total, subtotal and line mismatches, rounding boundary, unverifiable sums, invalid, future, old and out-of-order dates, confidence boundary, each duplicate type, vendor normalisation.

## Run
```
npm test        # rule tests
npm run lint
npm run build   # includes the type check
```

## Test invoices
`node scripts/make-test-invoices.mjs` recreates the fake files in `test-invoices/`. Record real runs in [VERIFICATION_LOG.md](../VERIFICATION_LOG.md). To repeat a run, empty the table: `delete from invoices;`.

## Not covered by automated tests
AI extraction accuracy, API routes, database queries, upload checks, the rate limit and the UI. These rely on manual testing.
