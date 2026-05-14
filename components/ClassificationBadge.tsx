/**
 * components/ClassificationBadge.tsx
 * Small pill that shows a deduction's category with a colored dot.
 * Color choice is purely cosmetic — invalid/valid status is handled
 * separately by FlagBadge.
 */

import type { DeductionCategory } from "@/lib/types";

interface ClassificationBadgeProps {
  category: DeductionCategory;
  // Optional tooltip text — used to show the LLM's reasoning on hover.
  title?: string;
}

// Map each category to a dot color. Subtle palette, no heavy fills.
function dotColor(c: DeductionCategory): string {
  switch (c) {
    case "Promotional Allowance":
      return "bg-[#a3a86b]";
    case "Early Payment Discount":
      return "bg-[#7a9479]";
    case "Compliance Fee":
      return "bg-[#bfa46f]";
    case "Damaged Goods":
      return "bg-[#c98b6b]";
    case "Price Discrepancy":
      return "bg-[#9b6b6b]";
    case "Unsupported Deduction":
      return "bg-[#6b7c4b]";
    default:
      return "bg-ink-soft";
  }
}

export default function ClassificationBadge({ category, title }: ClassificationBadgeProps) {
  return (
    <span
      title={title}
      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-2.5 py-1 text-xs font-medium text-ink"
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor(category)}`} />
      {category}
    </span>
  );
}
