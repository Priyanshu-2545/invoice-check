"use client";

import { useState } from "react";
import { t } from "@/lib/i18n/en";
import type { Invoice } from "@/lib/schema";
import { MAX_FILE_BYTES } from "@/lib/limits";
import { ReviewPanel } from "./ReviewPanel";
import { UploadBox } from "./UploadBox";

type Extraction = { invoice: Invoice; file_hash: string; url: string; isPdf: boolean };

export function Workspace() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [extraction, setExtraction] = useState<Extraction | null>(null);
  const [uploads, setUploads] = useState(0);

  async function upload(file: File) {
    setError("");
    if (extraction) URL.revokeObjectURL(extraction.url); // free the old preview
    setExtraction(null);
    if (file.size > MAX_FILE_BYTES) return setError(t("error.fileSize"));
    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/extract", { method: "POST", body: form });
      const body = await response.json();
      if (!response.ok) setError(body.error);
      else {
        // A local preview, so the clerk can compare fields with the document.
        const url = URL.createObjectURL(file);
        setExtraction({ ...body, url, isPdf: file.type === "application/pdf" });
        setUploads((count) => count + 1);
      }
    } catch {
      setError(t("error.network"));
    }
    setBusy(false);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t("upload.title")}</h1>
      <UploadBox busy={busy} onFile={upload} />
      <p className="text-xs text-slate-600">{t("upload.privacy")}</p>
      {error && (
        <p role="alert" className="card border-red-300 bg-red-50 text-red-900">
          {error}
        </p>
      )}
      {extraction && (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <div className="card lg:sticky lg:top-4">
            {extraction.isPdf ? (
              <iframe src={extraction.url} title={t("preview.title")} className="h-[75vh] w-full" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- local blob, nothing to optimise
              <img src={extraction.url} alt={t("preview.title")} className="w-full" />
            )}
          </div>
          {/* The key gives each upload a fresh form, tick box and status. */}
          <ReviewPanel key={uploads} initial={extraction.invoice} fileHash={extraction.file_hash} />
        </div>
      )}
    </div>
  );
}
