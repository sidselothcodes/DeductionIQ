/**
 * hooks/useDisputeLetter.ts
 * Owns the dispute drawer state: which row is active, the generated letter
 * text, loading + error flags, and a generateFor(row) that calls /api/dispute.
 * Generating for a different row replaces the current letter in place — the
 * panel does not need to be closed first.
 */

"use client";

import { useCallback, useState } from "react";
import type {
  ClassifiedDeductionRow,
  DisputeResponseBody,
} from "@/lib/types";

export function useDisputeLetter() {
  const [activeRow, setActiveRow] = useState<ClassifiedDeductionRow | null>(null);
  const [letter, setLetter] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Call the dispute endpoint for a single row and update panel state.
  const generateFor = useCallback(async (row: ClassifiedDeductionRow) => {
    setActiveRow(row);
    setLetter("");
    setError(null);
    setIsGenerating(true);
    try {
      const res = await fetch("/api/dispute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ row }),
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || `Dispute generation failed: ${res.status}`);
      }
      const data = (await res.json()) as DisputeResponseBody;
      setLetter(data.letter);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate letter");
    } finally {
      setIsGenerating(false);
    }
  }, []);

  // Close the drawer and clear the current letter.
  const close = useCallback(() => {
    setActiveRow(null);
    setLetter("");
    setError(null);
  }, []);

  return { activeRow, letter, isGenerating, error, generateFor, close };
}
