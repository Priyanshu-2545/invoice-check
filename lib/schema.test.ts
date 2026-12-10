import { describe, expect, it } from "vitest";
import { InvoiceSchema, modelJsonSchema } from "./schema";

describe("schema sent to Gemini", () => {
  // Gemini answers HTTP 400 "too many states" when these limits are included.
  it("carries no size or range limits", () => {
    expect(JSON.stringify(modelJsonSchema())).not.toMatch(/"(maxItems|minimum|maximum)"/);
  });

  it("still lets our own validation enforce them on the reply", () => {
    const shape = InvoiceSchema.shape.confidence.shape.total;
    expect(shape.safeParse(2).success).toBe(false);
  });
});
