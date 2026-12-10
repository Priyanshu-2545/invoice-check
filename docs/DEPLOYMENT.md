# Deployment (Vercel free tier)

1. Create a Supabase project and run `sql/schema.sql` in its SQL Editor.
2. Push this repository to GitHub. Check that `.env.local` is not in it.
3. In Vercel: **Add New → Project**, import the repository, keep the Next.js defaults.
4. Add environment variables before deploying:

| Name | Value |
|---|---|
| `GEMINI_API_KEY` | Google AI Studio key |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_KEY` | Supabase service (secret) key. Never prefix with `NEXT_PUBLIC_`. |
| `GEMINI_MODEL` | Optional; default `gemini-3.6-flash` |

5. Deploy, then upload `test-invoices/01-clean.pdf` on the live URL to smoke-test.
6. Changing a variable needs a redeploy.

**Before sharing the link:** there is no login, so keep only fake data in the database.
