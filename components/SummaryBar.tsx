/**
 * components/SummaryBar.tsx
 * Top-of-page summary strip. During classification it shows a "Classifying N
 * deductions..." progress hint. Once classification is done it shows three
 * stats: total deductions, flagged invalid, and total recoverable dollars.
 */

import type { ClassifiedDeductionRow } from "@/lib/types";

interface SummaryBarProps {
  rows: ClassifiedDeductionRow[];
  isClassifying: boolean;
}

// Pretty USD formatter used in the recoverable amount stat.
function formatUsd(n: number): string {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

export default function SummaryBar({ rows, isClassifying }: SummaryBarProps) {
  const total = rows.length;
  const invalid = rows.filter((r) => r.status === "INVALID");
  const recoverable = invalid.reduce((s, r) => s + r.amount, 0);

  if (isClassifying) {
    return (
      <div className="mb-4 flex items-center justify-between rounded-xl border border-border bg-panel px-5 py-4">
        <div className="text-sm text-ink-soft">
          Classifying <span className="font-medium text-ink">{total}</span> deductions...
        </div>
        <div className="h-1 w-32 overflow-hidden rounded-full bg-border">
          <div className="h-full w-1/2 animate-pulse bg-olive" />
        </div>
      </div>
    );
  }

  return (
    <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
      <Stat label="Total deductions" value={String(total)} />
      <Stat label="Flagged invalid" value={String(invalid.length)} accent />
      <Stat label="Potentially recoverable" value={formatUsd(recoverable)} accent strong />
    </div>
  );
}

// Single stat tile used three times — keeps the grid declarative.
function Stat({
  label,
  value,
  accent,
  strong,
}: {
  label: string;
  value: string;
  accent?: boolean;
  strong?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-panel px-5 py-4">
      <div className="text-xs uppercase tracking-wide text-ink-soft">{label}</div>
      <div
        className={`mt-1 text-2xl ${strong ? "font-bold" : "font-semibold"} ${
          accent ? "text-olive" : "text-ink"
        }`}
      >
        {value}
      </div>
    </div>
  );
}
