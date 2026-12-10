import { describe, expect, it } from "vitest";
import type { Invoice } from "./schema";
import {
  changedFields,
  checkInvoice,
  normaliseVendor,
  reviewInvoice,
  type EarlierInvoice,
} from "./validate";

const TODAY = "2026-12-10";
const HASH = "a".repeat(64);

// A correct invoice. Each test changes only what it is testing.
function invoice(changes: Partial<Invoice> = {}): Invoice {
  return {
    vendor_name: "Bramble Office Supplies Ltd",
    invoice_number: "BOS-1042",
    issue_date: "2026-11-20",
    due_date: "2026-12-20",
    currency: "GBP",
    line_items: [
      { description: "Paper", quantity: 10, unit_price: 4.5, amount: 45 },
      { description: "Toner", quantity: 2, unit_price: 30, amount: 60 },
    ],
    subtotal: 105,
    tax: 21,
    total: 126,
    confidence: {
      vendor_name: 0.99,
      invoice_number: 0.99,
      issue_date: 0.99,
      due_date: 0.99,
      currency: 0.99,
      subtotal: 0.99,
      tax: 0.99,
      total: 0.99,
    },
    ...changes,
  };
}

function earlier(changes: Partial<EarlierInvoice> = {}): EarlierInvoice {
  return {
    ...invoice(),
    id: "earlier-1",
    file_hash: "b".repeat(64),
    approved_at: "2026-11-25T10:00:00Z",
    ...changes,
  };
}

function check(changes: Partial<Invoice> = {}, saved: EarlierInvoice[] = []) {
  return checkInvoice(invoice(changes), { fileHash: HASH, today: TODAY, earlier: saved });
}

const codes = (result: ReturnType<typeof check>) => result.reasons.map((r) => r.code);

describe("correct invoice", () => {
  it("is safe to approve with no reasons", () => {
    expect(check()).toEqual({ status: "SAFE_TO_APPROVE", reasons: [], duplicates: [] });
  });
});

describe("required fields", () => {
  it.each(["vendor_name", "invoice_number", "issue_date", "total"] as const)(
    "flags a missing %s",
    (field) => {
      const result = check({ [field]: null });
      expect(result.status).toBe("NEEDS_REVIEW");
      expect(result.reasons).toContainEqual(
        expect.objectContaining({ code: "MISSING_FIELD", field }),
      );
    },
  );

  it("treats a blank string as missing", () => {
    expect(codes(check({ invoice_number: "   " }))).toContain("MISSING_FIELD");
  });
});

describe("maths", () => {
  it("flags a wrong total", () => {
    expect(codes(check({ total: 162 }))).toEqual(["TOTAL_MISMATCH"]);
  });

  it("flags line items that do not add up to the subtotal", () => {
    expect(codes(check({ subtotal: 115, total: 136 }))).toEqual(["SUBTOTAL_MISMATCH"]);
  });

  it("flags quantity x unit price that does not match the line amount", () => {
    const result = check({
      line_items: [{ description: "Paper", quantity: 10, unit_price: 4.5, amount: 105 }],
    });
    expect(codes(result)).toEqual(["LINE_MISMATCH"]);
  });

  it("allows 0.01 of rounding but not 0.02", () => {
    expect(check({ total: 126.01 }).status).toBe("SAFE_TO_APPROVE");
    expect(check({ total: 126.02 }).status).toBe("NEEDS_REVIEW");
  });

  it("allows a line without quantity or unit price", () => {
    const line = { description: "Call-out fee", quantity: null, unit_price: null, amount: 105 };
    expect(check({ line_items: [line] }).status).toBe("SAFE_TO_APPROVE");
  });

  // A check we cannot run is not a pass.
  it.each([
    ["no line items", { line_items: [] }],
    ["no subtotal", { subtotal: null }],
    ["no tax", { tax: null }],
    ["a line without an amount", {
      line_items: [{ description: "Paper", quantity: 1, unit_price: 105, amount: null }],
    }],
  ])("flags %s as unverifiable", (_name, changes) => {
    const result = check(changes);
    expect(result.status).toBe("NEEDS_REVIEW");
    expect(codes(result)).toContain("CANNOT_VERIFY");
  });
});

describe("dates", () => {
  it.each(["20/11/2026", "2026-02-30", "soon"])("flags the invalid date %s", (issue_date) => {
    expect(codes(check({ issue_date }))).toContain("INVALID_DATE");
  });

  it("flags a future issue date", () => {
    expect(codes(check({ issue_date: "2026-12-11", due_date: null }))).toEqual(["FUTURE_DATE"]);
  });

  it("flags a due date before the issue date", () => {
    expect(codes(check({ due_date: "2026-11-19" }))).toEqual(["DUE_BEFORE_ISSUE"]);
  });

  it("flags an issue date more than 2 years old", () => {
    expect(codes(check({ issue_date: "2024-12-09" }))).toEqual(["TOO_OLD"]);
    expect(codes(check({ issue_date: "2024-12-10" }))).toEqual([]);
  });
});

describe("currency", () => {
  it("flags a currency other than GBP", () => {
    const result = check({ currency: "EUR" });
    expect(result.status).toBe("NEEDS_REVIEW");
    expect(result.reasons).toEqual([
      { code: "UNEXPECTED_CURRENCY", field: "currency", message: "Non-GBP currency (EUR)." },
    ]);
  });

  it("accepts GBP however it is typed", () => {
    expect(check({ currency: " gbp " }).status).toBe("SAFE_TO_APPROVE");
  });

  it("flags a missing currency, because it cannot be confirmed as GBP", () => {
    expect(codes(check({ currency: null }))).toEqual(["CANNOT_VERIFY"]);
  });
});

