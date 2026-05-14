/**
 * app/api/dispute/route.ts
 * POST endpoint that accepts one classified (typically invalid) deduction
 * row and returns a formal, ready-to-send dispute letter as plain text.
 * Uses gpt-4o-mini with the dispute prompt from /lib/prompts.ts.
 */

import { NextResponse } from "next/server";
import OpenAI from "openai";
import {
  DISPUTE_SYSTEM_PROMPT,
  generateDisputeLetterPrompt,
} from "@/lib/prompts";
import type {
  ApiErrorBody,
  DisputeRequestBody,
  DisputeResponseBody,
} from "@/lib/types";

export const runtime = "nodejs";

// Lazy client init — surfaces missing key as a clean 500 to the caller.
function getClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("Missing OPENAI_API_KEY in environment");
  return new OpenAI({ apiKey });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as DisputeRequestBody;
    if (!body?.row?.code) {
      const err: ApiErrorBody = { error: "Request body must include row" };
      return NextResponse.json(err, { status: 400 });
    }

    const client = getClient();
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.4,
      messages: [
        { role: "system", content: DISPUTE_SYSTEM_PROMPT },
        { role: "user", content: generateDisputeLetterPrompt(body.row) },
      ],
    });

    const letter = (completion.choices[0]?.message?.content ?? "").trim();
    if (!letter) {
      const err: ApiErrorBody = { error: "Model returned an empty letter" };
      return NextResponse.json(err, { status: 500 });
    }

    const res: DisputeResponseBody = { letter };
    return NextResponse.json(res);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown dispute error";
    const err: ApiErrorBody = { error: msg };
    return NextResponse.json(err, { status: 500 });
  }
}
