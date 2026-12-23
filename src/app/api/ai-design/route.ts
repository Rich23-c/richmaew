import { NextRequest, NextResponse } from "next/server";
import {
  buildGeminiSystemInstruction,
  normalizeGridPattern,
  parseAIResponse,
  runMockPerlerAI,
  sanitizePlainText,
} from "@/lib/aiEngine";
import { DEFAULT_PATTERN } from "@/lib/perlerData";

interface ChatTurn {
  role: "user" | "assistant";
  text: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = sanitizePlainText(String(body?.prompt ?? ""), 500);
    const rawHistory = Array.isArray(body?.history) ? (body.history as ChatTurn[]).slice(-6) : [];
    const currentPattern = normalizeGridPattern(body?.currentPattern) ?? DEFAULT_PATTERN;

    if (!prompt) {
      return NextResponse.json({ success: false, error: "กรุณาพิมพ์คำสั่งถึง AI" }, { status: 400 });
    }

    const geminiKey = process.env.GEMINI_API_KEY?.trim() || "";
    if (geminiKey) {
      try {
        const contents = [
          ...rawHistory.map((turn) => ({
            role: turn.role === "assistant" ? "model" : "user",
            parts: [{ text: sanitizePlainText(String(turn?.text ?? ""), 600) }],
          })),
          { role: "user", parts: [{ text: prompt }] },
        ];

        const upstream = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": geminiKey,
            },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: buildGeminiSystemInstruction(currentPattern) }],
              },
              contents,
              generationConfig: {
                temperature: 0.65,
                maxOutputTokens: 2048,
              },
            }),
          }
        );

        if (upstream.ok) {
          const data = await upstream.json();
          const rawText =
            data?.candidates?.[0]?.content?.parts
              ?.map((p: { text?: string }) => p.text || "")
              .join("\n") || "";
          if (rawText.trim()) {
            const parsed = parseAIResponse(rawText);
            return NextResponse.json({
              success: true,
              mode: "gemini",
              replyText: parsed.replyText,
              pattern: parsed.pattern,
            });
          }
        }
      } catch (err) {
        console.warn("[AI Design] Gemini fallback to demo mode:", err);
      }
    }

    const demoResult = runMockPerlerAI(prompt, currentPattern);
    return NextResponse.json({
      success: true,
      mode: "demo",
      replyText: demoResult.replyText,
      pattern: demoResult.pattern,
    });
  } catch (err) {
    console.error("[AI Design Error]", err);
    return NextResponse.json(
      { success: false, error: "ไม่สามารถประมวลผลคำสั่ง AI ได้ในขณะนี้" },
      { status: 500 }
    );
  }
}