describe("confidence", () => {
  it("flags a key field below 0.7", () => {
    const result = check({ confidence: { ...invoice().confidence, total: 0.69 } });
    expect(result.reasons).toEqual([
      expect.objectContaining({ code: "LOW_CONFIDENCE", field: "total" }),
    ]);
  });

  it("accepts exactly 0.7", () => {
    const result = check({ confidence: { ...invoice().confidence, total: 0.7 } });
    expect(result.status).toBe("SAFE_TO_APPROVE");
  });

  it("treats a value with no confidence score as low", () => {
    const result = check({ confidence: { ...invoice().confidence, total: null } });
    expect(codes(result)).toEqual(["LOW_CONFIDENCE"]);
  });
});

describe("duplicates", () => {
  const different = { invoice_number: "BOS-9999", total: 999, issue_date: "2026-01-01" };

  it("detects the same file", () => {
    const result = check({}, [earlier({ ...different, vendor_name: "Other", file_hash: HASH })]);
    expect(result.status).toBe("POSSIBLE_DUPLICATE");
    expect(codes(result)).toEqual(["DUPLICATE_FILE"]);
    expect(result.duplicates.map((d) => d.id)).toEqual(["earlier-1"]);
  });

  it("detects the same vendor and invoice number, however they are written", () => {
    const saved = earlier({
      vendor_name: "BRAMBLE OFFICE SUPPLIES LIMITED.",
      invoice_number: "bos 1042",
      total: 999,
    });
    expect(codes(check({}, [saved]))).toEqual(["DUPLICATE_NUMBER"]);
  });

  it("detects the same vendor, total and issue date", () => {
    const saved = earlier({ invoice_number: "BOS-9999" });
    expect(codes(check({}, [saved]))).toEqual(["DUPLICATE_AMOUNT_DATE"]);
  });

  it("ignores a different vendor with the same number and total", () => {
    expect(check({}, [earlier({ vendor_name: "Quill & Co" })]).status).toBe("SAFE_TO_APPROVE");
  });

  it("does not match two invoices just because both lack a number", () => {
    const saved = earlier({ ...different, invoice_number: null });
    expect(codes(check({ invoice_number: null }, [saved]))).toEqual(["MISSING_FIELD"]);
  });
});

describe("normaliseVendor", () => {
  it.each(["Acme Ltd", "ACME LIMITED", "acme, l.t.d.", "  Acme  "])("reads %s as acme", (name) => {
    expect(normaliseVendor(name)).toBe("acme");
  });
});

describe("clerk edits", () => {
  function review(original: Invoice, current: Invoice, saved: EarlierInvoice[] = []) {
    return reviewInvoice(current, original, { fileHash: HASH, today: TODAY, earlier: saved });
  }

  it("leaves an untouched correct invoice safe", () => {
    const result = review(invoice(), invoice());
    expect(result.status).toBe("SAFE_TO_APPROVE");
    expect(result.originalReasons).toEqual([]);
  });

  it("does not turn green when a wrong total is corrected, and keeps the first flag", () => {
    const result = review(invoice({ total: 162 }), invoice());
    expect(result.status).toBe("NEEDS_REVIEW");
    expect(codes(result)).toEqual(["CLERK_EDITED"]);
    expect(result.originalReasons.map((r) => r.code)).toEqual(["TOTAL_MISMATCH"]);
  });

  it("needs review even when the first reading passed every check", () => {
    const result = review(invoice(), invoice({ vendor_name: "Someone Else" }));
    expect(result.status).toBe("NEEDS_REVIEW");
  });

  it("clears a low-confidence flag only for the edited field, keeping it in the history", () => {
    const confidence = { ...invoice().confidence, total: 0.2, tax: 0.2 };
    const original = invoice({ total: 120, confidence });
    const result = review(original, invoice({ confidence }));
    const low = result.reasons.filter((r) => r.code === "LOW_CONFIDENCE");
    expect(low.map((r) => r.field)).toEqual(["tax"]);
    expect(result.originalReasons.filter((r) => r.code === "LOW_CONFIDENCE")).toHaveLength(2);
  });

  it("ignores confidence scores changed by the browser", () => {
    const original = invoice({ confidence: { ...invoice().confidence, total: 0.2 } });
    expect(codes(review(original, invoice()))).toEqual(["LOW_CONFIDENCE"]);
  });

  it("stays a possible duplicate when the matching number is edited away", () => {
    const saved = earlier({ total: 999 });
    const result = review(invoice(), invoice({ invoice_number: "BOS-2000" }), [saved]);
    expect(result.status).toBe("POSSIBLE_DUPLICATE");
    expect(result.duplicates.map((d) => d.id)).toEqual(["earlier-1"]);
  });

  it("lists changed key fields and line items", () => {
    const line_items = [{ description: "Paper", quantity: 10, unit_price: 4.5, amount: 45 }];
    expect(changedFields(invoice(), invoice({ total: 1, line_items }))).toEqual([
      "total",
      "line_items",
    ]);
  });

  it("does not count a blank box as a change from no value", () => {
    expect(changedFields(invoice({ due_date: null }), invoice({ due_date: "" }))).toEqual([]);
  });
});
