/**
 * components/DisputePanel.tsx
 * Right-side slide-in drawer that displays the generated dispute letter
 * for the currently selected invalid row. Defaults to 420px wide and is
 * resizable between 320–680px via a drag handle on the left edge.
 * Supports copy-to-clipboard, download-as-txt, and close. Can be
 * re-populated with a new letter from any other invalid row without
 * closing first.
 */

"use client";

import { useState } from "react";
import { X, Copy, Download, Loader2 } from "lucide-react";
import type { ClassifiedDeductionRow } from "@/lib/types";
import { useResizablePanel } from "@/hooks/useResizablePanel";

interface DisputePanelProps {
  row: ClassifiedDeductionRow | null;
  letter: string;
  isGenerating: boolean;
  error: string | null;
  onClose: () => void;
}

// USD formatter for the panel header.
function fmtUsd(n: number): string {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export default function DisputePanel({ row, letter, isGenerating, error, onClose }: DisputePanelProps) {
  const [copied, setCopied] = useState(false);
  // Default 420px wide; user can drag left edge between 320px and 680px.
  const { width, dragHandleProps } = useResizablePanel(420, 320, 680);
  if (!row) return null;

  // Copy the letter to clipboard and show a transient "Copied" state.
  const copy = async () => {
    await navigator.clipboard.writeText(letter);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  // Trigger a browser download of the letter as a plain .txt file.
  const download = () => {
    const blob = new Blob([letter], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dispute-${row.code}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <aside
      style={{ width }}
      className="fixed right-0 top-0 z-30 flex h-screen flex-col border-l-2 border-olive bg-white shadow-card"
    >
      <div
        {...dragHandleProps}
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize dispute panel"
        className="group absolute left-0 top-0 h-full w-1 cursor-col-resize bg-[#e5e7eb] hover:bg-[#6b7c4b]"
      />
      <header className="flex items-start justify-between border-b border-border px-5 py-4">
        <div>
          <div className="text-sm font-semibold text-ink">
            {row.code} · <span className="tabular-nums">{fmtUsd(row.amount)}</span>
          </div>
          <div className="text-xs text-ink-soft">Dispute Letter — Metro Foods Wholesale</div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dispute panel"
          className="rounded-md p-1 text-ink-soft hover:bg-panel hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-5 py-5">
        {isGenerating ? (
          <div className="flex h-full items-center justify-center text-sm text-ink-soft">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-olive" />
            Drafting letter…
          </div>
        ) : error ? (
          <div className="rounded-md border border-olive-border bg-olive-light p-4 text-sm text-olive">
            {error}
          </div>
        ) : (
          <article className="whitespace-pre-wrap rounded-lg border border-border bg-panel p-5 text-sm leading-relaxed text-ink">
            {letter}
          </article>
        )}
      </div>

      <footer className="flex gap-2 border-t border-border px-5 py-4">
        <button
          type="button"
          onClick={copy}
          disabled={!letter || isGenerating}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-border bg-white px-3 py-2 text-sm font-medium text-ink hover:bg-panel disabled:opacity-50"
        >
          <Copy className="h-4 w-4" />
          {copied ? "Copied" : "Copy Letter"}
        </button>
        <button
          type="button"
          onClick={download}
          disabled={!letter || isGenerating}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-olive px-3 py-2 text-sm font-medium text-white hover:bg-olive-dark disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          Download .txt
        </button>
      </footer>
    </aside>
  );
}
