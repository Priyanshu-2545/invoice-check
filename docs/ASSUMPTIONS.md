# Technical assumptions

Business assumptions are in [QUESTIONS_AND_ASSUMPTIONS.md](../QUESTIONS_AND_ASSUMPTIONS.md).

- One file holds one invoice.
- Dates are stored as `YYYY-MM-DD`; numeric dates are read day-first.
- Amounts are single-currency numbers; floating point noise is covered by the 0.01 tolerance.
- Vendors match after lower-casing, removing punctuation and trailing Ltd, Limited, PLC or LLP. Misspellings do not match.
- Invoice numbers match ignoring case, spaces and punctuation.
- A line without quantity or unit price is fine if it has an amount.
- No tax figure means the total cannot be checked; a clerk enters 0 if there is no tax.
- An edit is any difference from the AI's first reading; typing the original value back removes it.
- Low traffic: an in-memory rate limit and no pagination (newest 100 shown) are enough.
