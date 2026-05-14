/**
 * csvParser.ts
 * Wraps papaparse to convert an uploaded remittance CSV into a typed
 * array of RawDeductionRow. Tolerant of column-name casing and a couple
 * of common aliases (e.g. "deduction_code" vs "code"). Throws a clear
 * error if required columns are missing.
 */

import Papa from "papaparse";
import type { RawDeductionRow } from "./types";

// Normalize a header for matching: lowercase + trim whitespace at both ends.
function norm(s: string): string {
  return s.toLowerCase().trim();
}

// Lookup a value in a parsed row by any of several candidate header names.
// Match is case-insensitive and whitespace-trimmed on BOTH sides so column
// names like " Date ", "Deduction Code", and "deductionCode" all resolve.
function pick(row: Record<string, unknown>, keys: string[]): string {
  const normalized = keys.map(norm);
  for (const rk of Object.keys(row)) {
    if (normalized.includes(norm(rk))) {
      const v = row[rk];
      if (v !== undefined && v !== null) return String(v).trim();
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

// Convert one parsed CSV row object into our typed shape. The candidate
// arrays list every header variant we accept per field. `pick` matches
// them case-insensitively with whitespace trimmed on both sides.
function toRow(raw: Record<string, unknown>, idx: number): RawDeductionRow {
  const date = pick(raw, ["Date", "date"]);
  const code = pick(raw, ["Deduction Code", "deductionCode", "Code", "code"]);
  const description = pick(raw, ["Description", "description", "desc"]);
  const amountStr = pick(raw, ["Amount", "amount"]);
  const amount = Number(amountStr.replace(/[$,]/g, ""));
  if (!code) throw new Error(`Row ${idx + 1}: missing deduction code`);
  if (!Number.isFinite(amount)) throw new Error(`Row ${idx + 1}: invalid amount`);
  return { id: `row-${idx + 1}`, date, code, description, amount };
}
