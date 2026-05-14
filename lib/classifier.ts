/**
 * classifier.ts
 * Deterministic rule-based pre-classification for deduction codes.
 * Runs *before* the LLM so most rows never need an API call — only rows
 * we can't confidently bucket are forwarded. Saves money and latency.
 *
 * The rules:
 *   - UNSUP-*  → INVALID, Unsupported Deduction
 *   - PRICE-*  → INVALID, Price Discrepancy
 *   - PROMO-*  → VALID,   Promotional Allowance
 *   - EPD-*    → VALID,   Early Payment Discount
 *   - DMG-*    → VALID,   Damaged Goods
 *   - COMP-*   → VALID,   Compliance Fee
 *   - else     → null (needs LLM)
 */

import type {
  ClassifiedDeductionRow,
  DeductionCategory,
  DeductionStatus,
  RawDeductionRow,
} from "./types";

interface RuleHit {
  category: DeductionCategory;
  status: DeductionStatus;
  reasoning: string;
}

// Map a code prefix to its rule outcome. Null means "ask the LLM."
export function ruleClassify(code: string): RuleHit | null {
  const c = code.toUpperCase();
  if (c.startsWith("UNSUP-")) {
    return {
      category: "Unsupported Deduction",
      status: "INVALID",
      reasoning: "Code prefix UNSUP- indicates no supporting agreement on file.",
    };
  }
  if (c.startsWith("PRICE-")) {
    return {
      category: "Price Discrepancy",
      status: "INVALID",
      reasoning: "Code prefix PRICE- indicates a unit-cost or invoice variance to dispute.",
    };
  }
  if (c.startsWith("PROMO-")) {
    return {
      category: "Promotional Allowance",
      status: "VALID",
      reasoning: "Code prefix PROMO- matches an approved promotional allowance.",
    };
  }
  if (c.startsWith("EPD-")) {
    return {
      category: "Early Payment Discount",
      status: "VALID",
      reasoning: "Code prefix EPD- matches contractual early-payment terms.",
    };
  }
  if (c.startsWith("DMG-")) {
    return {
      category: "Damaged Goods",
      status: "VALID",
      reasoning: "Code prefix DMG- matches a documented damages claim.",
    };
  }
  if (c.startsWith("COMP-")) {
    return {
      category: "Compliance Fee",
      status: "VALID",
      reasoning: "Code prefix COMP- matches the retailer's compliance fee schedule.",
    };
  }
  return null;
}

// Apply the rule to a row, returning a fully-typed classified row or null.
export function preClassifyRow(row: RawDeductionRow): ClassifiedDeductionRow | null {
  const hit = ruleClassify(row.code);
  if (!hit) return null;
  return { ...row, ...hit };
}
