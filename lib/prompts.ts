/**
 * prompts.ts
 * Centralized LLM prompt builders for classification and dispute-letter
 * generation. Kept in one file so prompt engineering changes never require
 * touching API route logic. All strings live here only.
 */

import type { ClassifiedDeductionRow, RawDeductionRow } from "./types";

// The full list of categories we support — shared with the system prompt.
export const CATEGORY_LIST = [
  "Promotional Allowance",
  "Early Payment Discount",
  "Compliance Fee",
  "Damaged Goods",
  "Price Discrepancy",
  "Unsupported Deduction",
  "Unknown",
] as const;

// System prompt for the per-row classifier call.
export const CLASSIFY_SYSTEM_PROMPT = `You are a CPG deduction analyst. Your job is to classify retailer deduction lines and determine if they are valid (supported by a known agreement) or invalid (unsupported, should be disputed).`;

// Build the per-row user prompt for the classify endpoint.
export function classifyRowPrompt(row: RawDeductionRow): string {
  return [
    `Given this deduction — code: ${row.code}, amount: $${row.amount}, description: "${row.description}" — classify it into one of these categories: [${CATEGORY_LIST.join(", ")}].`,
    `Then determine: is this deduction VALID or INVALID?`,
    `Return JSON only: { "category": string, "status": "VALID" | "INVALID", "reasoning": string }`,
    `reasoning should be one sentence explaining why.`,
  ].join("\n");
}

// System prompt for the dispute letter generator. Frames the model as a
// senior trade finance specialist whose letters must be specific to each
// deduction's reason — no generic boilerplate, no reusable opening line.
export const DISPUTE_SYSTEM_PROMPT = `You are a senior trade finance specialist at Sunrise Snacks Co. You write deduction dispute letters to retailer AP departments. Your letters are professional, specific, and tailored to the exact reason a deduction is being disputed. You never write generic boilerplate — every letter references the specific nature of the deduction and makes a targeted argument for why it should be reversed.`;

// Build the user prompt for the dispute letter endpoint. Injects the row's
// code, amount, description, category, and AI reasoning, then asks the
// model to make a targeted argument grounded in those specifics.
export function generateDisputeLetterPrompt(row: ClassifiedDeductionRow): string {
  const amount = row.amount.toLocaleString("en-US");
  return [
    `Write a dispute letter for the following deduction:`,
    ``,
    `  Retailer: Metro Foods Wholesale`,
    `  Deduction Code: ${row.code}`,
    `  Amount: $${amount}`,
    `  Description: ${row.description}`,
    `  Category: ${row.category}`,
    `  AI Reasoning: ${row.reasoning}`,
    ``,
    `Instructions:`,
    `- Open with "Dear Accounts Payable Team,"`,
    `- In the first paragraph, identify the specific deduction and what makes it invalid — use the category and reasoning to make a targeted argument, not a generic one. A "New item setup fee with no agreement on file" should read differently from a "Sustainability packaging surcharge" or a "Category management fee."`,
    `- In the second paragraph, state what Sunrise Snacks Co. is requesting and the timeline (30 days).`,
    `- Close with "Sunrise Snacks Co. — Trade Finance Team"`,
    `- 150-200 words. Direct and firm, not aggressive.`,
    `- Never use placeholder brackets. Never mention [Date] or [Address].`,
    `- Do not repeat the same opening sentence across letters.`,
  ].join("\n");
}
