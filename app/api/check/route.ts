// Re-runs the rules after the clerk edits a field. Saves nothing.
import { fail, readInvoiceRequest } from "@/lib/api";
import { runCheck } from "@/lib/run-check";

export async function POST(request: Request) {
  const body = await readInvoiceRequest(request);
  if (!body) return fail("error.badRequest", 400);

  try {
    return Response.json(await runCheck(body.invoice, body.original, body.file_hash));
  } catch (error) {
    console.error("Check failed:", error instanceof Error ? error.message : "unknown");
    return fail("error.database", 500);
  }
}
