/**
 * hooks/useDeductions.ts
 * Owns all deduction-row state and the classification lifecycle.
 *   - loadFromFile(file): parse CSV, render rows immediately, kick off
 *     classification, then patch rows in place.
 *   - loadMock(): same flow but seeded from MOCK_DEDUCTIONS.
 * page.tsx is composition only; this hook is the brain.
 */

"use client";

import { useCallback, useState } from "react";
import { parseCsvFile } from "@/lib/csvParser";
import { MOCK_DEDUCTIONS } from "@/lib/mockData";
import type {
  ClassifiedDeductionRow,
  ClassifyResponseBody,
  RawDeductionRow,
} from "@/lib/types";

// Convert a raw row to a placeholder classified row while we wait for AI.
function placeholder(r: RawDeductionRow): ClassifiedDeductionRow {
  return { ...r, category: "Unknown", status: "VALID", reasoning: "" };
}

export function useDeductions() {
  const [rows, setRows] = useState<ClassifiedDeductionRow[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isClassifying, setIsClassifying] = useState(false);

  // Send the raw rows to /api/classify and replace state with the result.
  const classify = useCallback(async (raw: RawDeductionRow[]) => {
    setIsClassifying(true);
    try {
      const res = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows: raw }),
      });
      if (!res.ok) throw new Error(`Classify failed: ${res.status}`);
      const data = (await res.json()) as ClassifyResponseBody;
      setRows(data.rows);
    } catch (e) {
      // Leave placeholders in place so the table stays visible on failure.
      console.error(e);
    } finally {
      setIsClassifying(false);
    }
  }, []);

  // Parse an uploaded file, render placeholders, then start classification.
  const loadFromFile = useCallback(
    async (file: File) => {
      try {
        const parsed = await parseCsvFile(file);
        setRows(parsed.map(placeholder));
        setIsLoaded(true);
        await classify(parsed);
      } catch (e) {
        console.error(e);
        alert(e instanceof Error ? e.message : "Failed to parse CSV");
      }
    },
    [classify],
  );

  // Same flow as loadFromFile but uses the bundled mock dataset.
  const loadMock = useCallback(async () => {
    setRows(MOCK_DEDUCTIONS.map(placeholder));
    setIsLoaded(true);
    await classify(MOCK_DEDUCTIONS);
  }, [classify]);

  return { rows, isLoaded, isClassifying, loadFromFile, loadMock };
}
