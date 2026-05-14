/**
 * components/FlagBadge.tsx
 * Compact "Valid" / "Invalid" status pill. Invalid uses the olive accent
 * palette to draw attention; Valid is soft gray to recede.
 */

import type { DeductionStatus } from "@/lib/types";

interface FlagBadgeProps {
  status: DeductionStatus;
}

export default function FlagBadge({ status }: FlagBadgeProps) {
  if (status === "INVALID") {
    return (
      <span className="inline-flex items-center rounded-full border border-olive-border bg-olive-light px-2.5 py-1 text-xs font-medium text-olive">
        Invalid
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-[#f3f4f6] px-2.5 py-1 text-xs font-medium text-ink-soft">
      Valid
    </span>
  );
}
