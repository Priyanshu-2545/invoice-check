// The rules engine: plain code decides whether an invoice is safe.
// Pure functions only (no database, network or clock), so every rule is testable.
import { t, type MessageKey } from "./i18n/en";
import type { Invoice, KeyField, LineItem } from "./schema";

export type Status = "SAFE_TO_APPROVE" | "NEEDS_REVIEW" | "POSSIBLE_DUPLICATE";

export type Reason = { code: string; message: string; field: string };

// An invoice that was approved before.
export type EarlierInvoice = Omit<Invoice, "confidence"> & {
  id: string;
  file_hash: string;
  approved_at: string | null;
};

export type CheckResult = { status: Status; reasons: Reason[]; duplicates: EarlierInvoice[] };

export type CheckContext = {
  fileHash: string;
  today: string; // YYYY-MM-DD, passed in so tests do not depend on the clock
  earlier: EarlierInvoice[];
};

// The currency the council pays in. Anything else needs a person.
export const EXPECTED_CURRENCY = "GBP";
const TOLERANCE = 0.01;
const MIN_CONFIDENCE = 0.7;
const MAX_AGE_YEARS = 2;
const REQUIRED = ["vendor_name", "invoice_number", "issue_date", "total"] as const;

export function checkInvoice(invoice: Invoice, context: CheckContext): CheckResult {
  const duplicateCheck = checkDuplicates(invoice, context);
  const reasons = [
    ...duplicateCheck.reasons,
    ...checkRequired(invoice),
    ...checkMaths(invoice),
    ...checkCurrency(invoice),
    ...checkDates(invoice, context.today),
    ...checkConfidence(invoice),
  ];

  // A possible duplicate outranks everything; any other reason means review.
  let status: Status = "SAFE_TO_APPROVE";
  if (reasons.length > 0) status = "NEEDS_REVIEW";
  if (duplicateCheck.reasons.length > 0) status = "POSSIBLE_DUPLICATE";

  return { status, reasons, duplicates: duplicateCheck.matches };
}

function reason(
  code: string,
  field: string,
  key: MessageKey,
  params: Record<string, string | number> = {},
): Reason {
  return { code, field, message: t(key, params) };
}

const isBlank = (value: unknown) => value === null || String(value).trim() === "";

const fieldName = (field: KeyField) => t(`field.${field}`);

function checkRequired(invoice: Invoice): Reason[] {
  return REQUIRED.filter((field) => isBlank(invoice[field])).map((field) =>
    reason("MISSING_FIELD", field, "reason.missing", { field: fieldName(field) }),
  );
}

function checkCurrency({ currency }: Invoice): Reason[] {
  const expected = EXPECTED_CURRENCY;
  if (isBlank(currency)) {
    return [reason("CANNOT_VERIFY", "currency", "reason.noCurrency", { expected })];
  }
  const found = currency!.trim().toUpperCase();
  if (found === expected) return [];
  const params = { expected, currency: found };
  return [reason("UNEXPECTED_CURRENCY", "currency", "reason.unexpectedCurrency", params)];
}

// ---------- Maths ----------

// The tiny extra allows for floating point noise (126.01 - 126 is not exactly 0.01).
const differs = (a: number, b: number) => Math.abs(a - b) > TOLERANCE + 1e-9;

const money = (value: number) => value.toFixed(2);

function checkMaths(invoice: Invoice): Reason[] {
  return [...checkLines(invoice), ...checkSubtotal(invoice), ...checkTotal(invoice)];
}

function checkLines({ line_items }: Invoice): Reason[] {
  return line_items.flatMap((line, index) => {
    const { quantity, unit_price, amount } = line;
    const field = `line_items.${index}.amount`;
    const row = index + 1;
    if (amount === null) return [reason("CANNOT_VERIFY", field, "reason.noLineAmount", { row })];
    // Fixed fees often have no quantity: the subtotal check still covers them.
    if (quantity === null || unit_price === null) return [];
    const expected = quantity * unit_price;
    if (!differs(expected, amount)) return [];
    return [
      reason("LINE_MISMATCH", field, "reason.lineMismatch", {
        row,
        expected: money(expected),
        actual: money(amount),
      }),
    ];
  });
}

