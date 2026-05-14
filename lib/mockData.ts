/**
 * mockData.ts
 * Hardcoded "Metro Foods Wholesale" remittance for Sunrise Snacks Co.
 * Used two ways:
 *   1) As the source for the "Download sample CSV" link on the upload screen.
 *   2) As a fixture so the table can render even without a real file.
 * 25 rows, original invoice total $284,500, March 2025 dates.
 */

import type { RawDeductionRow } from "./types";

// Each row's id is just `row-N` so React keys are stable across re-renders.
export const MOCK_DEDUCTIONS: RawDeductionRow[] = [
  { id: "row-1",  date: "2025-03-03", code: "PROMO-2241", amount: 4200, description: "Q1 end-cap display allowance" },
  { id: "row-2",  date: "2025-03-04", code: "PROMO-2242", amount: 3800, description: "February feature ad co-op" },
  { id: "row-3",  date: "2025-03-05", code: "UNSUP-001",  amount: 2100, description: "Unspecified markdown support" },
  { id: "row-4",  date: "2025-03-06", code: "COMP-112",   amount: 890,  description: "Late shipment compliance fee" },
  { id: "row-5",  date: "2025-03-07", code: "UNSUP-002",  amount: 5500, description: "Shopper marketing contribution" },
  { id: "row-6",  date: "2025-03-08", code: "EPD-003",    amount: 1420, description: "2% early payment discount" },
  { id: "row-7",  date: "2025-03-10", code: "UNSUP-003",  amount: 3200, description: "Category management fee" },
  { id: "row-8",  date: "2025-03-11", code: "DMG-044",    amount: 640,  description: "Damaged units - PO #88421" },
  { id: "row-9",  date: "2025-03-12", code: "PROMO-2243", amount: 2900, description: "Spring reset slotting fee" },
  { id: "row-10", date: "2025-03-13", code: "UNSUP-004",  amount: 7800, description: "New item setup fee - no agreement on file" },
  { id: "row-11", date: "2025-03-14", code: "COMP-113",   amount: 450,  description: "Mislabeled pallet compliance deduction" },
  { id: "row-12", date: "2025-03-15", code: "UNSUP-005",  amount: 1950, description: "Digital shelf optimization fee" },
  { id: "row-13", date: "2025-03-17", code: "PRICE-021",  amount: 3100, description: "Price discrepancy - invoice vs PO" },
  { id: "row-14", date: "2025-03-18", code: "EPD-004",    amount: 980,  description: "Early payment 1.5% net 10" },
  { id: "row-15", date: "2025-03-19", code: "UNSUP-006",  amount: 2750, description: "Warehouse handling surcharge" },
  { id: "row-16", date: "2025-03-20", code: "PROMO-2244", amount: 5100, description: "March TPR scan allowance" },
  { id: "row-17", date: "2025-03-21", code: "DMG-045",    amount: 390,  description: "Short-dated product return" },
  { id: "row-18", date: "2025-03-22", code: "UNSUP-007",  amount: 4400, description: "In-store execution support fee" },
  { id: "row-19", date: "2025-03-24", code: "COMP-114",   amount: 720,  description: "ASN non-compliance - order #77201" },
  { id: "row-20", date: "2025-03-25", code: "UNSUP-008",  amount: 1100, description: "Sustainability packaging surcharge" },
  { id: "row-21", date: "2025-03-26", code: "PRICE-022",  amount: 2300, description: "Unit cost variance - product SKU 4421" },
  { id: "row-22", date: "2025-03-27", code: "PROMO-2245", amount: 3300, description: "April in-ad feature allowance" },
  { id: "row-23", date: "2025-03-28", code: "UNSUP-009",  amount: 6200, description: "Demand planning support contribution" },
  { id: "row-24", date: "2025-03-29", code: "EPD-005",    amount: 760,  description: "Early payment discount - net 7" },
  { id: "row-25", date: "2025-03-31", code: "COMP-115",   amount: 510,  description: "Routing guide violation - shipment #3341" },
];

// Convert the mock array to a real CSV string for the "Download sample" link.
export function mockDeductionsToCsv(): string {
  const header = "date,code,description,amount";
  const lines = MOCK_DEDUCTIONS.map((r) => {
    // Escape any commas in description by wrapping in quotes.
    const safeDesc = r.description.includes(",") ? `"${r.description}"` : r.description;
    return `${r.date},${r.code},${safeDesc},${r.amount}`;
  });
  return [header, ...lines].join("\n");
}
