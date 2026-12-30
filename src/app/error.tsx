"use client";

import { RotateCcw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-page)] px-4 text-[var(--text-primary)]">
      <div className="editorial-modal w-full max-w-md rounded-2xl p-6 text-center shadow-xl">
        <p className="font-mono-code text-[10px] font-semibold tracking-[0.2em] uppercase text-[var(--text-muted)]">
          RECOVERY MODE
        </p>
        <h2 className="mt-2 font-heading text-xl font-bold">
          เกิดข้อผิดพลาดในการแสดงผล
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
          ระบบสามารถกู้คืนหน้าจอได้ทันที กดปุ่มด้านล่างเพื่อโหลดหน้าใหม่
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-[var(--accent-contrast)] transition hover:opacity-90"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>โหลดหน้าใหม่อีกครั้ง</span>
        </button>
      </div>
    </div>
  );
}
