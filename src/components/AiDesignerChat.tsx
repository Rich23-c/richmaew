"use client";

import { Bot, KeyRound, MessageCircle, Send, Sparkles, Trash2, Wand2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  buildGeminiSystemInstruction,
  parseAIResponse,
  sanitizePlainText,
} from "@/lib/aiEngine";
import { BEAD_COLOR_MAP } from "@/lib/perlerData";
import type { AiChatMessage, BeadPattern } from "@/lib/types";

interface AiDesignerChatProps {
  currentPattern: BeadPattern;
  onApplyPatternToBoard: (pattern: BeadPattern) => void;
}

const CHAT_STORAGE_KEY = "perler3d_ai_chat_v1";

const QUICK_PROMPTS = [
  "ออกแบบลายหัวใจพาสเทล 15x15",
  "ลายแมวส้มน่ารักๆ 20x20",
  "เพิ่มโบว์สีชมพู",
  "เติมขอบสีดำ",
  "ลดขนาดเหลือ 12x12",
  "สรุปจำนวนเม็ดบีดที่ต้องซื้อ",
];

function MiniGridThumb({ pattern }: { pattern: BeadPattern }) {
  return (
    <div
      className="mt-2 inline-grid gap-[1.5px] rounded-xl border border-slate-200 bg-white p-2 shadow-2xs"
      style={{ gridTemplateColumns: `repeat(${pattern.width}, minmax(0, 1fr))` }}
    >
      {pattern.grid.flatMap((row, r) =>
        row.map((cell, c) => {
          const hex = cell ? BEAD_COLOR_MAP.get(cell)?.hex : "";
          return (
            <span
              key={`${r}-${c}`}
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: hex || "#F1F5F9",
                border: hex === "#FFFFFF" ? "0.5px solid #CBD5E1" : "none",
              }}
            />
          );
        })
      )}
    </div>
  );
}

