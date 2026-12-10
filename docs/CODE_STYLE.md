# Code style

- TypeScript strict. Avoid `any`.
- Small functions with one job; names say what they do.
- Comments explain **why**, briefly.
- Decisions live in `lib/validate.ts`, which stays free of I/O.
- Validate everything from outside (AI, browser) with Zod.
- Server code that uses secrets imports `server-only`.
- User-facing text goes in `lib/i18n/en.ts`.
- Never log invoice contents or secrets.
- Every rule has a test. No unused files or dependencies.
