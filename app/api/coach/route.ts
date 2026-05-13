import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";

import type { HybridCoachContext } from "@/lib/ai/coachContext";

export const runtime = "nodejs";

const maxResponseCharacters = 900;
const claudeSonnetModels = [
  "claude-sonnet-4-6",
  "claude-sonnet-4-5-20250929",
  "claude-sonnet-4-20250514",
  "claude-3-5-sonnet-latest",
] as const;

export async function POST(request: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return NextResponse.json({
      ok: false,
      error: "AI Coach is resting until ANTHROPIC_API_KEY is configured.",
    });
  }

  let body: { context?: HybridCoachContext };

  try {
    body = (await request.json()) as { context?: HybridCoachContext };
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "AI Coach needs a valid coaching context.",
      },
      { status: 400 },
    );
  }

  if (!isValidCoachContext(body.context)) {
    return NextResponse.json(
      {
        ok: false,
        error: "AI Coach needs a selected cell or mistake context.",
      },
      { status: 400 },
    );
  }

  try {
    const anthropic = new Anthropic({
      apiKey,
    });
    const prompt = buildCoachPrompt(body.context);
    const message = await generateCoachMessage({
      anthropic,
      prompt,
    });

    if (!message) {
      return NextResponse.json({
        ok: false,
        error: "AI Coach did not return a coaching note.",
      });
    }

    return NextResponse.json({
      ok: true,
      message: sanitizeCoachMessage(message),
    });
  } catch (error) {
    console.warn("Claude AI Coach request failed", error);

    return NextResponse.json({
      ok: false,
      error: "AI Coach could not connect. Showing the deterministic coach view.",
    });
  }
}

async function generateCoachMessage({
  anthropic,
  prompt,
}: {
  anthropic: Anthropic;
  prompt: string;
}) {
  let lastError: unknown;

  for (const modelName of claudeSonnetModels) {
    try {
      const result = await anthropic.messages.create({
        max_tokens: 180,
        model: modelName,
        temperature: 0.35,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      });
      const message = result.content
        .filter((block) => block.type === "text")
        .map((block) => block.text)
        .join(" ")
        .trim();

      if (message) {
        return message;
      }
    } catch (error) {
      lastError = error;
      console.warn(`Claude AI Coach model ${modelName} failed`, error);
    }
  }

  throw lastError ?? new Error("No Claude Sonnet model returned a coaching note.");
}

function buildCoachPrompt(context: HybridCoachContext) {
  return [
    "You are Mindoku's AI Coach, a calm premium Sudoku and focus-training assistant.",
    "You must use only the factual JSON context below. Do not solve Sudoku from scratch.",
    "Do not invent candidates, values, conflicts, or strategies.",
    "Do not say a value is correct unless deterministic.determinedValue or mistake.correctValue provides it.",
    "Teach what to scan next. Keep the tone calm, intelligent, encouraging, and concise.",
    "Do not mention Claude, Anthropic, APIs, prompts, JSON, medical claims, or cognitive science claims.",
    "Write 2-4 short sentences, under 90 words.",
    context.requestType === "mistake"
      ? "For mistake review, explain why the attempted value was risky and what scan should happen next."
      : "For a selected cell, explain the deterministic strategy and one useful next scan.",
    "",
    "Factual coaching context:",
    JSON.stringify(context, null, 2),
  ].join("\n");
}

function isValidCoachContext(context: HybridCoachContext | undefined): context is HybridCoachContext {
  if (!context || (context.requestType !== "cell" && context.requestType !== "mistake")) {
    return false;
  }

  return Boolean(context.deterministic?.strategy && context.selectedCell);
}

function sanitizeCoachMessage(message: string) {
  return message.replace(/\s+/g, " ").slice(0, maxResponseCharacters);
}
