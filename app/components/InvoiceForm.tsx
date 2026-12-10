"use client";

import { t } from "@/lib/i18n/en";
import type { Invoice, KeyField, LineItem } from "@/lib/schema";
import { isLowConfidence } from "@/lib/validate";

const TEXT_FIELDS = ["vendor_name", "invoice_number", "issue_date", "due_date", "currency"] as const;
const AMOUNT_FIELDS = ["subtotal", "tax", "total"] as const;
const LINE_NUMBERS = ["quantity", "unit_price", "amount"] as const;
const EMPTY_LINE: LineItem = { description: null, quantity: null, unit_price: null, amount: null };

// An empty box means "no value", which we keep as null.
const toText = (value: string) => (value === "" ? null : value);
const toNumber = (value: string) => (value === "" ? null : Number(value));

type Props = { invoice: Invoice; onChange: (invoice: Invoice) => void };

export function InvoiceForm({ invoice, onChange }: Props) {
  // A field the clerk has typed in is now human-checked: confidence 1.
  function setField(field: KeyField, value: string | number | null) {
    onChange({ ...invoice, [field]: value, confidence: { ...invoice.confidence, [field]: 1 } });
  }

  function setLines(line_items: LineItem[]) {
    onChange({ ...invoice, line_items });
  }

  function setLine(index: number, change: Partial<LineItem>) {
    setLines(invoice.line_items.map((line, i) => (i === index ? { ...line, ...change } : line)));
  }

  function field(name: KeyField, isAmount: boolean) {
    const low = isLowConfidence(invoice, name);
    return (
      <label key={name} className="block text-sm font-medium">
        {t(`field.${name}`)}
        <input
          type={isAmount ? "number" : "text"}
          step={isAmount ? "any" : undefined}
          placeholder={name.endsWith("_date") ? "YYYY-MM-DD" : undefined}
          className={`input mt-1 ${low ? "input-warning" : ""}`}
          value={invoice[name] ?? ""}
          onChange={(event) =>
            setField(name, (isAmount ? toNumber : toText)(event.target.value))
          }
        />
        {low && <span className="text-xs text-amber-800">{t("form.lowConfidence")}</span>}
      </label>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {TEXT_FIELDS.map((name) => field(name, false))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] text-sm">
          <caption className="pb-1 text-left font-semibold">{t("form.lineItems")}</caption>
          <thead>
            <tr className="text-left text-slate-600">
              <th className="w-2/5">{t("line.description")}</th>
              {LINE_NUMBERS.map((column) => (
                <th key={column}>{t(`line.${column}`)}</th>
              ))}
              <th><span className="sr-only">{t("line.remove")}</span></th>
            </tr>
          </thead>
          <tbody>
            {invoice.line_items.map((line, index) => (
              <tr key={index}>
                <td className="p-0.5">
                  <input
                    className="input"
                    aria-label={`${t("line.description")} ${index + 1}`}
                    value={line.description ?? ""}
                    onChange={(e) => setLine(index, { description: toText(e.target.value) })}
                  />
                </td>
                {LINE_NUMBERS.map((column) => (
                  <td key={column} className="p-0.5">
                    <input
                      type="number"
                      step="any"
                      className="input"
                      aria-label={`${t(`line.${column}`)} ${index + 1}`}
                      value={line[column] ?? ""}
                      onChange={(e) => setLine(index, { [column]: toNumber(e.target.value) })}
                    />
                  </td>
                ))}
                <td className="p-0.5">
                  <button
                    type="button"
                    className="button-quiet"
                    aria-label={`${t("line.remove")} ${index + 1}`}
                    onClick={() => setLines(invoice.line_items.filter((_, i) => i !== index))}
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          type="button"
          className="button-quiet mt-2"
          onClick={() => setLines([...invoice.line_items, EMPTY_LINE])}
        >
          {t("line.add")}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {AMOUNT_FIELDS.map((name) => field(name, true))}
      </div>
    </div>
  );
}
