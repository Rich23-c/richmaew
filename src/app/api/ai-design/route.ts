import { NextRequest, NextResponse } from "next/server";
import { parseAIResponse, runMockPerlerAI } from "@/lib/aiEngine";
import { BEAD_COLORS } from "@/lib/perlerData";
import type { BeadPattern } from "@/lib/types";

interface ChatTurn {
  role: "user" | "assistant";
  text: string;
}

function buildSystemInstruction(currentPattern: BeadPattern): string {
  const paletteDesc = BEAD_COLORS.map((c) => `${c.id}(${c.nameEn}/${c.nameTh})`).join(", ");
  return [
    "You are Perler AI Studio 3D Assistant, an expert pixel-art Perler/Hama beads pattern designer speaking friendly natural Thai.",
    `Available Bead Color IDs: ${paletteDesc}. Use "" (empty string) for empty pegs.`,
    `Current 3D Board Pattern: "${currentPattern.name}" (${currentPattern.width}x${currentPattern.height}).`,
    `Current Grid JSON: ${JSON.stringify(currentPattern)}`,
    "When creating or modifying a bead pattern, reply with a concise Thai explanation AND include a single ```json ... ``` code block matching:",
    '{"name":"Pattern Name","width":15,"height":15,"grid":[["","P79",...],...]}',
    "Ensure grid has exact `height` rows and `width` columns (width/height between 6 and 25). When asked only for bead counts or tips, reply clearly in Thai without altering the grid.",
  ].join("\n");
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = String(body?.prompt || "").trim().slice(0, 600);
    const history = Array.isArray(body?.history) ? (body.history as ChatTurn[]).slice(-6) : [];
    const currentPattern = body?.currentPattern as BeadPattern;
    const customApiKey = String(body?.apiKey || "").trim();

    if (!prompt) {
      return NextResponse.json({ success: false, error: "กรุณาพิมพ์คำสั่งถึง AI" }, { status: 400 });
    }

    const geminiKey = customApiKey || process.env.GEMINI_API_KEY?.trim() || "";
    if (geminiKey) {
      try {
        const contents = [
          ...history.map((turn) => ({
            role: turn.role === "assistant" ? "model" : "user",
            parts: [{ text: turn.text.slice(0, 800) }],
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
              systemInstruction: { parts: [{ text: buildSystemInstruction(currentPattern) }] },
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
