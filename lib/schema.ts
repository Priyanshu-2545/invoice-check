// The shape of one invoice. Used to (1) tell Gemini what to return and
// (2) check what Gemini or the browser actually sent us.
import { z } from "zod";

// Every value is nullable: "not on the invoice" must stay null, never a guess.
const text = z.string().nullable();
const amount = z.number().nullable();
const score = z.number().min(0).max(1).nullable();

export const LineItemSchema = z.object({
  description: text,
  quantity: amount,
  unit_price: amount,
  amount: amount,
});

export const ConfidenceSchema = z.object({
  vendor_name: score,
  invoice_number: score,
  issue_date: score,
  due_date: score,
  currency: score,
  subtotal: score,
  tax: score,
  total: score,
});

export const InvoiceSchema = z.object({
  vendor_name: text,
  invoice_number: text,
  issue_date: text, // YYYY-MM-DD
  due_date: text, // YYYY-MM-DD
  currency: text, // ISO code, e.g. GBP
  line_items: z.array(LineItemSchema).max(200),
  subtotal: amount,
  tax: amount,
  total: amount,
  confidence: ConfidenceSchema,
});

// The copy we send to Gemini, without size and range limits: with them it
// rejects the request (HTTP 400). InvoiceSchema still enforces them on the reply.
export function modelJsonSchema() {
  return z.toJSONSchema(InvoiceSchema, {
    override: ({ jsonSchema }) => {
      delete jsonSchema.maxItems;
      delete jsonSchema.minimum;
      delete jsonSchema.maximum;
    },
  });
}

// SHA-256 of the uploaded file, as 64 hex characters.
export const FileHashSchema = z.string().regex(/^[0-9a-f]{64}$/);

export type LineItem = z.infer<typeof LineItemSchema>;
export type Invoice = z.infer<typeof InvoiceSchema>;
export type KeyField = keyof Invoice["confidence"];
