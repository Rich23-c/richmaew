"use client";

import { Eye, Plus, Search, Upload, X } from "lucide-react";
import { useState } from "react";
import type { BeadCounts, PostRecord, PublicUser } from "@/lib/types";

function totalBeads(counts: BeadCounts): number {
  return Object.values(counts || {}).reduce((sum, n) => sum + (Number(n) || 0), 0);
}

export default function GallerySection({
  posts,
  user,
  onRequireAuth,
  onPostCreated,
  postModalState,
  onClosePostModal,
  onOpenPostModal,
}: {
  posts: PostRecord[];
  user: PublicUser | null;
  onRequireAuth: () => void;
  onPostCreated: () => Promise<void>;
  postModalState: { open: boolean; imageUrl: string; beadCounts: BeadCounts };
  onClosePostModal: () => void;
  onOpenPostModal: (prefill?: { imageUrl?: string; beadCounts?: BeadCounts }) => void;
}) {
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "mine">("all");
  const [selectedPost, setSelectedPost] = useState<PostRecord | null>(null);

  // Create Post Form state
  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [beadJsonText, setBeadJsonText] = useState('{"Obsidian Black": 24, "Pure White": 16}');
  const [formError, setFormError] = useState("");
  const [formNotice, setFormNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Sync prefill values when modal opens from Pegboard Scanner
  const effectiveImage = postModalState.imageUrl || imageUrl;
  const effectiveBeadCountsText =
    Object.keys(postModalState.beadCounts || {}).length > 0
      ? JSON.stringify(postModalState.beadCounts, null, 2)
      : beadJsonText;

  const filteredPosts = posts.filter((p) => {
    if (filterMode === "mine" && user && p.user_id !== user.id) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      (p.profile_name || "").toLowerCase().includes(q)
    );
  });

  const handleUploadImageFile = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 1_500_000) {
      setFormError("ขนาดรูปภาพต้องไม่เกิน 1.5 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImageUrl(String(reader.result || ""));
      setFormError("");
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormNotice("");

    let parsedCounts: BeadCounts = {};
    try {
      parsedCounts = JSON.parse(effectiveBeadCountsText);
    } catch {
      setFormError("รูปแบบ JSON จำนวนเม็ดบีดไม่ถูกต้อง");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          title,
          image_url: effectiveImage,
          bead_counts: parsedCounts,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFormError(json.error || "ไม่สามารถโพสต์ได้");
        return;
      }

      setTitle("");
      setImageUrl("");
      setFormNotice(json.message || "บันทึกโพสต์แล้ว รอแอดมินตรวจสอบอนุมัติ");
      await onPostCreated();
      setTimeout(() => {
        setFormNotice("");
        onClosePostModal();
      }, 900);
    } catch {
      setFormError("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="gallery" className="border-t border-neutral-200 bg-white py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-700">
              Community Pattern Archive
            </span>
            <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
              แกลเลอรีแพทเทิร์นและผลงาน
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              ผู้เข้าชมทั่วไปดูแพทเทิร์นได้ทั้งหมด • สมาชิกที่เข้าสู่ระบบสามารถอัปโหลดและแบ่งปันแพทเทิร์นของตัวเองได้
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!user) {
                onRequireAuth();
              } else {
                onOpenPostModal();
              }
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-neutral-950 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
          >
            <Plus className="h-4 w-4" />
            <span>{user ? "โพสต์แพทเทิร์นใหม่" : "เข้าสู่ระบบเพื่อโพสต์รูป"}</span>
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterMode("all")}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                filterMode === "all"
                  ? "bg-neutral-950 text-white"
                  : "border border-neutral-200 bg-white text-neutral-600 hover:text-neutral-950"
              }`}
            >
              แพทเทิร์นทั้งหมด ({posts.filter((p) => p.status === "approved").length})
            </button>
            {user && (
              <button
                type="button"
                onClick={() => setFilterMode("mine")}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  filterMode === "mine"
                    ? "bg-neutral-950 text-white"
                    : "border border-neutral-200 bg-white text-neutral-600 hover:text-neutral-950"
                }`}
              >
                โพสต์ของฉัน ({posts.filter((p) => p.user_id === user.id).length})
              </button>
            )}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่อแพทเทิร์น หรือผู้สร้าง..."
              className="w-full rounded-full border border-neutral-300 bg-neutral-50 py-2 pr-4 pl-10 text-xs text-neutral-950 focus:border-neutral-950 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Gallery Grid */}
        {filteredPosts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-neutral-300 p-12 text-center text-sm text-neutral-500">
            ไม่พบแพทเทิร์นที่ตรงกับคำค้นหา
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPosts.map((post) => {
              const total = totalBeads(post.bead_counts);
              return (
                <article
                  key={post.id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white transition hover:border-neutral-950"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedPost(post)}
                    className="relative aspect-square w-full cursor-pointer overflow-hidden bg-neutral-50 p-4 text-left"
                  >
                    <img
                      src={post.image_url}
                      alt={post.title}
                      className="h-full w-full rounded-2xl object-contain transition duration-300 group-hover:scale-[1.03]"
                    />
                    {post.status !== "approved" && (
                      <span className="absolute top-3 left-3 rounded-full border border-neutral-950 bg-neutral-950 px-3 py-1 text-[11px] font-semibold text-white">
                        {post.status === "pending" ? "รอแอดมินอนุมัติ" : "ไม่ผ่านการอนุมัติ"}
                      </span>
                    )}
                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-white/95 px-2.5 py-1 text-[11px] font-medium text-neutral-800">
                      <Eye className="h-3 w-3" />
                      ดูรายละเอียด
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col justify-between space-y-3 p-5">
                    <div>
                      <h3 className="font-heading text-base font-bold text-neutral-950">{post.title}</h3>
                      <p className="mt-0.5 text-xs text-neutral-500">โดย {post.profile_name || "สมาชิก"}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 border-t border-neutral-100 pt-3">
                      <span className="rounded-full bg-neutral-950 px-2.5 py-0.5 font-mono-code text-[11px] font-semibold text-white tabular-nums">
                        รวม {total} เม็ด
                      </span>
                      {Object.entries(post.bead_counts)
                        .slice(0, 2)
                        .map(([color, qty]) => (
                          <span
                            key={color}
                            className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[11px] text-neutral-700 tabular-nums"
                          >
                            {color}: {qty}
                          </span>
                        ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal: Post New Pattern (Member Only) */}
      {postModalState.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <h3 className="font-heading text-lg font-bold text-neutral-950">โพสต์แพทเทิร์นเม็ดบีด</h3>
              <button
                type="button"
                onClick={onClosePostModal}
                aria-label="ปิด"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-neutral-200 text-neutral-600 hover:bg-neutral-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitPost} className="mt-4 space-y-4">
              <div>
                <label htmlFor="postTitle" className="mb-1.5 block text-xs font-semibold text-neutral-800">
                  ชื่อผลงาน / แพทเทิร์น
                </label>
                <input
                  id="postTitle"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="เช่น ที่รองแก้วลายมินิมอล 8×8"
                  className="w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-sm text-neutral-950 focus:border-neutral-950 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-neutral-800">
                  รูปภาพผลงาน (อัปโหลดไฟล์ หรือใช้ผลจาก Scanner)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-100">
                    <Upload className="h-3.5 w-3.5" />
                    <span>เลือกไฟล์ภาพ</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUploadImageFile(e.target.files?.[0])}
                    />
                  </label>
                  {effectiveImage && (
                    <span className="text-xs font-medium text-neutral-700">เตรียมรูปภาพเรียบร้อยแล้ว</span>
                  )}
                </div>
                {effectiveImage && (
                  <img
                    src={effectiveImage}
                    alt="ตัวอย่างแพทเทิร์น"
                    className="mt-3 h-36 w-36 rounded-2xl border border-neutral-200 bg-neutral-50 object-contain p-2"
                  />
                )}
              </div>

              <div>
                <label htmlFor="postBeadJson" className="mb-1.5 block text-xs font-semibold text-neutral-800">
                  ข้อมูลจำนวนเม็ดบีดแต่ละสี (JSON)
                </label>
                <textarea
                  id="postBeadJson"
                  rows={4}
                  value={effectiveBeadCountsText}
                  onChange={(e) => setBeadJsonText(e.target.value)}
                  className="font-mono-code w-full rounded-2xl border border-neutral-300 bg-neutral-50 p-3 text-xs text-neutral-900 focus:border-neutral-950 focus:bg-white focus:outline-none"
                />
              </div>

              {formError && (
                <div className="rounded-2xl bg-neutral-950 px-4 py-2.5 text-xs text-white">
                  {formError}
                </div>
              )}
              {formNotice && (
                <div className="rounded-2xl border border-neutral-900 bg-neutral-100 px-4 py-2.5 text-xs font-semibold text-neutral-950">
                  {formNotice}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full cursor-pointer rounded-full bg-neutral-950 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-50"
              >
                {submitting ? "กำลังส่งข้อมูล..." : "ส่งแพทเทิร์น (รออนุมัติ)"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Inspect Selected Post */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-neutral-100 pb-3">
              <div>
                <h3 className="font-heading text-lg font-bold text-neutral-950">{selectedPost.title}</h3>
                <p className="text-xs text-neutral-500">
                  โดย {selectedPost.profile_name || "สมาชิก"} •{" "}
                  {new Date(selectedPost.created_at).toLocaleDateString("th-TH")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                aria-label="ปิด"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-neutral-200 text-neutral-600 hover:bg-neutral-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
              <img
                src={selectedPost.image_url}
                alt={selectedPost.title}
                className="mx-auto max-h-72 object-contain"
              />
            </div>

            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-neutral-800">
                <span>จำนวนเม็ดบีดที่ใช้แต่ละสี</span>
                <span className="font-mono-code tabular-nums">
                  รวม {totalBeads(selectedPost.bead_counts)} เม็ด
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(selectedPost.bead_counts).map(([color, qty]) => (
                  <div
                    key={color}
                    className="flex items-center justify-between rounded-xl border border-neutral-200 px-3 py-2 text-xs"
                  >
                    <span className="text-neutral-700">{color}</span>
                    <span className="font-mono-code font-semibold text-neutral-950 tabular-nums">
                      {qty} เม็ด
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
