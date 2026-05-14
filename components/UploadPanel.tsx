/**
 * components/UploadPanel.tsx
 * Centered full-screen upload state. Drag-and-drop or click-to-browse a
 * remittance CSV. Also offers a "Download sample CSV" link that produces
 * the mock data as a real .csv file the user can re-upload.
 */

"use client";

import { useRef, useState } from "react";
import { UploadCloud, Download } from "lucide-react";
import { mockDeductionsToCsv } from "@/lib/mockData";

interface UploadPanelProps {
  onFile: (file: File) => void;
  onUseMock: () => void;
}

export default function UploadPanel({ onFile, onUseMock }: UploadPanelProps) {
  const [isDrag, setIsDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Trigger the hidden file input when the dropzone is clicked.
  const openPicker = () => inputRef.current?.click();

  // Handle a file dropped onto the zone — also stops the browser default.
  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDrag(false);
    const f = e.dataTransfer.files?.[0];
    if (f) onFile(f);
  };

  // Build the sample CSV blob and trigger a download in the browser.
  const downloadSample = () => {
    const blob = new Blob([mockDeductionsToCsv()], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "metro-foods-remittance-sample.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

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

      <div className="flex items-center justify-center px-6 pt-16 pb-12">
        <div className="w-full max-w-2xl text-center">
          <h1 className="text-2xl font-semibold text-ink">
            Upload retailer remittance
          </h1>
          <p className="mt-2 text-sm text-ink-soft">
            We&apos;ll classify every deduction and flag the ones worth disputing.
          </p>

          <div
            onClick={openPicker}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDrag(true);
            }}
            onDragLeave={() => setIsDrag(false)}
            onDrop={onDrop}
            className={`mt-8 cursor-pointer rounded-xl border-2 border-dashed px-8 py-16 transition-colors ${
              isDrag
                ? "border-olive bg-olive-light"
                : "border-olive-border bg-panel hover:bg-olive-light"
            }`}
          >
            <UploadCloud className="mx-auto h-10 w-10 text-olive" />
            <div className="mt-4 text-base font-medium text-ink">
              Drop your remittance CSV here
            </div>
            <div className="mt-1 text-sm text-ink-soft">or click to browse</div>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onFile(f);
            }}
          />

          <div className="mt-5 flex items-center justify-center gap-4 text-sm">
            <button
              type="button"
              onClick={downloadSample}
              className="inline-flex items-center gap-1 text-olive hover:text-olive-dark"
            >
              <Download className="h-4 w-4" />
              Download sample CSV
            </button>
            <span className="text-border">•</span>
            <button
              type="button"
              onClick={onUseMock}
              className="inline-flex items-center rounded-md bg-[#6b7c4b] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#5a6a3d]"
            >
              Use demo data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
