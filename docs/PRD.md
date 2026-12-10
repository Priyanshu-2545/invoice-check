# Product requirements

**User:** an accounts clerk who processes supplier invoices all day.
**Problem:** retyping is slow and error-prone, and an invoice was paid twice.
**Goal:** the clerk can tell in seconds what is safe to approve and what needs a human look, and why.

## Must have
- Upload a PDF, PNG or JPG and see vendor, number, dates, line items and totals.
- One clear status with reasons in plain English.
- Edit any field and see the checks run again, without losing the first reading or its flags.
- Warn about duplicates and show the earlier invoice beside this one.
- Approving a flagged invoice needs a deliberate acknowledgement.
- A list of approved invoices, filterable by status.

## Not in scope
Real payments, login and roles, payment-system integration, batch upload, storing original files, languages other than English.

## Success looks like
- No invoice with a failed check is ever shown as safe.
- A repeat submission of an approved invoice is flagged.
- A missing value is shown as empty, never made up.
