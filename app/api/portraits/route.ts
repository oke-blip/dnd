import { NextResponse } from "next/server";
import {
  getImageProvider,
  withStyleLock,
  type PortraitResult,
} from "@/lib/providers/images";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: { prompt?: string; seed?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const prompt = (body.prompt ?? "").toString().trim();
  if (!prompt) {
    return NextResponse.json(
      { error: "Prompt is required." },
      { status: 400 },
    );
  }
  if (prompt.length > 600) {
    return NextResponse.json(
      { error: "Prompt is too long (max 600 chars)." },
      { status: 400 },
    );
  }

  const provider = getImageProvider();
  const lockedPrompt = withStyleLock(prompt);

  try {
    const results: PortraitResult[] = await provider.generatePortraits({
      prompt: lockedPrompt,
      seed: body.seed,
      count: 4,
    });
    return NextResponse.json({
      provider: provider.name,
      prompt: lockedPrompt,
      results,
    });
  } catch (err) {
    console.error("[/api/portraits] generation failed:", err);
    return NextResponse.json(
      { error: "Portrait generation failed." },
      { status: 500 },
    );
  }
}
