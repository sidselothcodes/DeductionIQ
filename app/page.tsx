/**
 * app/page.tsx
 * The single page of the app. Composition only — all state and behavior
 * live in hooks. Switches between four UI states:
 *   1) Upload (no file yet)
 *   2) Processing (classification in flight)
 *   3) Results (classified table + summary)
 *   4) Dispute panel open (overlay on results)
 */

"use client";

import { useDeductions } from "@/hooks/useDeductions";
import { useDisputeLetter } from "@/hooks/useDisputeLetter";
import UploadPanel from "@/components/UploadPanel";
import SummaryBar from "@/components/SummaryBar";
import DeductionTable from "@/components/DeductionTable";
import DisputePanel from "@/components/DisputePanel";

export default function Page() {
  const {
    rows,
    isLoaded,
    isClassifying,
    loadFromFile,
    loadMock,
  } = useDeductions();

  const {
    activeRow,
    letter,
    isGenerating,
    error,
    generateFor,
    close,
  } = useDisputeLetter();

  // State 1: Upload screen — nothing loaded yet.
  if (!isLoaded) {
    return <UploadPanel onFile={loadFromFile} onUseMock={loadMock} />;
  }

  // States 2–4: header, summary, table; dispute panel overlays the right side.
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-[#e5e7eb] bg-white">
        <div className="mx-auto max-w-7xl px-6 py-10 text-center">
          <div className="text-sm font-semibold uppercase tracking-widest text-[#6b7c4b]">
            Sunrise Snacks Co. — Trade Finance
          </div>
          <h1 className="mt-2 text-5xl font-bold tracking-tight text-[#111827]">
            Deduction IQ
          </h1>
          <p className="mt-3 text-base text-[#6b7280]">
            AI-powered deduction classification and dispute recovery for CPG brands
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-6">
        <SummaryBar rows={rows} isClassifying={isClassifying} />
        <DeductionTable
          rows={rows}
          isClassifying={isClassifying}
          activeRowId={activeRow?.id ?? null}
          isGenerating={isGenerating}
          onGenerate={generateFor}
        />
      </main>

      <DisputePanel
        row={activeRow}
        letter={letter}
        isGenerating={isGenerating}
        error={error}
        onClose={close}
      />
    </div>
  );
}
