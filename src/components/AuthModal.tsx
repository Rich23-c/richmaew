"use client";

import { Lock, Mail, User, X } from "lucide-react";
import { useState } from "react";
import type { PublicUser } from "@/lib/types";

export default function AuthModal({
  open,
  initialMode = "login",
  onClose,
  onSuccess,
}: {
  open: boolean;
  initialMode?: "login" | "register";
  onClose: () => void;
  onSuccess: (user: PublicUser) => void;
}) {
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [email, setEmail] = useState("");
  const [profileName, setProfileName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "register"
          ? { email, profile_name: profileName, password }
          : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.user) {
        setError(json.error || "ดำเนินการไม่สำเร็จ กรุณาลองใหม่");
        return;
      }

      setEmail("");
      setProfileName("");
      setPassword("");
      onSuccess(json.user as PublicUser);
      onClose();
    } catch {
      setError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="authModalTitle"
    >
      <div className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl sm:p-7">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
          <div>
            <h2 id="authModalTitle" className="font-heading text-lg font-bold text-neutral-950">
              {mode === "login" ? "เข้าสู่ระบบสมาชิก" : "สมัครสมาชิกใหม่"}
            </h2>
            <p className="text-xs text-neutral-500">
              {mode === "login"
                ? "เข้าสู่ระบบเพื่อโพสต์และแบ่งปันแพทเทิร์นเม็ดบีด"
                : "สร้างบัญชีที่จัดเก็บใน Supabase โดยตรง"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-neutral-200 text-neutral-600 transition hover:bg-neutral-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 rounded-full border border-neutral-200 bg-neutral-100 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`cursor-pointer rounded-full py-2 transition ${
              mode === "login" ? "bg-neutral-950 text-white" : "text-neutral-600 hover:text-neutral-950"
            }`}
          >
            เข้าสู่ระบบ
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`cursor-pointer rounded-full py-2 transition ${
              mode === "register" ? "bg-neutral-950 text-white" : "text-neutral-600 hover:text-neutral-950"
            }`}
          >
            สมัครสมาชิก
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="authEmail" className="mb-1.5 block text-xs font-semibold text-neutral-800">
              อีเมล (Email)
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="authEmail"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-2xl border border-neutral-300 bg-neutral-50 py-2.5 pr-4 pl-10 text-sm text-neutral-950 focus:border-neutral-950 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {mode === "register" && (
            <div>
              <label htmlFor="authProfile" className="mb-1.5 block text-xs font-semibold text-neutral-800">
                ชื่อโปรไฟล์ (Profile Name)
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  id="authProfile"
                  type="text"
                  required
                  minLength={2}
                  maxLength={48}
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="เช่น Studio Maew"
                  className="w-full rounded-2xl border border-neutral-300 bg-neutral-50 py-2.5 pr-4 pl-10 text-sm text-neutral-950 focus:border-neutral-950 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="authPassword" className="mb-1.5 block text-xs font-semibold text-neutral-800">
              รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="authPassword"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-2xl border border-neutral-300 bg-neutral-50 py-2.5 pr-4 pl-10 text-sm text-neutral-950 focus:border-neutral-950 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-2xl border border-neutral-950 bg-neutral-950 px-4 py-2.5 text-xs font-medium text-white">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full cursor-pointer rounded-full bg-neutral-950 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-50"
          >
            {submitting
              ? "กำลังบันทึก..."
              : mode === "login"
                ? "เข้าสู่ระบบ"
                : "สมัครสมาชิกและเข้าใช้งาน"}
          </button>
        </form>
      </div>
    </div>
  );
}
