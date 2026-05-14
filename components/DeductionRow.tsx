/**
 * components/DeductionRow.tsx
 * One <tr> in the deductions table. Owns its visual treatment:
 *   - invalid rows get the soft olive tint + a "Generate Dispute" button
 *   - while classifying, the category and status cells render as skeletons
 *   - hovering an invalid row's category badge surfaces the AI's reasoning
 */

import { Loader2, ArrowRight } from "lucide-react";
import type { ClassifiedDeductionRow } from "@/lib/types";
import ClassificationBadge from "./ClassificationBadge";
import FlagBadge from "./FlagBadge";

interface DeductionRowProps {
  row: ClassifiedDeductionRow;
  isClassifying: boolean;
  isActive: boolean;
  isGenerating: boolean;
  onGenerate: (row: ClassifiedDeductionRow) => void;
}

// Compact USD formatter used in the amount column.
function fmtUsd(n: number): string {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export default function DeductionRow({
  row,
  isClassifying,
  isActive,
  isGenerating,
  onGenerate,
}: DeductionRowProps) {
  const invalid = row.status === "INVALID";
  const bg = isClassifying
    ? "bg-white"
    : invalid
      ? "bg-olive-tint hover:bg-olive-light"
      : "hover:bg-panel";

  return (
    <tr className={`${bg} border-t border-border transition-colors ${isActive ? "ring-1 ring-olive-border" : ""}`}>
      <td className="px-4 py-3 text-sm text-ink-soft">{row.date}</td>
      <td className="px-4 py-3 text-sm font-medium text-ink">{row.code}</td>
      <td className="px-4 py-3 text-sm text-ink">{row.description}</td>
      <td className="px-4 py-3 text-right text-sm font-medium text-ink tabular-nums">
        {fmtUsd(row.amount)}
      </td>
      <td className="px-4 py-3">
        {isClassifying ? (
          <div className="skeleton h-6 w-36" />
        ) : (
          <ClassificationBadge
            category={row.category}
            title={invalid ? row.reasoning : undefined}
          />
        )}
      </td>
      <td className="px-4 py-3">
        {isClassifying ? (
          <div className="skeleton h-6 w-14" />
        ) : (
          <FlagBadge status={row.status} />
        )}
      </td>
      <td className="px-4 py-3 text-right">
        {!isClassifying && invalid && (
          isActive && isGenerating ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-ink-soft">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Generating…
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onGenerate(row)}
              className="inline-flex items-center gap-1 rounded-md bg-olive px-2.5 py-1.5 text-xs font-medium text-white hover:bg-olive-dark"
            >
              Generate Dispute
              <ArrowRight className="h-3 w-3" />
            </button>
          )
        )}
      </td>
    </tr>
  );
}
