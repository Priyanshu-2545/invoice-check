import { t } from "@/lib/i18n/en";
import type { Invoice } from "@/lib/schema";
import type { EarlierInvoice } from "@/lib/validate";

const FIELDS = [
  "vendor_name",
  "invoice_number",
  "issue_date",
  "due_date",
  "currency",
  "subtotal",
  "tax",
  "total",
] as const;

type Props = { invoice: Invoice; earlier: EarlierInvoice };

export function DuplicateCompare({ invoice, earlier }: Props) {
  return (
    <div className="card overflow-x-auto border-red-300">
      <table className="w-full text-sm">
        <caption className="pb-2 text-left font-semibold">
          {t("duplicate.title", { date: earlier.approved_at?.slice(0, 10) ?? t("value.unknown") })}
        </caption>
        <thead>
          <tr className="text-left text-slate-600">
            <th>{t("duplicate.field")}</th>
            <th>{t("duplicate.this")}</th>
            <th>{t("duplicate.earlier")}</th>
          </tr>
        </thead>
        <tbody>
          {FIELDS.map((field) => {
            const same = invoice[field] !== null && invoice[field] === earlier[field];
            return (
              <tr key={field} className={`border-t border-slate-200 ${same ? "bg-red-50" : ""}`}>
                <th scope="row" className="py-1 text-left font-medium">{t(`field.${field}`)}</th>
                <td>{invoice[field] ?? "—"}</td>
                <td>
                  {earlier[field] ?? "—"}
                  {same && <span className="ml-2 text-xs text-red-800">{t("duplicate.same")}</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
