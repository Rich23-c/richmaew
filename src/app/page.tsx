"use client";

import { LogOut, Shield, User } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import AuthModal from "@/components/AuthModal";
import CircularTutorial from "@/components/CircularTutorial";
import GallerySection from "@/components/GallerySection";
import IntroOverlay from "@/components/IntroOverlay";
import PegboardScanner from "@/components/PegboardScanner";
import type { BeadCounts, PostRecord, PublicUser } from "@/lib/types";

export default function HomePage() {
  const [introDone, setIntroDone] = useState(false);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [posts, setPosts] = useState<PostRecord[]>([]);
  const [authModal, setAuthModal] = useState<{ open: boolean; mode: "login" | "register" }>({
    open: false,
    mode: "login",
  });
  const [postModalState, setPostModalState] = useState<{
    open: boolean;
    imageUrl: string;
    beadCounts: BeadCounts;
  }>({ open: false, imageUrl: "", beadCounts: {} });

  const loadPosts = useCallback(async () => {
    try {
      const res = await fetch("/api/posts", { cache: "no-store" });
      const json = await res.json();
      if (json?.success && Array.isArray(json.posts)) {
        setPosts(json.posts);
      }
    } catch {}
  }, []);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" })
        .then((r) => r.json())
        .then((j) => {
          if (j?.user) {
            setUser(j.user);
            fetch("/api/views", { method: "POST", credentials: "same-origin" }).catch(() => {});
          }
        })
        .catch(() => {}),
      loadPosts(),
    ]);
  }, [loadPosts]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
    setUser(null);
    loadPosts();
  };

  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
  }, []);

  return (
    <div className="min-h-screen bg-white text-neutral-950">
      {!introDone && <IntroOverlay onComplete={handleIntroComplete} />}
      {/* Monochrome Minimal Navbar */}
      <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <a href="#tutorial" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-neutral-950">
              <span className="h-2.5 w-2.5 rounded-full bg-neutral-950" />
            </span>
            <span className="font-heading text-base font-bold tracking-tight text-neutral-950 sm:text-lg">
              PERLER STUDIO
            </span>
          </a>

          <nav aria-label="เมนูหลัก" className="hidden items-center gap-6 text-xs font-medium text-neutral-600 md:flex">
            <a href="#tutorial" className="transition hover:text-neutral-950">
              ขั้นตอนการทำ
            </a>
            <a href="#scanner" className="transition hover:text-neutral-950">
              สแกนถาดบีด
            </a>
            <a href="#gallery" className="transition hover:text-neutral-950">
              แกลเลอรีแพทเทิร์น
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-semibold text-neutral-900">
                  <User className="h-3.5 w-3.5" />
                  <span className="max-w-[110px] truncate">{user.profile_name}</span>
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="ออกจากระบบ"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-100"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">ออก</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAuthModal({ open: true, mode: "login" })}
                  className="cursor-pointer rounded-full border border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-900 transition hover:bg-neutral-100"
                >
                  เข้าสู่ระบบ
                </button>
                <button
                  type="button"
                  onClick={() => setAuthModal({ open: true, mode: "register" })}
                  className="cursor-pointer rounded-full bg-neutral-950 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
                >
                  สมัครสมาชิก
                </button>
              </div>
            )}

            <Link
              href="/admin"
              title="เข้าสู่ระบบจัดการไฟล์แอดมิน"
              className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-600 transition hover:border-neutral-950 hover:text-neutral-950"
            >
              <Shield className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Minimal Monochrome Hero */}
        <section className="border-b border-neutral-200 bg-white py-10 sm:py-14">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <div className="mx-auto mb-5 flex items-center justify-center gap-2">
              <span className="h-3 w-3 rounded-full bg-neutral-950" />
              <span className="h-3 w-3 rounded-full border-2 border-neutral-950" />
              <span className="h-3 w-3 rounded-full bg-neutral-400" />
            </div>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-neutral-950 sm:text-5xl">
              ศิลปะเม็ดบีดรีดร้อน
              <span className="mt-1 block font-normal text-neutral-500">
                Minimalist Monochrome Perler Beads
              </span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
              เรียนรู้วิธีวางและรีดเม็ดบีดทีละขั้นตอนผ่านเมนูวงกลม สแกนวิเคราะห์จำนวนเม็ดบีดบนถาด Pegboard ด้วยระบบประมวลผลภาพ และแบ่งปันแพทเทิร์นกับชุมชน
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#tutorial"
                className="rounded-full bg-neutral-950 px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
              >
                เริ่มดูวิธีทำ 6 ขั้นตอน
              </a>
              <a
                href="#scanner"
                className="rounded-full border border-neutral-300 bg-white px-6 py-2.5 text-xs font-semibold text-neutral-900 transition hover:bg-neutral-100"
              >
                ทดลองสแกนถาดเม็ดบีด
              </a>
            </div>
          </div>
        </section>

        {/* Interactive Circular Tutorial (No "B" in center) */}
        <CircularTutorial />

        {/* Canvas Pegboard Image Scanner */}
        <PegboardScanner
          onUseScanForPost={({ imageDataUrl, beadCounts }) => {
            if (!user) {
              setAuthModal({ open: true, mode: "login" });
              return;
            }
            setPostModalState({ open: true, imageUrl: imageDataUrl, beadCounts });
          }}
        />

        {/* Community Gallery */}
        <GallerySection
          posts={posts}
          user={user}
          onRequireAuth={() => setAuthModal({ open: true, mode: "login" })}
          onPostCreated={loadPosts}
          postModalState={postModalState}
          onClosePostModal={() => setPostModalState({ open: false, imageUrl: "", beadCounts: {} })}
          onOpenPostModal={(prefill) =>
            setPostModalState({
              open: true,
              imageUrl: prefill?.imageUrl || "",
              beadCounts: prefill?.beadCounts || {},
            })
          }
        />
      </main>

      <footer className="border-t border-neutral-200 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-neutral-500 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-950" />
            <span className="font-heading font-semibold text-neutral-900">PERLER STUDIO</span>
            <span>• Monochrome Edition</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#tutorial" className="hover:text-neutral-950">
              คู่มือการรีด
            </a>
            <a href="#scanner" className="hover:text-neutral-950">
              สแกนถาด
            </a>
            <Link href="/admin" className="hover:text-neutral-950">
              จัดการหลังบ้าน (Admin)
            </Link>
          </div>
        </div>
      </footer>

      <AuthModal
        open={authModal.open}
        initialMode={authModal.mode}
        onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
        onSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          loadPosts();
        }}
      />
    </div>
  );
}
