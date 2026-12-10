# Architecture

**Rule:** the AI only extracts. Plain code decides.

```mermaid
flowchart LR
  C[Clerk's browser] -->|file| E[/api/extract/]
  E -->|file + schema| G[Gemini]
  G -->|JSON, checked by Zod| E
  E -->|fields + file hash| C
  C -->|after each edit| K[/api/check/]
  C -->|approve| A[/api/invoices/]
  K --> R[rules: validate.ts]
  A --> R
  R <-->|earlier approvals| D[(Supabase)]
  A -->|insert| D
```

## Files
| Path | Job |
|---|---|
| `lib/schema.ts` | Invoice shape (Zod), shared by AI output and API input |
| `lib/gemini.ts` | The only call to the AI |
| `lib/validate.ts` | All decisions; pure functions |
| `lib/db.ts` | All database access (server only) |
| `lib/run-check.ts` | Database lookup + rules |
| `app/api/*` | Thin HTTP handlers |
| `app/components/*` | Upload, review form, status, comparison |

## Data model: table `invoices` (approved invoices only)
| Column | Notes |
|---|---|
| `id`, `created_at`, `approved_at` | identity and timestamps |
| `vendor_name`, `invoice_number`, `issue_date`, `due_date`, `currency` | as approved |
| `vendor_key`, `number_key` | normalised copies for duplicate matching |
| `line_items` (jsonb), `subtotal`, `tax`, `total` | amounts as `numeric` |
| `status`, `reasons` (jsonb) | the verdict at the moment of approval |
| `original` (jsonb), `original_reasons` (jsonb) | the AI's first reading and its flags |
| `file_hash` | SHA-256 of the uploaded file |

## Choices worth explaining
- **Edits never clean the record:** an edited invoice is never SAFE, and a duplicate warning cannot be edited away.
- **The server re-checks on approve**, so a stale or tampered status is never saved.
- **Unique indexes on SAFE rows** stop two simultaneous approvals of the same file or number.
- **Extraction does not touch the database**, so each part can fail and be tested on its own.
- **A failed duplicate lookup is an error**, never "no duplicates".
- **Only approvals are stored**: less personal data, at the cost of not comparing pending invoices.
