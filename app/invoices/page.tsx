"use client";

import { useEffect, useState } from "react";
import type { SavedInvoice } from "@/lib/db";
import { t } from "@/lib/i18n/en";
import type { Status } from "@/lib/validate";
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
                <tr key={invoice.id} className="border-t border-slate-200 align-top">
                  <td className="py-2">{invoice.vendor_name ?? "—"}</td>
                  <td>{invoice.invoice_number ?? "—"}</td>
                  <td>{invoice.issue_date ?? "—"}</td>
                  <td>{invoice.total?.toFixed(2) ?? "—"} {invoice.currency}</td>
                  <td>
                    <StatusBadge status={invoice.status} />
                    {invoice.reasons.map((r, index) => (
                      <p key={index} className="text-xs text-slate-600">{r.message}</p>
                    ))}
                  </td>
                  <td>{invoice.approved_at?.slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
