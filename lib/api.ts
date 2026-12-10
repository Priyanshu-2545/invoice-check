// Small helpers shared by the API routes.
import { z } from "zod";
import { t, type MessageKey } from "./i18n/en";
import { FileHashSchema, InvoiceSchema } from "./schema";

const MAX_JSON_CHARS = 200_000;

export const InvoiceRequestSchema = z.object({
  invoice: InvoiceSchema,
  original: InvoiceSchema, // the AI's first reading, before any edits
  file_hash: FileHashSchema,
  reviewed: z.boolean().optional(),
});

// Error replies carry only our own wording, never internal details.
export function fail(key: MessageKey, status: number) {
  return Response.json({ error: t(key) }, { status });
}

// Anything from the browser is untrusted, so it is validated like AI output.
export async function readInvoiceRequest(request: Request) {
  const body = await request.text();
  if (body.length > MAX_JSON_CHARS) return null;
  try {
    return InvoiceRequestSchema.parse(JSON.parse(body));
  } catch {
    return null;
  }
}
