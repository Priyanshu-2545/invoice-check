// Joins the database lookup to the pure rules.
import "server-only";
import { findEarlier } from "./db";
import type { Invoice } from "./schema";
import { reviewInvoice, type ReviewResult } from "./validate";

export async function runCheck(
  invoice: Invoice,
  original: Invoice,
  fileHash: string,
): Promise<ReviewResult> {
  // The council's "today" (en-CA formats a date as YYYY-MM-DD).
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());
  // Look up both versions, so editing a field cannot hide a duplicate.
  const found = await Promise.all([invoice, original].map((i) => findEarlier(i, fileHash)));
  const earlier = [...new Map(found.flat().map((row) => [row.id, row])).values()];
  return reviewInvoice(invoice, original, { fileHash, today, earlier });
}
