import { t } from "@/lib/i18n/en";
import type { Status } from "@/lib/validate";

// Colour is never the only signal: each status also has a symbol and words.
const STYLES: Record<Status, { symbol: string; className: string }> = {
  SAFE_TO_APPROVE: { symbol: "✓", className: "border-green-700 bg-green-100 text-green-900" },
  NEEDS_REVIEW: { symbol: "!", className: "border-amber-600 bg-amber-100 text-amber-900" },
  POSSIBLE_DUPLICATE: { symbol: "✕", className: "border-red-700 bg-red-100 text-red-900" },
};

export function StatusBadge({ status, large = false }: { status: Status; large?: boolean }) {
  const { symbol, className } = STYLES[status];
  const size = large ? "px-4 py-3 text-xl" : "px-2 py-0.5 text-xs";
  return (
    <span className={`inline-flex items-center gap-2 rounded-md border-2 font-bold ${size} ${className}`}>
      <span aria-hidden="true">{symbol}</span>
      {t(`status.${status}`)}
    </span>
  );
}
