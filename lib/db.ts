// All database access. "server-only" makes the build fail if a client
// component ever imports this file, so the service key cannot reach a browser.
import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Invoice } from "./schema";
import {
  isValidDate,
  normaliseNumber,
  normaliseVendor,
  type EarlierInvoice,
  type Reason,
  type ReviewResult,
  type Status,
} from "./validate";

export type SavedInvoice = EarlierInvoice & {
  status: Status;
  reasons: Reason[];
  created_at: string;
  original: Invoice | null; // the AI's first reading
  original_reasons: Reason[];
};

const COLUMNS =
  "id, vendor_name, invoice_number, issue_date, due_date, currency, line_items, " +
  "subtotal, tax, total, status, reasons, file_hash, approved_at, created_at, " +
  "original, original_reasons";

// supabase-js insists on a WebSocket for its realtime feature, which Node 20
// lacks. We never use realtime, so we hand it an empty stand-in.
class NoRealtime {}

function table() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) throw new Error("Supabase environment variables are missing");
  const client = createClient(url, key, {
    auth: { persistSession: false },
    realtime: { transport: NoRealtime as unknown as typeof WebSocket },
  });
  return client.from("invoices");
}

// Returns earlier invoices that MIGHT be duplicates; validate.ts decides.
export async function findEarlier(invoice: Invoice, fileHash: string): Promise<SavedInvoice[]> {
  const vendor = normaliseVendor(invoice.vendor_name);
  const number = normaliseNumber(invoice.invoice_number);
  const { total, issue_date } = invoice;
  const queries = [table().select(COLUMNS).eq("file_hash", fileHash)];

  if (vendor && number) {
    queries.push(table().select(COLUMNS).eq("vendor_key", vendor).eq("number_key", number));
  }
  if (vendor && total !== null && issue_date && isValidDate(issue_date)) {
    queries.push(
      table()
        .select(COLUMNS)
        .eq("vendor_key", vendor)
        .eq("issue_date", issue_date)
        .gte("total", total - 0.01)
        .lte("total", total + 0.01),
    );
  }

  const results = await Promise.all(queries);
  const rows = results.flatMap(({ data, error }) => {
    // Fail loudly: "could not check" must never look like "no duplicates".
    if (error) throw new Error(`Duplicate lookup failed: ${error.code}`);
    return data as unknown as SavedInvoice[];
  });
  return [...new Map(rows.map((row) => [row.id, row])).values()];
}

// Returns false if the unique index says it was already approved.
export async function insertApproved(
  invoice: Invoice,
  original: Invoice,
  fileHash: string,
  result: ReviewResult,
): Promise<boolean> {
  // Current confidence is not stored; the AI's scores are kept inside "original".
  const { confidence, ...fields } = invoice;
  void confidence;
  const { error } = await table().insert({
    ...fields,
    issue_date: fields.issue_date?.trim() || null, // blank is not a date
    due_date: fields.due_date?.trim() || null,
    vendor_key: normaliseVendor(fields.vendor_name),
    number_key: normaliseNumber(fields.invoice_number),
    status: result.status,
    reasons: result.reasons,
    original,
    original_reasons: result.originalReasons,
    file_hash: fileHash,
    approved_at: new Date().toISOString(),
  });
  if (error?.code === "23505") return false; // unique violation
  if (error) throw new Error(`Insert failed: ${error.code}`);
  return true;
}

export async function listInvoices(status: Status | null): Promise<SavedInvoice[]> {
  let query = table().select(COLUMNS).order("created_at", { ascending: false }).limit(100);
  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) throw new Error(`List failed: ${error.code}`);
  return data as unknown as SavedInvoice[];
}
