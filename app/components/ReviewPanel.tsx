"use client";

import { useEffect, useState } from "react";
import { t } from "@/lib/i18n/en";
import type { Invoice } from "@/lib/schema";
import { changedFields, type ReviewResult } from "@/lib/validate";
import { DuplicateCompare } from "./DuplicateCompare";
import { InvoiceForm } from "./InvoiceForm";
import { StatusBadge } from "./StatusBadge";

const RECHECK_DELAY_MS = 400;

type Props = { initial: Invoice; fileHash: string };

// A check result remembers which version of the invoice it belongs to.
type Check = { invoice: Invoice; result?: ReviewResult; error?: string };

export function ReviewPanel({ initial, fileHash }: Props) {
  const [invoice, setInvoice] = useState(initial);
  const [check, setCheck] = useState<Check | null>(null);
  const [reviewed, setReviewed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [approved, setApproved] = useState(false);
  const [saveError, setSaveError] = useState("");

  // Re-run the checks shortly after the clerk stops typing.
  useEffect(() => {
    if (approved) return; // it would now match itself as a duplicate
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch("/api/check", {
          method: "POST",
          body: JSON.stringify({ invoice, original: initial, file_hash: fileHash }),
          signal: controller.signal,
        });
        const body = await response.json();
        setCheck(response.ok ? { invoice, result: body } : { invoice, error: body.error });
      } catch {
        if (!controller.signal.aborted) setCheck({ invoice, error: t("error.network") });
      }
    }, RECHECK_DELAY_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [invoice, initial, fileHash, approved]);

  // While a newer version is being checked, the old verdict must not be acted on.
  const stale = check?.invoice !== invoice;
  const result = check?.result;
  const safe = result?.status === "SAFE_TO_APPROVE";
  const badDates = result?.reasons.some((r) => r.code === "INVALID_DATE");
  const canApprove =
    !stale && !!result && !badDates && (safe || reviewed) && !saving && !approved;

  const edited = changedFields(initial, invoice).length > 0;

  function edit(next: Invoice) {
    setInvoice(next);
    setReviewed(false); // a tick only covers what the clerk actually saw
    setSaveError("");
  }

  async function approve() {
    if (result?.status === "POSSIBLE_DUPLICATE" && !window.confirm(t("approve.confirmDuplicate"))) {
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      const response = await fetch("/api/invoices", {
        method: "POST",
        body: JSON.stringify({ invoice, original: initial, file_hash: fileHash, reviewed }),
      });
      if (response.ok) {
        setApproved(true);
      } else {
        const { error } = await response.json();
        edit({ ...invoice }); // records may have changed, so check again
        setSaveError(error);
      }
    } catch {
      setSaveError(t("error.network"));
    }
    setSaving(false);
  }

  // min-w-0: lets this column shrink, so wide content scrolls inside it.
  return (
    <div className="min-w-0 space-y-4">
      <section className="card space-y-3" aria-live="polite">
        {result && <StatusBadge status={result.status} large />}
        {stale && <p className="text-sm text-slate-600">{t("check.running")}</p>}
        {!stale && check?.error && <p className="text-sm text-red-800">{check.error}</p>}
        {result && result.reasons.length === 0 && <p className="text-sm">{t("check.allPassed")}</p>}
        {result && result.reasons.length > 0 && (
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {result.reasons.map((r, index) => (
              <li key={index}>{r.message}</li>
            ))}
          </ul>
        )}
        {edited && result && (
          <div className="border-t border-slate-200 pt-3 text-sm text-slate-600">
            <p className="font-semibold">{t("edit.originalFlags")}</p>
            {result.originalReasons.length === 0 ? (
              <p>{t("edit.noOriginalFlags")}</p>
            ) : (
              <ul className="list-disc pl-5">
                {result.originalReasons.map((r, index) => (
                  <li key={index}>{r.message}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      {result?.duplicates.map((earlier) => (
        <DuplicateCompare key={earlier.id} invoice={invoice} earlier={earlier} />
      ))}

      {/* A fieldset will not shrink below its content unless told to. */}
      <fieldset disabled={saving || approved} className="card min-w-0">
        <InvoiceForm invoice={invoice} original={initial} onChange={edit} />
      </fieldset>

      <section className="card space-y-3">
        {result && !safe && !approved && (
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              className="mt-1"
              checked={reviewed}
              disabled={stale}
              onChange={(event) => setReviewed(event.target.checked)}
            />
            {t("approve.reviewed")}
          </label>
        )}
        <button type="button" className="button" disabled={!canApprove} onClick={approve}>
          {saving ? t("approve.saving") : t("approve.button")}
        </button>
        <p className="text-xs text-slate-600">{t("approve.noPayment")}</p>
        <div aria-live="polite">
          {approved && <p className="font-semibold text-green-800">{t("approve.done")}</p>}
          {saveError && <p className="text-sm text-red-800">{saveError}</p>}
        </div>
      </section>
    </div>
  );
}
