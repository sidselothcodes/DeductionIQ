/**
 * types.ts
 * Single source of truth for all shared TypeScript interfaces used across
 * the app: parsed CSV rows, classified deduction rows, API payloads,
 * and dispute letter shapes. Keeps the codebase free of `any` and lets
 * components, hooks, and API routes share contracts without drift.
 */

// The seven categories the classifier (rule-based + LLM) can return.
export type DeductionCategory =
  | "Promotional Allowance"
  | "Early Payment Discount"
  | "Compliance Fee"
  | "Damaged Goods"
  | "Price Discrepancy"
  | "Unsupported Deduction"
  | "Unknown";

// VALID = supported by an agreement, INVALID = should be disputed.
export type DeductionStatus = "VALID" | "INVALID";

// Raw row shape — what the CSV parser produces, before classification.
export interface RawDeductionRow {
  id: string;
  date: string;
  code: string;
  description: string;
  amount: number;
}

// Enriched row shape — what classify route returns and the UI consumes.
export interface ClassifiedDeductionRow extends RawDeductionRow {
  category: DeductionCategory;
  status: DeductionStatus;
  reasoning: string;
}

// Request/response envelopes for /api/classify.
export interface ClassifyRequestBody {
  rows: RawDeductionRow[];
}
export interface ClassifyResponseBody {
  rows: ClassifiedDeductionRow[];
}

// Request/response envelopes for /api/dispute.
export interface DisputeRequestBody {
  row: ClassifiedDeductionRow;
}
export interface DisputeResponseBody {
  letter: string;
}

// Generic API error response.
export interface ApiErrorBody {
  error: string;
}
