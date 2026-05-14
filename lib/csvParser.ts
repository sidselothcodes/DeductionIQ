/**
 * csvParser.ts
 * Wraps papaparse to convert an uploaded remittance CSV into a typed
 * array of RawDeductionRow. Tolerant of column-name casing and a couple
 * of common aliases (e.g. "deduction_code" vs "code"). Throws a clear
 * error if required columns are missing.
 */

import Papa from "papaparse";
import type { RawDeductionRow } from "./types";

// Lookup a value in a parsed row by any of several candidate header names.
function pick(row: Record<string, unknown>, keys: string[]): string {
  for (const k of keys) {
    const lower = k.toLowerCase();
    for (const rk of Object.keys(row)) {
      if (rk.toLowerCase().trim() === lower) {
        const v = row[rk];
        if (v !== undefined && v !== null) return String(v).trim();
      }
    }
  }
  return "";
}

// Parse a CSV file (from a File input) into a RawDeductionRow[].
export function parseCsvFile(file: File): Promise<RawDeductionRow[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, unknown>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const rows = results.data.map((raw, idx) => toRow(raw, idx));
          resolve(rows);
        } catch (err) {
          reject(err);
        }
      },
      error: (err) => reject(err),
    });
  });
}

// Convert one parsed CSV row object into our typed shape.
function toRow(raw: Record<string, unknown>, idx: number): RawDeductionRow {
  const date = pick(raw, ["date", "invoice_date", "deduction_date"]) || "";
  const code = pick(raw, ["code", "deduction_code", "reason_code"]);
  const description = pick(raw, ["description", "memo", "reason"]);
  const amountStr = pick(raw, ["amount", "amt", "deduction_amount"]);
  const amount = Number(amountStr.replace(/[$,]/g, ""));
  if (!code) throw new Error(`Row ${idx + 1}: missing deduction code`);
  if (!Number.isFinite(amount)) throw new Error(`Row ${idx + 1}: invalid amount`);
  return { id: `row-${idx + 1}`, date, code, description, amount };
}
