"use client";

import { ArrowLeft, Delete, Lock, Moon, Sun } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ADMIN_STUDIO_PIN } from "@/lib/siteConfig";

interface AdminLockScreenProps {
  dark: boolean;
  onToggleDark: () => void;
  onUnlock: () => void;
}

const PIN_LENGTH = ADMIN_STUDIO_PIN.length;

export default function AdminLockScreen({
  dark,
  onToggleDark,
  onUnlock,
}: AdminLockScreenProps) {
  const [pin, setPin] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [shaking, setShaking] = useState(false);

  const submitPin = useCallback(
    (candidate: string) => {
      if (candidate === ADMIN_STUDIO_PIN) {
        setErrorMsg("");
        onUnlock();
        return;
      }
      setErrorMsg("รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง");
      setShaking(true);
      window.setTimeout(() => {
        setShaking(false);
        setPin("");
      }, 480);
    },
    [onUnlock]
  );

  const appendDigit = useCallback(
    (digit: string) => {
      if (shaking) return;
      setErrorMsg("");
      setPin((prev) => {
        if (prev.length >= 6) return prev;
        const next = prev + digit;
        if (next.length === PIN_LENGTH) {
          window.setTimeout(() => submitPin(next), 90);
        }
        return next;
      });
    },
    [shaking, submitPin]
  );

  const removeDigit = useCallback(() => {
    setErrorMsg("");
    setPin((prev) => prev.slice(0, -1));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") {
        e.preventDefault();
        appendDigit(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        removeDigit();
      } else if (e.key === "Enter" && pin.length >= 4) {
        e.preventDefault();
        submitPin(pin);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [appendDigit, removeDigit, submitPin, pin]);

  return (
    <div
      className={`flex min-h-screen flex-col items-center justify-center px-4 py-10 transition-colors duration-300 ${
        dark ? "bg-[#0A0A0A] text-[#F5F5F5]" : "bg-[#FAFAFA] text-[#111111]"
      }`}
    >
      {/* Top Floating Actions */}
      <div className="fixed top-4 right-4 left-4 mx-auto flex max-w-md items-center justify-between">
        <Link
          href="/"
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
            dark
              ? "border-[#262626] bg-[#141414] text-[#D4D4D8] hover:border-[#3F3F46] hover:text-white"
              : "border-[#E5E5E7] bg-white text-[#6E6E73] hover:border-[#C7C7CC] hover:text-[#111111]"
          }`}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>กลับหน้าร้าน</span>
        </Link>

        <button
          type="button"
          onClick={onToggleDark}
          aria-label="สลับโหมดสว่าง/มืดของหน้าแอดมิน"
          className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition ${
            dark
              ? "border-[#262626] bg-[#141414] text-[#F5F5F5] hover:border-[#3F3F46]"
              : "border-[#E5E5E7] bg-white text-[#111111] hover:border-[#C7C7CC]"
          }`}
        >
          {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Apple Studio PIN Lock Card */}
      <div
        className={`w-full max-w-[360px] rounded-2xl border p-7 text-center transition-all ${
          dark
            ? "border-[#262626] bg-[#141414] shadow-[0_24px_64px_-24px_rgba(0,0,0,0.85)]"
            : "border-[#E5E5E7] bg-white shadow-[0_20px_50px_-24px_rgba(17,17,17,0.12)]"
        } ${shaking ? "timer-complete-nudge" : ""}`}
      >
        <div
          className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border ${
            dark ? "border-[#262626] bg-[#0A0A0A] text-white" : "border-[#E5E5E7] bg-[#FAFAFA] text-[#111111]"
          }`}
        >
          <Lock className="h-5 w-5" />
        </div>

        <p
          className={`mt-4 font-mono-code text-[10px] font-semibold tracking-[0.2em] uppercase ${
            dark ? "text-[#A1A1AA]" : "text-[#6E6E73]"
          }`}
        >
          RICH SHOP STUDIO
        </p>
        <h1 className="mt-1 font-heading text-xl font-bold tracking-tight">
          Admin Control Panel
        </h1>
        <p className={`mt-1 text-xs ${dark ? "text-[#A1A1AA]" : "text-[#6E6E73]"}`}>
          กรอกรหัส PIN {PIN_LENGTH} หลักเพื่อปลดล็อกแผงควบคุม
        </p>

        {/* PIN Dot Indicators */}
        <div className="mt-6 flex items-center justify-center gap-3.5" aria-live="polite">
          {Array.from({ length: PIN_LENGTH }, (_, idx) => {
            const filled = idx < pin.length;
            return (
              <span
                key={idx}
                className={`h-3 w-3 rounded-full border transition-all duration-150 ${
                  filled
                    ? dark
                      ? "scale-110 border-white bg-white"
                      : "scale-110 border-[#111111] bg-[#111111]"
                    : dark
                      ? "border-[#3F3F46] bg-transparent"
                      : "border-[#D1D1D6] bg-transparent"
                }`}
              />
            );
          })}
        </div>

        <div className="mt-3 min-h-[18px] text-[11.5px] font-medium text-[#DC2626]">
          {errorMsg}
        </div>

        {/* Minimalist Numeric Keypad */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => appendDigit(num)}
              className={`flex h-12 cursor-pointer items-center justify-center rounded-full border font-mono-code text-base font-semibold tabular-nums transition active:scale-95 ${
                dark
                  ? "border-[#262626] bg-[#1C1C1E] text-white hover:bg-[#262629]"
                  : "border-[#E5E5E7] bg-[#FAFAFA] text-[#111111] hover:bg-[#F2F2F7]"
              }`}
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPin("")}
            className={`flex h-12 cursor-pointer items-center justify-center rounded-full border text-[11px] font-medium transition active:scale-95 ${
              dark
                ? "border-[#262626] bg-transparent text-[#A1A1AA] hover:text-white"
                : "border-[#E5E5E7] bg-transparent text-[#6E6E73] hover:text-[#111111]"
            }`}
          >
            ล้าง
          </button>
          <button
            type="button"
            onClick={() => appendDigit("0")}
            className={`flex h-12 cursor-pointer items-center justify-center rounded-full border font-mono-code text-base font-semibold tabular-nums transition active:scale-95 ${
              dark
                ? "border-[#262626] bg-[#1C1C1E] text-white hover:bg-[#262629]"
                : "border-[#E5E5E7] bg-[#FAFAFA] text-[#111111] hover:bg-[#F2F2F7]"
            }`}
          >
            0
          </button>
          <button
            type="button"
            onClick={removeDigit}
            aria-label="ลบตัวเลข"
            className={`flex h-12 cursor-pointer items-center justify-center rounded-full border transition active:scale-95 ${
              dark
                ? "border-[#262626] bg-transparent text-[#A1A1AA] hover:text-white"
                : "border-[#E5E5E7] bg-transparent text-[#6E6E73] hover:text-[#111111]"
            }`}
          >
            <Delete className="h-4 w-4" />
          </button>
        </div>

        <p className={`mt-5 text-[11px] ${dark ? "text-[#71717A]" : "text-[#8E8E93]"}`}>
          ตั้งค่ารหัสผ่านได้ที่ <span className="font-mono-code">src/lib/siteConfig.ts</span>
        </p>
      </div>
    </div>
  );
}
