"use client";

import { useEffect, useState } from "react";
import type { SavedInvoice } from "@/lib/db";
import { t } from "@/lib/i18n/en";
import { changedFields, type EditedField, type Status } from "@/lib/validate";
import { EditedMark } from "../components/EditedMark";
import { StatusBadge } from "../components/StatusBadge";

const STATUSES: Status[] = ["SAFE_TO_APPROVE", "NEEDS_REVIEW", "POSSIBLE_DUPLICATE"];

type List = { filter: string; invoices?: SavedInvoice[]; error?: string };

export default function InvoicesPage() {
  const [filter, setFilter] = useState("");
  const [list, setList] = useState<List | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/invoices?status=${filter}`, { signal: controller.signal })
      .then((response) => response.json())
      .then((body) => setList({ filter, ...body }))
      .catch(() => {
        if (!controller.signal.aborted) setList({ filter, error: t("error.network") });
      });
    return () => controller.abort();
  }, [filter]);

  const loading = list?.filter !== filter;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t("list.title")}</h1>
      <label className="block max-w-xs text-sm font-medium">
        {t("list.filter")}
        <select className="input mt-1" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">{t("list.all")}</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>{t(`status.${status}`)}</option>
          ))}
        </select>
      </label>

      <div aria-live="polite">
        {loading && <p>{t("list.loading")}</p>}
        {!loading && list.error && <p role="alert" className="text-red-800">{list.error}</p>}
        {!loading && list.invoices?.length === 0 && <p>{t("list.empty")}</p>}
      </div>

      {!loading && !!list.invoices?.length && (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="text-slate-600">
              <tr>
                <th>{t("field.vendor_name")}</th>
                <th>{t("field.invoice_number")}</th>
                <th>{t("field.issue_date")}</th>
                <th>{t("field.total")}</th>
                <th>{t("list.statusAtApproval")}</th>
                <th>{t("list.approved")}</th>
              </tr>
            </thead>
            <tbody>
              {list.invoices.map((invoice) => (
                <Row key={invoice.id} invoice={invoice} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Row({ invoice }: { invoice: SavedInvoice }) {
  const { original } = invoice;
  // Confidence scores are not needed to compare values.
  const changed = original
    ? changedFields(original, { ...invoice, confidence: original.confidence })
    : [];
  const mark = (field: EditedField) =>
    original && field !== "line_items" && changed.includes(field) ? (
      <EditedMark was={original[field]} />
    ) : null;
  // Edited fields that have no column of their own.
  const others = (["due_date", "currency", "subtotal", "tax", "line_items"] as const).filter(
    (field) => changed.includes(field),
  );

  return (
    <tr className="border-t border-slate-200 align-top">
      <td className="py-2">{invoice.vendor_name ?? "—"}{mark("vendor_name")}</td>
      <td>{invoice.invoice_number ?? "—"}{mark("invoice_number")}</td>
      <td>{invoice.issue_date ?? "—"}{mark("issue_date")}</td>
      <td>{invoice.total?.toFixed(2) ?? "—"} {invoice.currency}{mark("total")}</td>
      <td>
        <StatusBadge status={invoice.status} />
        {invoice.reasons.map((r, index) => (
          <p key={index} className="text-xs text-slate-600">{r.message}</p>
        ))}
        {others.map((field) => (
          <div key={field} className="text-xs">
            {t(`field.${field}`)}
            {field === "line_items" ? null : mark(field)}
          </div>
        ))}
        {changed.length > 0 && invoice.original_reasons.length > 0 && (
          <div className="mt-1 text-xs text-slate-600">
            <p className="font-semibold">{t("edit.originalFlags")}</p>
            {invoice.original_reasons.map((r, index) => (
              <p key={index}>{r.message}</p>
            ))}
          </div>
        )}
      </td>
      <td>{invoice.approved_at?.slice(0, 10)}</td>
    </tr>
  );
}