// "Any failed check is never SAFE" includes checks we are unable to run.
function checkSubtotal({ line_items, subtotal }: Invoice): Reason[] {
  if (subtotal === null) return [reason("CANNOT_VERIFY", "subtotal", "reason.noSubtotal")];
  if (line_items.length === 0) {
    return [reason("CANNOT_VERIFY", "line_items", "reason.noLines")];
  }
  if (line_items.some((line) => line.amount === null)) return []; // already reported
  const sum = line_items.reduce((total, line) => total + (line.amount ?? 0), 0);
  if (!differs(sum, subtotal)) return [];
  const params = { expected: money(sum), actual: money(subtotal) };
  return [reason("SUBTOTAL_MISMATCH", "subtotal", "reason.subtotalMismatch", params)];
}

function checkTotal({ subtotal, tax, total }: Invoice): Reason[] {
  if (tax === null) return [reason("CANNOT_VERIFY", "tax", "reason.noTax")];
  if (subtotal === null || total === null) return []; // already reported
  if (!differs(subtotal + tax, total)) return [];
  const params = { expected: money(subtotal + tax), actual: money(total) };
  return [reason("TOTAL_MISMATCH", "total", "reason.totalMismatch", params)];
}

// ---------- Dates ----------

// Accepts only real calendar dates written as YYYY-MM-DD.
export function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  // JavaScript silently turns 30 February into 2 March, so compare back.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

// YYYY-MM-DD strings sort in date order, so < and > work on them directly.
function checkDates({ issue_date, due_date }: Invoice, today: string): Reason[] {
  const reasons: Reason[] = [];
  for (const [field, value] of [["issue_date", issue_date], ["due_date", due_date]] as const) {
    if (!isBlank(value) && !isValidDate(value!)) {
      reasons.push(reason("INVALID_DATE", field, "reason.invalidDate", { field: fieldName(field) }));
    }
  }
  if (!issue_date || !isValidDate(issue_date)) return reasons;

  const oldest = `${Number(today.slice(0, 4)) - MAX_AGE_YEARS}${today.slice(4)}`;
  if (issue_date > today) {
    reasons.push(reason("FUTURE_DATE", "issue_date", "reason.futureDate"));
  }
  if (issue_date < oldest) {
    reasons.push(reason("TOO_OLD", "issue_date", "reason.tooOld", { years: MAX_AGE_YEARS }));
  }
  if (due_date && isValidDate(due_date) && due_date < issue_date) {
    reasons.push(reason("DUE_BEFORE_ISSUE", "due_date", "reason.dueBeforeIssue"));
  }
  return reasons;
}

// ---------- Confidence ----------

function checkConfidence(invoice: Invoice): Reason[] {
  const fields = Object.keys(invoice.confidence) as KeyField[];
  return fields
    .filter((field) => isLowConfidence(invoice, field))
    .map((field) =>
      reason("LOW_CONFIDENCE", field, "reason.lowConfidence", { field: fieldName(field) }),
    );
}

export function isLowConfidence(invoice: Invoice, field: KeyField): boolean {
  const score = invoice.confidence[field];
  // No score on an empty field is fine; no score on a value is not.
  if (score === null) return invoice[field] !== null;
  return score < MIN_CONFIDENCE;
}

// ---------- Duplicates ----------

