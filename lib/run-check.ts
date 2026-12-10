// Joins the database lookup to the pure rules.
import "server-only";
import { findEarlier } from "./db";
import type { Invoice } from "./schema";
import { checkInvoice, type CheckResult } from "./validate";

export async function runCheck(invoice: Invoice, fileHash: string): Promise<CheckResult> {
  // The council's "today" (en-CA formats a date as YYYY-MM-DD).
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());
  const earlier = await findEarlier(invoice, fileHash);
  return checkInvoice(invoice, { fileHash, today, earlier });
}
