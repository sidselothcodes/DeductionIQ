/**
 * components/ProcessingOverlay.tsx
 * Not a modal — a thin inline notice rendered above the table while AI
 * classifies rows. Per-row skeletons live in DeductionRow itself. This
 * component exists so page.tsx never needs its own loading state.
 */

import { Loader2 } from "lucide-react";

interface ProcessingOverlayProps {
  count: number;
  visible: boolean;
}

export default function ProcessingOverlay({ count, visible }: ProcessingOverlayProps) {
  if (!visible) return null;
  return (
    <div className="mb-3 flex items-center gap-2 text-xs text-ink-soft">
      <Loader2 className="h-3.5 w-3.5 animate-spin text-olive" />
      <span>AI is classifying {count} deductions in parallel…</span>
    </div>
  );
}
