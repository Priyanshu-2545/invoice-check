@AGENTS.md

## Project rules
- AI only extracts; plain code in `lib/validate.ts` decides. Missing values are null, never invented.
- TypeScript strict; small, readable functions; short comments on why.
- Every rule has a test. Write the test first.
- Never print, log or commit secrets or invoice contents. Never read `.env.local` values aloud.
- No unnecessary files or dependencies. Ask before adding a library.
- Before calling work done: `npm run lint`, `npm test`, `npm run build`.
