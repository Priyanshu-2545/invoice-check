"use client";

import { useState } from "react";
import { t } from "@/lib/i18n/en";

type Props = { busy: boolean; onFile: (file: File) => void };

export function UploadBox({ busy, onFile }: Props) {
  const [dragging, setDragging] = useState(false);

  return (
    // A <label> makes the whole box open the file picker, mouse or keyboard.
    <label
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        const file = event.dataTransfer.files[0];
        if (file && !busy) onFile(file);
      }}
      className={`flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed p-8 text-center focus-within:ring-2 focus-within:ring-blue-700 ${
        dragging ? "border-blue-700 bg-blue-50" : "border-slate-300 bg-white"
      }`}
    >
      <span className="font-semibold">{busy ? t("upload.reading") : t("upload.prompt")}</span>
      <span className="text-sm text-slate-600">{t("upload.hint")}</span>
      <input
        type="file"
        accept="application/pdf,image/png,image/jpeg"
        className="sr-only"
        disabled={busy}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = ""; // so the same file can be chosen again
          if (file) onFile(file);
        }}
      />
    </label>
  );
}
