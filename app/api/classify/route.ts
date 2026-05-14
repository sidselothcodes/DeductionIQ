/**
 * app/api/classify/route.ts
 * POST endpoint that takes the full set of parsed deduction rows and
 * returns each row enriched with category, status, and reasoning.
 *
 * Strategy:
 *   1) Run the deterministic rule-based classifier on every row.
 *   2) For rows the rules can't classify, call gpt-4o-mini in parallel.
 *   3) Merge results back in original order and return.
 *
 * OPENAI_API_KEY is read from process.env only — never exposed to clients.
 */

import { NextResponse } from "next/server";
import OpenAI from "openai";
import { preClassifyRow } from "@/lib/classifier";
import { CLASSIFY_SYSTEM_PROMPT, classifyRowPrompt } from "@/lib/prompts";
import type {
  ApiErrorBody,
  ClassifiedDeductionRow,
  ClassifyRequestBody,
  ClassifyResponseBody,
  DeductionCategory,
  DeductionStatus,
  RawDeductionRow,
} from "@/lib/types";

export const runtime = "nodejs";

// Lazily instantiate the OpenAI client so missing keys fail per-request.
function getClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("Missing OPENAI_API_KEY in environment");
  return new OpenAI({ apiKey });
}

// Call the LLM for a single row and return a fully-typed classified row.
async function llmClassify(
  client: OpenAI,
  row: RawDeductionRow,
): Promise<ClassifiedDeductionRow> {
  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: CLASSIFY_SYSTEM_PROMPT },
      { role: "user", content: classifyRowPrompt(row) },
    ],
  });
  const raw = completion.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(raw) as {
    category?: string;
    status?: string;
    reasoning?: string;
  };
  return {
    ...row,
    category: (parsed.category as DeductionCategory) ?? "Unknown",
    status: (parsed.status as DeductionStatus) ?? "VALID",
    reasoning: parsed.reasoning ?? "No reasoning returned by the model.",
  };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ClassifyRequestBody;
    if (!body?.rows || !Array.isArray(body.rows)) {
      const err: ApiErrorBody = { error: "Request body must include rows[]" };
      return NextResponse.json(err, { status: 400 });
    }

    // Run the rule-based pre-pass, recording which rows still need the LLM.
    const ruled: (ClassifiedDeductionRow | null)[] = body.rows.map(preClassifyRow);
    const llmTargets: { idx: number; row: RawDeductionRow }[] = [];
    ruled.forEach((r, i) => {
      if (!r) llmTargets.push({ idx: i, row: body.rows[i] });
    });

    // Fan out LLM calls in parallel — only for rows the rules couldn't handle.
    const client = llmTargets.length ? getClient() : null;
    const llmResults = client
      ? await Promise.all(llmTargets.map((t) => llmClassify(client, t.row)))
      : [];

    // Merge LLM results back into the original order.
    const final: ClassifiedDeductionRow[] = ruled.map((r, i) => {
      if (r) return r;
      const idxInLlm = llmTargets.findIndex((t) => t.idx === i);
      return llmResults[idxInLlm];
    });

    const res: ClassifyResponseBody = { rows: final };
    return NextResponse.json(res);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown classify error";
    const err: ApiErrorBody = { error: msg };
    return NextResponse.json(err, { status: 500 });
  }
}