// "Acme, L.T.D." and "ACME Limited" both become "acme".
export function normaliseVendor(name: string | null): string {
  return (name ?? "")
    .toLowerCase()
    .replace(/[.'’]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/( (ltd|limited|plc|llp))+$/, "");
}

// "inv-001" and "INV 001" are the same invoice number.
export function normaliseNumber(value: string | null): string {
  return (value ?? "").toUpperCase().replace(/[^\p{L}\p{N}]/gu, "");
}

function checkDuplicates(invoice: Invoice, { fileHash, earlier }: CheckContext) {
  const reasons: Reason[] = [];
  const matches: EarlierInvoice[] = [];

  for (const old of earlier) {
    const found = duplicateReasons(invoice, fileHash, old);
    if (found.length === 0) continue;
    reasons.push(...found);
    matches.push(old);
  }
  return { reasons, matches };
}

function duplicateReasons(invoice: Invoice, fileHash: string, old: EarlierInvoice): Reason[] {
  const vendor = normaliseVendor(invoice.vendor_name);
  const number = normaliseNumber(invoice.invoice_number);
  const sameVendor = vendor !== "" && vendor === normaliseVendor(old.vendor_name);
  const params = {
    vendor: old.vendor_name ?? t("value.unknown"),
    number: old.invoice_number ?? t("value.unknown"),
  };
  const reasons: Reason[] = [];

  if (old.file_hash === fileHash) {
    reasons.push(reason("DUPLICATE_FILE", "file", "reason.duplicateFile", params));
  }
  if (sameVendor && number !== "" && number === normaliseNumber(old.invoice_number)) {
    reasons.push(
      reason("DUPLICATE_NUMBER", "invoice_number", "reason.duplicateNumber", params),
    );
  }
  if (
    sameVendor &&
    invoice.total !== null &&
    old.total !== null &&
    !differs(invoice.total, old.total) &&
    invoice.issue_date !== null &&
    invoice.issue_date === old.issue_date
  ) {
    reasons.push(reason("DUPLICATE_AMOUNT_DATE", "total", "reason.duplicateAmountDate", params));
  }
  return reasons;
}

// ---------- Clerk edits ----------

export type EditedField = KeyField | "line_items";

export type ReviewResult = CheckResult & { originalReasons: Reason[] };

// An empty box and "no value" are the same thing.
const sameValue = (a: unknown, b: unknown) => (a ?? "") === (b ?? "");

export function isLineCellEdited(
  original: LineItem | undefined,
  line: LineItem,
  column: keyof LineItem,
): boolean {
  return !original || !sameValue(original[column], line[column]);
}

// Compares with the AI's first reading, so typing a value back is not an edit.
export function changedFields(original: Invoice, current: Invoice): EditedField[] {
  const keys = Object.keys(original.confidence) as KeyField[];
  const changed: EditedField[] = keys.filter((key) => !sameValue(original[key], current[key]));
  const columns = ["description", "quantity", "unit_price", "amount"] as const;
  const linesChanged =
    original.line_items.length !== current.line_items.length ||
    current.line_items.some((line, i) =>
      columns.some((column) => isLineCellEdited(original.line_items[i], line, column)),
    );
  return linesChanged ? [...changed, "line_items"] : changed;
}

// Checks the current values without forgetting what the AI first read.
// An edited invoice is never SAFE: a person's correction must stay visible.
export function reviewInvoice(
  current: Invoice,
  original: Invoice,
  context: CheckContext,
): ReviewResult {
  const before = checkInvoice(original, context);
  // Confidence belongs to the AI's reading, so we take it from the original.
  const now = checkInvoice({ ...current, confidence: original.confidence }, context);
  const changed = changedFields(original, current);

  const edits = changed.map((field) =>
    reason("CLERK_EDITED", field, "reason.edited", { field: t(`field.${field}`) }),
  );
  // The AI's doubt about a value no longer applies once the clerk has replaced it.
  const stillTrue = now.reasons.filter(
    (r) => !(r.code === "LOW_CONFIDENCE" && changed.includes(r.field as EditedField)),
  );
  // A duplicate warning cannot be edited away.
  const keptDuplicates = before.reasons.filter(
    (r) => r.code.startsWith("DUPLICATE") && !now.reasons.some((n) => n.message === r.message),
  );
  const reasons = [...keptDuplicates, ...stillTrue, ...edits];

  let status: Status = reasons.length > 0 ? "NEEDS_REVIEW" : "SAFE_TO_APPROVE";
  if ([before.status, now.status].includes("POSSIBLE_DUPLICATE")) status = "POSSIBLE_DUPLICATE";

  const matches = [...before.duplicates, ...now.duplicates];
  const duplicates = [...new Map(matches.map((d) => [d.id, d])).values()];
  return { status, reasons, duplicates, originalReasons: before.reasons };
}
