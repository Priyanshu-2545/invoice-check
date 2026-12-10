import { t } from "@/lib/i18n/en";

// Marks a value the clerk changed, and shows what the AI had read.
export function EditedMark({ was }: { was: string | number | null }) {
  return (
    <span className="block text-xs font-normal text-blue-800">
      {t("edit.mark")} ({t("edit.was", { value: was ?? t("edit.empty") })})
    </span>
  );
}
