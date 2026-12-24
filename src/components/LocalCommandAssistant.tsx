"use client";

import { Bot, MessageCircle, Send, Sparkles, Trash2, Wand2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { runLocalCommandAssistant, sanitizePlainText } from "@/lib/localStudioEngine";
import { BEAD_COLOR_MAP } from "@/lib/perlerData";
import type { AssistantChatMessage, BeadPattern } from "@/lib/types";

interface LocalCommandAssistantProps {
  currentPattern: BeadPattern;
  onApplyPatternToBoard: (pattern: BeadPattern) => void;
}

const CHAT_STORAGE_KEY = "perler3d_local_assistant_v1";

const QUICK_CHIPS = [
  "ลายหัวใจพาสเทล",
  "ลายแมวส้ม",
  "เติมขอบสีดำ",
  "ลดขนาด 12x12",
  "สลับเป็นโทนสีอบอุ่น",
  "สรุปจำนวนเม็ดบีด",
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

export default function LocalCommandAssistant({
  currentPattern,
  onApplyPatternToBoard,
}: LocalCommandAssistantProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<AssistantChatMessage[]>([
    {
      id: "welcome-local",
      role: "assistant",
      createdAt: new Date().toISOString(),
      text: "สวัสดีครับ! ผมคือผู้ช่วยคำสั่งในตัว (Offline 100% ไม่ต้องใช้ API Key) ลองกด Quick Chips ด้านล่าง หรือพิมพ์คำสั่ง เช่น \"ลายแมวส้ม\", \"เติมขอบสีดำ\", \"ลดขนาด 12x12\" หรือ \"สลับเป็นโทนสีอบอุ่น\" ได้ทันทีครับ",
    },
  ]);

  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const body = document.body;
    const savedY = window.scrollY;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${savedY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    return () => {
      body.style.position = "";
      body.style.top = "";
      body.style.left = "";
      body.style.right = "";
      body.style.width = "";
      html.style.overflow = prevHtml || "auto";
      body.style.overflow = prevBody || "auto";
      window.scrollTo({ top: savedY, behavior: "instant" });
    };
  }, [open]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CHAT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AssistantChatMessage[];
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

  const handleSendCommand = (rawText: string) => {
    const clean = sanitizePlainText(rawText, 300);
    if (!clean) return;

    const latestChatPattern = [...messages].reverse().find((m) => m.pattern)?.pattern;
    const basePattern = latestChatPattern || currentPattern;
    const result = runLocalCommandAssistant(clean, basePattern);
    const userMsg: AssistantChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: clean,
      createdAt: new Date().toISOString(),
    };
    const replyMsg: AssistantChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: "assistant",
      text: result.replyText,
      pattern: result.pattern || undefined,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setInput("");
  };

  return (
    <>
      {/* Floating Local Command Button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="เปิดผู้ช่วยคำสั่งออกแบบลายในตัว"
        className="fixed right-5 bottom-5 z-40 flex cursor-pointer items-center gap-2.5 rounded-full bg-gradient-to-r from-pink-600 via-orange-500 to-amber-500 px-5 py-3.5 text-sm font-bold text-white shadow-xl transition hover:scale-105"
      >
        <MessageCircle className="h-5 w-5" />
        <span>ผู้ช่วยคำสั่งลาย 3D</span>
      </button>

      {/* Responsive Side Drawer (Desktop) / Bottom Sheet (Mobile) — Portaled to body */}
      {mounted &&
        open &&
        createPortal(
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setOpen(false);
            }}
            className="fixed inset-0 z-[100] bg-slate-950/35 backdrop-blur-xs"
          >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="ผู้ช่วยคำสั่งออกแบบลายเม็ดบีดในตัว"
            className="fixed inset-x-0 bottom-0 flex h-[84vh] flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl md:inset-x-auto md:top-4 md:right-4 md:bottom-4 md:h-auto md:w-[430px] md:rounded-3xl"
          >
            <div className="mx-auto mt-2.5 h-1.5 w-12 rounded-full bg-slate-300 md:hidden" />

            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-cyan-500 text-white">
                  <Bot className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-heading text-sm font-bold text-slate-950">
                    Local Command Assistant
                  </h3>
                  <p className="text-[11px] font-medium text-emerald-700">
                    โหมดออฟไลน์ 100% • ประมวลผลทันทีในเครื่อง
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const reset: AssistantChatMessage[] = [
                      {
                        id: "welcome-reset",
                        role: "assistant",
                        createdAt: new Date().toISOString(),
                        text: "ล้างประวัติคำสั่งแล้วครับ กด Quick Chips หรือพิมพ์คำสั่งภาษาไทยได้เลย!",
                      },
                    ];
                    setMessages(reset);
                    localStorage.removeItem(CHAT_STORAGE_KEY);
                  }}
                  title="ล้างประวัติคำสั่ง"
                  aria-label="ล้างประวัติคำสั่ง"
                  className="cursor-pointer rounded-xl p-2 text-slate-700 hover:bg-slate-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="ปิดหน้าต่างผู้ช่วยคำสั่ง"
                  className="cursor-pointer rounded-xl p-2 text-slate-900 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Messages */}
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
              <div ref={listEndRef} />
            </div>

            {/* Quick Chips */}
            <div className="border-t border-slate-200 bg-white px-3.5 pt-2.5 pb-1">
              <div className="flex gap-1.5 overflow-x-auto pb-1.5">
                {QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleSendCommand(chip)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-pink-200 bg-pink-50/90 px-3 py-1 text-[11px] font-semibold text-pink-950 transition hover:bg-pink-100"
                  >
                    <Sparkles className="h-3 w-3 text-pink-600" />
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Command Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendCommand(input);
              }}
              className="flex items-center gap-2 border-t border-slate-200 bg-white p-3.5"
            >
              <input
                type="text"
                maxLength={300}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="พิมพ์คำสั่ง เช่น ลายแมวส้ม, เติมขอบสีดำ, ลดขนาด 12x12..."
                className="flex-1 rounded-2xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-950 placeholder:text-slate-500 focus:border-slate-900 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="ส่งคำสั่ง"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-2xl bg-slate-900 text-white transition hover:bg-slate-800 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>,
          document.body
        )}
    </>
  );
}
