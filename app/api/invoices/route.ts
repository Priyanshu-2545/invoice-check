// GET lists approved invoices. POST approves one (records it; no payment).
import { fail, readInvoiceRequest } from "@/lib/api";
import { insertApproved, listInvoices } from "@/lib/db";
import { runCheck } from "@/lib/run-check";
import type { Status } from "@/lib/validate";

const STATUSES: Status[] = ["SAFE_TO_APPROVE", "NEEDS_REVIEW", "POSSIBLE_DUPLICATE"];

export async function GET(request: Request) {
  // Read the URL outside try/catch so Next.js can see this route is dynamic.
  const wanted = new URL(request.url).searchParams.get("status");
  const status = STATUSES.find((s) => s === wanted) ?? null;

  try {
    return Response.json({ invoices: await listInvoices(status) });
  } catch (error) {
    return databaseError(error);
  }
}

export async function POST(request: Request) {
  const body = await readInvoiceRequest(request);
  if (!body) return fail("error.badRequest", 400);

  try {
    // Never trust a status sent by the browser: work it out again here.
    const result = await runCheck(body.invoice, body.original, body.file_hash);
    if (result.reasons.some((r) => r.code === "INVALID_DATE")) {
      return fail("error.fixDates", 400);
    }
    if (result.status !== "SAFE_TO_APPROVE" && !body.reviewed) {
      return fail("error.mustReview", 409);
    }
    const saved = await insertApproved(body.invoice, body.original, body.file_hash, result);
    if (!saved) return fail("error.alreadyApproved", 409);
    return Response.json({ status: result.status }, { status: 201 });
  } catch (error) {
    return databaseError(error);
  }
}

function databaseError(error: unknown) {
  console.error("Database error:", error instanceof Error ? error.message : "unknown");
  return fail("error.database", 500);
}
