/**
 * components/DeductionTable.tsx
 * Renders the deductions table with two local views:
 *   - "Raw CSV"      : exactly what the retailer sent (4 columns, no styling)
 *   - "AI Results"   : full classified table with badges, highlighting, actions
 * Toggle state is local to this component — hooks/page.tsx are untouched.
 */

"use client";

import { useState } from "react";
import type { ClassifiedDeductionRow } from "@/lib/types";
import DeductionRow from "./DeductionRow";
import ProcessingOverlay from "./ProcessingOverlay";

interface DeductionTableProps {
  rows: ClassifiedDeductionRow[];
  isClassifying: boolean;
  activeRowId: string | null;
  isGenerating: boolean;
  onGenerate: (row: ClassifiedDeductionRow) => void;
}

type View = "raw" | "ai";

// Compact USD formatter used in the banner totals.
function fmtUsd(n: number): string {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

export default function DeductionTable({
  rows,
  isClassifying,
  activeRowId,
  isGenerating,
  onGenerate,
}: DeductionTableProps) {
  const [view, setView] = useState<View>("ai");
  const total = rows.reduce((s, r) => s + r.amount, 0);
  const invalid = rows.filter((r) => r.status === "INVALID");
  const recoverable = invalid.reduce((s, r) => s + r.amount, 0);

  return (
    <div>
      <ProcessingOverlay count={rows.length} visible={isClassifying} />

      <div className="mb-3 flex items-center justify-between gap-3">
        <Banner view={view} total={total} count={rows.length} invalid={invalid.length} recoverable={recoverable} />
        <Toggle view={view} onChange={setView} />
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-white shadow-card">
        <table className="min-w-full divide-y divide-border">
          <thead className="bg-panel">
            <tr>
              <Th>Date</Th>
              <Th>Deduction Code</Th>
              <Th>Description</Th>
              <Th align="right">Amount</Th>
              {view === "ai" && (
                <>
                  <Th>Category</Th>
                  <Th>Status</Th>
                  <Th align="right">Action</Th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {view === "ai"
              ? rows.map((row) => (
                  <DeductionRow
                    key={row.id}
                    row={row}
                    isClassifying={isClassifying}
                    isActive={activeRowId === row.id}
                    isGenerating={isGenerating && activeRowId === row.id}
                    onGenerate={onGenerate}
                  />
                ))
              : rows.map((row) => <RawRow key={row.id} row={row} />)}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Single plain-style row used by the Raw CSV view — no highlighting at all.
function RawRow({ row }: { row: ClassifiedDeductionRow }) {
  return (
    <tr className="border-t border-border bg-white">
      <td className="px-4 py-3 text-sm text-ink-soft">{row.date}</td>
      <td className="px-4 py-3 text-sm font-medium text-ink">{row.code}</td>
      <td className="px-4 py-3 text-sm text-ink">{row.description}</td>
      <td className="px-4 py-3 text-right text-sm font-medium text-ink tabular-nums">
        {row.amount.toLocaleString("en-US", { style: "currency", currency: "USD" })}
      </td>
    </tr>
  );
}

// Subtle banner above the table, copy differs by view.
function Banner({
  view,
  total,
  count,
  invalid,
  recoverable,
}: {
  view: View;
  total: number;
  count: number;
  invalid: number;
  recoverable: number;
}) {
  const text =
    view === "raw"
      ? `Raw data as received from Metro Foods Wholesale — ${count} deductions, ${fmtUsd(total)} total`
      : `AI classified ${count} deductions — ${invalid} flagged invalid, ${fmtUsd(recoverable)} potentially recoverable`;
  return (
    <div className="rounded border border-[#e5e7eb] bg-[#f9fafb] px-4 py-2 text-xs text-[#6b7280]">
      {text}
    </div>
  );
}

// Two-pill toggle between the raw and AI views.
function Toggle({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  return (
    <div className="inline-flex shrink-0 items-center gap-1">
      <Pill selected={view === "raw"} onClick={() => onChange("raw")}>Raw CSV</Pill>
      <Pill selected={view === "ai"} onClick={() => onChange("ai")}>AI Results</Pill>
    </div>
  );
}

// Single pill button; the selected state uses the olive accent.
function Pill({
  selected,
  children,
  onClick,
}: {
  selected: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  const base = "rounded-full px-3 py-1.5 text-xs font-medium transition-colors";
  const styles = selected
    ? "bg-[#6b7c4b] text-white"
    : "border border-[#e5e7eb] bg-white text-[#6b7280] hover:bg-panel";
  return (
    <button type="button" onClick={onClick} className={`${base} ${styles}`}>
      {children}
    </button>
  );
}

// Header cell with optional right alignment.
function Th({ children, align = "left" }: { children: React.ReactNode; align?: "left" | "right" }) {
  return (
    <th
      scope="col"
      className={`px-4 py-3 text-xs font-medium uppercase tracking-wide text-ink-soft ${
        align === "right" ? "text-right" : "text-left"
      }`}
    >
      {children}
    </th>
  );
}
