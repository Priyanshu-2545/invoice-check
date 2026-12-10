# Security

| Threat | What is done | What is left |
|---|---|---|
| Malicious or huge upload | 4 MB limit; type read from the file's first bytes; held in memory, never saved or run | No virus scan |
| Leaked secrets | Keys only in env vars; `.env*` is git-ignored; `lib/db.ts` and `lib/gemini.ts` are `server-only`; no `NEXT_PUBLIC_` keys | Rotate keys if exposed |
| Prompt injection in invoice text | Model told to treat the document as data; output forced into a schema and re-validated; **code, not the model, decides the status** | Injection could still alter an extracted value or confidence, so the clerk compares with the preview |
| Script injection | React escapes all text; no `dangerouslySetInnerHTML` | No Content Security Policy yet |
| Personal data | No invoice content in logs; error replies use fixed wording; file not stored | Fields of approved invoices are stored; the file goes to Google |
| Database exposure | Row level security on, no public policies; only `service_role` is granted read and insert; service key used on the server only | The app's own API is open (below) |
| **No authentication** | None | **Anyone with the URL can list and approve. Do not use with real data.** |
| Abuse and cost | 10 uploads per minute per IP | In memory, per instance; `/api/check` and `/api/invoices` are not limited |
| Tampering by a client | Server validates input and recomputes the status | File hash and the AI's first reading come from the browser |
| Retention | Nothing is deleted automatically | Agree a period and add deletion |