export default function AiDesignerChat({
  currentPattern,
  onApplyPatternToBoard,
}: AiDesignerChatProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showKeyInput, setShowKeyInput] = useState(false);
  // Session-only volatile state: never persisted to localStorage or sent to our backend server
  const [clientGeminiKey, setClientGeminiKey] = useState("");
  const [messages, setMessages] = useState<AiChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      mode: "demo",
      createdAt: new Date().toISOString(),
      text: "สวัสดีครับ! ผมคือ AI ช่วยออกแบบลายเม็ดบีด 3D ลองกด Quick Prompt ด้านล่าง หรือพิมพ์สั่งแก้ไขลายปัจจุบันได้เลย เช่น \"เพิ่มโบว์สีชมพู\" หรือ \"เติมขอบสีดำ\"",
    },
  ]);

  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const savedMsgs = localStorage.getItem(CHAT_STORAGE_KEY);
      if (savedMsgs) {
        const parsed = JSON.parse(savedMsgs) as AiChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-20)));
    } catch {}
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const sendPrompt = async (promptText: string) => {
    const clean = sanitizePlainText(promptText, 500);
    if (!clean || loading) return;

    const userMsg: AiChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: clean,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const trimmedKey = clientGeminiKey.trim();
      if (trimmedKey) {
        // Call Gemini API directly from browser using temporary key (never sent to backend server)
        const contents = [
          ...messages.slice(-6).map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: sanitizePlainText(m.text, 600) }],
          })),
          { role: "user", parts: [{ text: clean }] },
        ];
        const directRes = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": trimmedKey,
            },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: buildGeminiSystemInstruction(currentPattern) }],
              },
              contents,
              generationConfig: { temperature: 0.65, maxOutputTokens: 2048 },
            }),
          }
        );

        if (directRes.ok) {
          const data = await directRes.json();
          const rawText =
            data?.candidates?.[0]?.content?.parts
              ?.map((p: { text?: string }) => p.text || "")
              .join("\n") || "";
          if (rawText.trim()) {
            const parsed = parseAIResponse(rawText);
            setMessages((prev) => [
              ...prev,
              {
                id: `a-${Date.now()}`,
                role: "assistant",
                mode: "gemini",
                text: parsed.replyText,
                pattern: parsed.pattern || undefined,
                createdAt: new Date().toISOString(),
              },
            ]);
            return;
          }
        }
      }

      // Serverless Backend Function (/api/ai-design uses server .env GEMINI_API_KEY or built-in Demo AI)
      const res = await fetch("/api/ai-design", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: clean,
          currentPattern,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const json = await res.json();
      const assistantMsg: AiChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        mode: json.mode === "gemini" ? "gemini" : "demo",
        text: sanitizePlainText(String(json.replyText || json.error || "ไม่สามารถสร้างลายได้"), 2000),
        pattern: json.pattern || undefined,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          mode: "demo",
          text: "เกิดข้อผิดพลาดในการเชื่อมต่อ API กรุณาลองอีกครั้งครับ",
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Chat Button (Bottom-Right) */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="เปิด AI แชทบอทออกแบบลายเม็ดบีด"
        className="fixed right-5 bottom-5 z-40 flex cursor-pointer items-center gap-2.5 rounded-full bg-gradient-to-r from-pink-600 via-orange-500 to-amber-500 px-5 py-3.5 text-sm font-bold text-white shadow-xl transition hover:scale-105"
      >
        <MessageCircle className="h-5 w-5" />
        <span>AI ออกแบบลาย 3D</span>
      </button>

      {/* Responsive Drawer (Desktop Side Drawer / Mobile Bottom Sheet) */}
      {open && (
        <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="AI แชทบอทออกแบบลายเม็ดบีด 3D"
            className="fixed inset-x-0 bottom-0 flex h-[84vh] flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl md:inset-x-auto md:top-4 md:right-4 md:bottom-4 md:h-auto md:w-[430px] md:rounded-3xl"
          >
            {/* Mobile drag handle */}
            <div className="mx-auto mt-2.5 h-1.5 w-12 rounded-full bg-slate-300 md:hidden" />

            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-cyan-500 text-white">
                  <Bot className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-heading text-sm font-bold text-slate-950">
                    Perler AI Designer
                  </h3>
                  <p className="text-[11px] font-medium text-slate-600">
                    {clientGeminiKey.trim()
                      ? "โหมด: Gemini API (ชั่วคราวฝั่งเบราว์เซอร์)"
                      : "โหมด: Demo / Mock AI (หรือ Server .env)"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowKeyInput((v) => !v)}
                  title="กรอก Gemini API Key ชั่วคราวฝั่ง Client"
                  aria-label="กรอก Gemini API Key ชั่วคราว"
                  className="cursor-pointer rounded-xl p-2 text-slate-700 hover:bg-slate-100"
                >
                  <KeyRound className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const resetMsg: AiChatMessage[] = [
                      {
                        id: "welcome-reset",
                        role: "assistant",
                        mode: "demo",
                        createdAt: new Date().toISOString(),
                        text: "ล้างประวัติแชทเรียบร้อยแล้วครับ สั่งออกแบบหรือปรับแก้ลายบนกระดาน 3D ได้เลย!",
                      },
                    ];
                    setMessages(resetMsg);
                    localStorage.removeItem(CHAT_STORAGE_KEY);
                  }}
                  title="ล้างประวัติแชท"
                  aria-label="ล้างประวัติแชท"
                  className="cursor-pointer rounded-xl p-2 text-slate-700 hover:bg-slate-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="ปิดหน้าต่างแชท AI"
                  className="cursor-pointer rounded-xl p-2 text-slate-900 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Session-only Temporary Client Gemini API Key Bar */}
            {showKeyInput && (
              <div className="border-b border-slate-200 bg-amber-50 px-4 py-3 text-xs">
                <label className="block font-bold text-slate-900">
                  Gemini API Key ชั่วคราว (อยู่ในหน่วยความจำเบราว์เซอร์เท่านั้น ไม่ส่งเก็บที่เซิร์ฟเวอร์):
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="password"
                    autoComplete="off"
                    value={clientGeminiKey}
                    onChange={(e) => setClientGeminiKey(e.target.value)}
                    placeholder="เว้นว่างไว้เพื่อใช้ Demo AI / Server .env"
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKeyInput(false)}
                    className="cursor-pointer rounded-xl bg-slate-900 px-3 py-1.5 font-semibold text-white"
                  >
                    ตกลง
                  </button>
                </div>
              </div>
            )}

            {/* Chat Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-2xs ${
                      msg.role === "user"
                        ? "bg-slate-900 text-white"
                        : "border border-slate-200 bg-white text-slate-900"
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>

                    {msg.pattern && (
                      <div className="mt-2.5 border-t border-slate-200 pt-2.5">
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-800">
                          <span>{msg.pattern.name}</span>
                          <span className="font-mono-code tabular-nums">
                            {msg.pattern.width}×{msg.pattern.height}
                          </span>
                        </div>
                        <MiniGridThumb pattern={msg.pattern} />
                        <button
                          type="button"
                          onClick={() => onApplyPatternToBoard(msg.pattern!)}
                          className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-pink-600 to-orange-500 px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:opacity-95"
                        >
                          <Wand2 className="h-3.5 w-3.5" />
                          นำไปวางบนกระดาน 3D
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700">
                  <Sparkles className="h-3.5 w-3.5 animate-spin text-pink-600" />
                  กำลังออกแบบลายเม็ดบีด...
                </div>
              )}
              <div ref={listEndRef} />
            </div>

            {/* Quick Prompt Chips */}
            <div className="border-t border-slate-200 bg-white px-3.5 pt-2.5 pb-1">
              <div className="flex gap-1.5 overflow-x-auto pb-1.5">
                {QUICK_PROMPTS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => sendPrompt(chip)}
                    disabled={loading}
                    className="shrink-0 cursor-pointer rounded-full border border-pink-200 bg-pink-50/90 px-3 py-1 text-[11px] font-semibold text-pink-950 transition hover:bg-pink-100 disabled:opacity-50"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendPrompt(input);
              }}
              className="flex items-center gap-2 border-t border-slate-200 bg-white p-3.5"
            >
              <input
                type="text"
                maxLength={500}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="พิมพ์สั่ง AI เช่น เพิ่มโบว์สีชมพู, เติมขอบดำ..."
                className="flex-1 rounded-2xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-950 placeholder:text-slate-500 focus:border-slate-900 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="ส่งข้อความถึง AI"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-2xl bg-slate-900 text-white transition hover:bg-slate-800 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
