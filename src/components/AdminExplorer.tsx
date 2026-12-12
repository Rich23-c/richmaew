"use client";

import {
  ArrowLeft,
  ArrowUp,
  Check,
  ChevronRight,
  Clock,
  FileText,
  Folder,
  FolderOpen,
  History,
  Image as ImageIcon,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserX,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { AdminUserSummary, AuditLogRecord, PostRecord, PostStatus } from "@/lib/types";

type PathNode =
  | { type: "root"; label: string }
  | { type: "users"; label: string }
  | { type: "pending"; label: string }
  | { type: "blocked"; label: string }
  | { type: "audit"; label: string }
  | { type: "user"; userId: string; label: string }
  | { type: "user-posts"; userId: string; label: string };

interface ExplorerResponse {
  mode: "supabase" | "local_demo";
  users: AdminUserSummary[];
  posts: PostRecord[];
  audit_logs: AuditLogRecord[];
}

export default function AdminExplorer() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [data, setData] = useState<ExplorerResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  // Explorer navigation stack
  const [pathStack, setPathStack] = useState<PathNode[]>([{ type: "root", label: "Root" }]);

  // Modals for Layer 2 Account File & Layer 3 Post Image File
  const [accountModalUserId, setAccountModalUserId] = useState<string | null>(null);
  const [postModalId, setPostModalId] = useState<string | null>(null);
  const [mutating, setMutating] = useState(false);

  const currentNode = pathStack[pathStack.length - 1];

  const loadExplorerData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/explorer", {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const json = await res.json();
      if (json?.success) {
        setData({
          mode: json.mode,
          users: json.users || [],
          posts: json.posts || [],
          audit_logs: json.audit_logs || [],
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/auth", { credentials: "same-origin", cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        const ok = Boolean(j?.authenticated);
        setAuthenticated(ok);
        if (ok) loadExplorerData();
      })
      .catch(() => setAuthenticated(false));
  }, [loadExplorerData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ password }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.success) {
      setLoginError(json.error || "รหัสผ่านไม่ถูกต้อง");
      return;
    }
    setPassword("");
    setAuthenticated(true);
    loadExplorerData();
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE", credentials: "same-origin" });
    setAuthenticated(false);
    setData(null);
  };

  const navigateTo = (node: PathNode) => {
    setSelectedKey(null);
    setSearchQuery("");
    if (node.type === "root") {
      setPathStack([{ type: "root", label: "Root" }]);
      return;
    }
    if (node.type === "users" || node.type === "pending" || node.type === "blocked" || node.type === "audit") {
      setPathStack([{ type: "root", label: "Root" }, node]);
      return;
    }
    setPathStack((prev) => [...prev, node]);
  };

  const navigateUp = () => {
    if (pathStack.length <= 1) return;
    setSelectedKey(null);
    setSearchQuery("");
    setPathStack((prev) => prev.slice(0, -1));
  };

  const jumpBreadcrumb = (idx: number) => {
    setSelectedKey(null);
    setSearchQuery("");
    setPathStack((prev) => prev.slice(0, idx + 1));
  };

  const toggleBlockUser = async (userId: string, nextBlocked: boolean) => {
    setMutating(true);
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ is_blocked: nextBlocked }),
      });
      if (res.ok) {
        await loadExplorerData();
      }
    } finally {
      setMutating(false);
    }
  };

  const changePostStatus = async (postId: string, status: PostStatus) => {
    setMutating(true);
    try {
      const res = await fetch(`/api/admin/posts/${encodeURIComponent(postId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await loadExplorerData();
      }
    } finally {
      setMutating(false);
    }
  };

  const deletePost = async (postId: string) => {
    setMutating(true);
    try {
      const res = await fetch(`/api/admin/posts/${encodeURIComponent(postId)}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (res.ok) {
        setPostModalId(null);
        await loadExplorerData();
      }
    } finally {
      setMutating(false);
    }
  };

  const pendingPosts = useMemo(
    () => (data?.posts || []).filter((p) => p.status === "pending"),
    [data]
  );
  const blockedUsers = useMemo(
    () => (data?.users || []).filter((u) => u.is_blocked),
    [data]
  );

  const accountModalUser = useMemo(
    () => (data?.users || []).find((u) => u.id === accountModalUserId) || null,
    [data, accountModalUserId]
  );
  const postModalItem = useMemo(
    () => (data?.posts || []).find((p) => p.id === postModalId) || null,
    [data, postModalId]
  );

  if (authenticated === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-sm text-neutral-500">
        กำลังตรวจสอบสิทธิ์แอดมิน...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50 p-4">
        <div className="w-full max-w-sm rounded-3xl border border-neutral-200 bg-white p-7 shadow-xl">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-950 text-white">
              <Shield className="h-5 w-5" />
            </span>
            <h1 className="mt-4 font-heading text-xl font-bold text-neutral-950">
              Admin File Explorer
            </h1>
            <p className="mt-1 text-xs text-neutral-500">
              เข้าสู่ระบบหลังบ้านจัดการผู้ใช้และแพทเทิร์นเม็ดบีด
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="adminPass" className="mb-1.5 block text-xs font-semibold text-neutral-800">
                รหัสผ่านแอดมิน (`ADMIN_PASSWORD`)
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  id="adminPass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="กรอกรหัสผ่านผู้ดูแลระบบ"
                  className="w-full rounded-2xl border border-neutral-300 bg-neutral-50 py-2.5 pr-4 pl-10 text-sm focus:border-neutral-950 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {loginError && (
              <div className="rounded-2xl bg-neutral-950 px-4 py-2.5 text-xs font-medium text-white">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              className="w-full cursor-pointer rounded-full bg-neutral-950 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
            >
              เข้าสู่ระบบจัดการไฟล์
            </button>
          </form>

          <div className="mt-5 text-center">
            <Link href="/" className="text-xs font-medium text-neutral-500 hover:text-neutral-950">
              ← กลับหน้าหลัก PERLER STUDIO
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const q = searchQuery.trim().toLowerCase();

  const activeUserForLayer =
    currentNode.type === "user" || currentNode.type === "user-posts"
      ? (data?.users || []).find((u) => u.id === currentNode.userId) || null
      : null;

  return (
    <div className="flex min-h-screen flex-col bg-neutral-100 text-neutral-950">
      {/* Top Explorer Chrome */}
      <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-950 text-white">
              <FolderOpen className="h-4 w-4" />
            </span>
            <div>
              <div className="font-heading text-sm font-bold text-neutral-950">
                Perler Admin Explorer
              </div>
              <div className="text-[11px] text-neutral-500">
                ฐานข้อมูล: {data?.mode === "supabase" ? "Supabase Live" : "Local Demo Store"} •
                ดับเบิลคลิกที่โฟลเดอร์หรือไฟล์เพื่อเปิด
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-100"
            >
              ดูหน้าร้าน
            </Link>
            <button
              type="button"
              onClick={loadExplorerData}
              aria-label="รีเฟรชข้อมูล"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-700 transition hover:bg-neutral-100"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-neutral-950 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>ออก</span>
            </button>
          </div>
        </div>

        {/* Navigation Toolbar: Back / Up / Breadcrumb / Search */}
        <div className="border-t border-neutral-200 bg-neutral-50/90">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-2 overflow-x-auto">
              <button
                type="button"
                disabled={pathStack.length <= 1}
                onClick={navigateUp}
                aria-label="ย้อนกลับ 1 ชั้น"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-neutral-300 bg-white text-neutral-800 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={pathStack.length <= 1}
                onClick={navigateUp}
                aria-label="ขึ้นไปโฟลเดอร์แม่"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-neutral-300 bg-white text-neutral-800 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowUp className="h-4 w-4" />
              </button>

              {/* Breadcrumb Address Bar */}
              <nav
                aria-label="Breadcrumb"
                className="flex flex-1 items-center gap-1 rounded-xl border border-neutral-300 bg-white px-3 py-1.5 text-xs"
              >
                {pathStack.map((node, idx) => (
                  <div key={`${node.type}-${idx}`} className="flex items-center gap-1 whitespace-nowrap">
                    {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-neutral-400" />}
                    <button
                      type="button"
                      onClick={() => jumpBreadcrumb(idx)}
                      className={`cursor-pointer rounded-md px-1.5 py-0.5 transition ${
                        idx === pathStack.length - 1
                          ? "font-bold text-neutral-950"
                          : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950"
                      }`}
                    >
                      {node.label}
                    </button>
                  </div>
                ))}
              </nav>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาชื่อ, อีเมล, โพสต์..."
                className="w-full rounded-xl border border-neutral-300 bg-white py-1.5 pr-3 pl-8 text-xs text-neutral-950 focus:border-neutral-950 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Explorer Split Frame */}
      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-4 p-4 sm:p-6 lg:grid-cols-12">
        {/* Left Navigation Sidebar */}
        <aside className="space-y-1 rounded-2xl border border-neutral-200 bg-white p-3 lg:col-span-3">
          <div className="px-2.5 py-1.5 text-[11px] font-bold tracking-wider text-neutral-400 uppercase">
            ทางลัดโฟลเดอร์
          </div>

          {[
            {
              type: "root" as const,
              label: "หน้าหลัก (Root)",
              icon: FolderOpen,
              count: 4,
            },
            {
              type: "users" as const,
              label: "ผู้ใช้งานทั้งหมด (Users)",
              icon: Folder,
              count: data?.users.length ?? 0,
            },
            {
              type: "pending" as const,
              label: "รอการอนุมัติ (Pending Review)",
              icon: Clock,
              count: pendingPosts.length,
            },
            {
              type: "blocked" as const,
              label: "บัญชีที่ถูกระงับ (Blocked Users)",
              icon: UserX,
              count: blockedUsers.length,
            },
            {
              type: "audit" as const,
              label: "บันทึกประวัติ (Audit Log)",
              icon: History,
              count: data?.audit_logs.length ?? 0,
            },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = currentNode.type === item.type;
            return (
              <button
                key={item.type}
                type="button"
                onClick={() => navigateTo({ type: item.type, label: item.label })}
                className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                  isActive
                    ? "bg-neutral-950 text-white"
                    : "text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950"
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                <span
                  className={`ml-2 rounded-full px-2 py-0.5 font-mono-code text-[10px] tabular-nums ${
                    isActive ? "bg-white/20 text-white" : "bg-neutral-100 text-neutral-600"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </aside>

        {/* Right File & Folder View */}
        <main className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5 lg:col-span-9">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
            <h1 className="font-heading text-base font-bold text-neutral-950">
              {currentNode.label}
            </h1>
            <span className="text-[11px] text-neutral-500">
              คลิกเดียว = เลือก • ดับเบิลคลิก = เปิดโฟลเดอร์ / เปิดดูไฟล์
            </span>
          </div>

          {/* VIEW 0: ROOT */}
          {currentNode.type === "root" && (
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  key: "root-users",
                  title: "ผู้ใช้งานทั้งหมด (Users)",
                  subtitle: `${data?.users.length ?? 0} บัญชี • ดับเบิลคลิกเพื่อดูผู้ใช้แต่ละคน`,
                  node: { type: "users" as const, label: "ผู้ใช้งานทั้งหมด (Users)" },
                  icon: Folder,
                },
                {
                  key: "root-pending",
                  title: "รอการอนุมัติ (Pending Review)",
                  subtitle: `${pendingPosts.length} โพสต์รอตรวจสอบ`,
                  node: { type: "pending" as const, label: "รอการอนุมัติ (Pending Review)" },
                  icon: Clock,
                },
                {
                  key: "root-blocked",
                  title: "บัญชีที่ถูกระงับ (Blocked Users)",
                  subtitle: `${blockedUsers.length} บัญชีที่ถูกบล็อก`,
                  node: { type: "blocked" as const, label: "บัญชีที่ถูกระงับ (Blocked Users)" },
                  icon: UserX,
                },
                {
                  key: "root-audit",
                  title: "บันทึกประวัติ (Audit Log)",
                  subtitle: `${data?.audit_logs.length ?? 0} รายการดำเนินการของแอดมิน`,
                  node: { type: "audit" as const, label: "บันทึกประวัติ (Audit Log)" },
                  icon: History,
                },
              ].map((folder) => {
                const Icon = folder.icon;
                const isSelected = selectedKey === folder.key;
                return (
                  <div
                    key={folder.key}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedKey(folder.key)}
                    onDoubleClick={() => navigateTo(folder.node)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") navigateTo(folder.node);
                    }}
                    className={`flex cursor-pointer items-center gap-4 rounded-2xl border p-4 select-none transition ${
                      isSelected
                        ? "border-neutral-950 bg-neutral-950 text-white"
                        : "border-neutral-200 bg-neutral-50/70 text-neutral-900 hover:border-neutral-400 hover:bg-neutral-100"
                    }`}
                  >
                    <Icon className="h-9 w-9 shrink-0" />
                    <div className="min-w-0">
                      <div className="truncate font-heading text-sm font-bold">{folder.title}</div>
                      <div
                        className={`mt-0.5 text-xs ${
                          isSelected ? "text-neutral-300" : "text-neutral-500"
                        }`}
                      >
                        {folder.subtitle}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* VIEW 1: LAYER 1 USERS FOLDER OR BLOCKED USERS SHORTCUT */}
          {(currentNode.type === "users" || currentNode.type === "blocked") && (
            <div className="space-y-2">
              {(currentNode.type === "blocked" ? blockedUsers : data?.users || [])
                .filter(
                  (u) =>
                    !q ||
                    u.profile_name.toLowerCase().includes(q) ||
                    u.email.toLowerCase().includes(q)
                )
                .map((u) => {
                  const key = `user-${u.id}`;
                  const isSelected = selectedKey === key;
                  return (
                    <div
                      key={u.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedKey(key)}
                      onDoubleClick={() =>
                        navigateTo({
                          type: "user",
                          userId: u.id,
                          label: u.profile_name,
                        })
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          navigateTo({ type: "user", userId: u.id, label: u.profile_name });
                        }
                      }}
                      className={`flex cursor-pointer flex-col justify-between gap-2 rounded-2xl border px-4 py-3 select-none transition sm:flex-row sm:items-center ${
                        isSelected
                          ? "border-neutral-950 bg-neutral-950 text-white"
                          : "border-neutral-200 bg-white hover:border-neutral-400 hover:bg-neutral-50"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Folder className="h-6 w-6 shrink-0" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate font-heading text-sm font-bold">
                              {u.profile_name}
                            </span>
                            {u.is_blocked && (
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  isSelected
                                    ? "bg-white text-neutral-950"
                                    : "bg-neutral-950 text-white"
                                }`}
                              >
                                ถูกบล็อก
                              </span>
                            )}
                          </div>
                          <div
                            className={`truncate text-xs ${
                              isSelected ? "text-neutral-300" : "text-neutral-500"
                            }`}
                          >
                            {u.email}
                          </div>
                        </div>
                      </div>

                      <div
                        className={`flex shrink-0 items-center gap-4 text-xs tabular-nums ${
                          isSelected ? "text-neutral-200" : "text-neutral-600"
                        }`}
                      >
                        <span>{u.post_count} โพสต์</span>
                        <span>เข้าชม {u.visit_count} ครั้ง</span>
                      </div>
                    </div>
                  );
                })}
              {(currentNode.type === "blocked" ? blockedUsers : data?.users || []).length === 0 && (
                <div className="rounded-2xl border border-dashed border-neutral-300 p-10 text-center text-xs text-neutral-500">
                  ไม่พบรายชื่อผู้ใช้งานในโฟลเดอร์นี้
                </div>
              )}
            </div>
          )}

          {/* VIEW 2: LAYER 2 INSIDE [PROFILE_NAME] */}
          {currentNode.type === "user" && activeUserForLayer && (
            <div className="grid gap-3 sm:grid-cols-2">
              {/* File: Account & Stats */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => setSelectedKey("account-info")}
                onDoubleClick={() => setAccountModalUserId(activeUserForLayer.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") setAccountModalUserId(activeUserForLayer.id);
                }}
                className={`flex cursor-pointer items-center gap-4 rounded-2xl border p-4 select-none transition ${
                  selectedKey === "account-info"
                    ? "border-neutral-950 bg-neutral-950 text-white"
                    : "border-neutral-200 bg-neutral-50/70 hover:border-neutral-400 hover:bg-neutral-100"
                }`}
              >
                <FileText className="h-9 w-9 shrink-0" />
                <div>
                  <div className="font-heading text-sm font-bold">ข้อมูลบัญชี &amp; สถิติ</div>
                  <div
                    className={`mt-0.5 text-xs ${
                      selectedKey === "account-info" ? "text-neutral-300" : "text-neutral-500"
                    }`}
                  >
                    ดับเบิลคลิกเพื่อดูอีเมล รหัสผ่านเข้ารหัส สถิติเข้าชม และปุ่มบล็อกผู้ใช้
                  </div>
                </div>
              </div>

              {/* Folder: User Posts */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => setSelectedKey("user-posts-folder")}
                onDoubleClick={() =>
                  navigateTo({
                    type: "user-posts",
                    userId: activeUserForLayer.id,
                    label: "แพทเทิร์นที่โพสต์ (User Posts)",
                  })
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    navigateTo({
                      type: "user-posts",
                      userId: activeUserForLayer.id,
                      label: "แพทเทิร์นที่โพสต์ (User Posts)",
                    });
                  }
                }}
                className={`flex cursor-pointer items-center gap-4 rounded-2xl border p-4 select-none transition ${
                  selectedKey === "user-posts-folder"
                    ? "border-neutral-950 bg-neutral-950 text-white"
                    : "border-neutral-200 bg-neutral-50/70 hover:border-neutral-400 hover:bg-neutral-100"
                }`}
              >
                <Folder className="h-9 w-9 shrink-0" />
                <div>
                  <div className="font-heading text-sm font-bold">
                    แพทเทิร์นที่โพสต์ (User Posts)
                  </div>
                  <div
                    className={`mt-0.5 text-xs ${
                      selectedKey === "user-posts-folder" ? "text-neutral-300" : "text-neutral-500"
                    }`}
                  >
                    {activeUserForLayer.post_count} รูปภาพ • ดับเบิลคลิกเพื่อเปิดดูไฟล์ทั้งหมด
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 3: USER POSTS FOLDER OR PENDING REVIEW SHORTCUT */}
          {(currentNode.type === "user-posts" || currentNode.type === "pending") && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {(currentNode.type === "pending"
                ? pendingPosts
                : (data?.posts || []).filter((p) => p.user_id === currentNode.userId)
              )
                .filter(
                  (p) =>
                    !q ||
                    p.title.toLowerCase().includes(q) ||
                    (p.profile_name || "").toLowerCase().includes(q)
                )
                .map((post) => {
                  const key = `post-${post.id}`;
                  const isSelected = selectedKey === key;
                  return (
                    <div
                      key={post.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedKey(key)}
                      onDoubleClick={() => setPostModalId(post.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") setPostModalId(post.id);
                      }}
                      className={`flex cursor-pointer flex-col overflow-hidden rounded-2xl border select-none transition ${
                        isSelected
                          ? "border-neutral-950 bg-neutral-950 text-white"
                          : "border-neutral-200 bg-white hover:border-neutral-400"
                      }`}
                    >
                      <div className="relative aspect-square bg-neutral-50 p-3">
                        <img
                          src={post.image_url}
                          alt={post.title}
                          className="h-full w-full rounded-xl object-contain"
                        />
                        <span className="absolute top-2.5 left-2.5 rounded-full border border-neutral-950 bg-white px-2.5 py-0.5 text-[10px] font-bold text-neutral-950 uppercase">
                          {post.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 p-3">
                        <ImageIcon className="h-4 w-4 shrink-0" />
                        <div className="min-w-0">
                          <div className="truncate font-heading text-xs font-bold">
                            {post.title}
                          </div>
                          <div
                            className={`truncate text-[11px] ${
                              isSelected ? "text-neutral-300" : "text-neutral-500"
                            }`}
                          >
                            โดย {post.profile_name}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              {(currentNode.type === "pending"
                ? pendingPosts
                : (data?.posts || []).filter((p) => p.user_id === currentNode.userId)
              ).length === 0 && (
                <div className="col-span-full rounded-2xl border border-dashed border-neutral-300 p-10 text-center text-xs text-neutral-500">
                  ไม่มีไฟล์ภาพแพทเทิร์นในโฟลเดอร์นี้
                </div>
              )}
            </div>
          )}

          {/* VIEW 4: AUDIT LOG */}
          {currentNode.type === "audit" && (
            <div className="space-y-2">
              {(data?.audit_logs || [])
                .filter(
                  (log) =>
                    !q ||
                    log.action.toLowerCase().includes(q) ||
                    JSON.stringify(log.details).toLowerCase().includes(q)
                )
                .map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-col justify-between gap-2 rounded-2xl border border-neutral-200 bg-neutral-50/70 px-4 py-3 text-xs sm:flex-row sm:items-center"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-neutral-950 px-2.5 py-0.5 font-mono-code text-[10px] font-bold text-white">
                          {log.action}
                        </span>
                        <span className="font-mono-code text-[11px] text-neutral-500">
                          {log.target_type}:{log.target_id.slice(0, 8)}
                        </span>
                      </div>
                      <div className="font-mono-code text-[11px] text-neutral-700">
                        {typeof log.details?.target_info === "string"
                          ? log.details.target_info
                          : JSON.stringify(log.details)}
                      </div>
                    </div>
                    <div className="shrink-0 text-[11px] text-neutral-500 tabular-nums">
                      {new Date(log.created_at).toLocaleString("th-TH")}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </main>
      </div>

      {/* LAYER 2 MODAL: USER ACCOUNT & STATS INSPECTOR */}
      {accountModalUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <div className="flex items-center gap-2.5">
                <FileText className="h-5 w-5 text-neutral-950" />
                <h2 className="font-heading text-lg font-bold text-neutral-950">
                  ข้อมูลบัญชี: {accountModalUser.profile_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAccountModalUserId(null)}
                aria-label="ปิด"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-neutral-200 text-neutral-600 hover:bg-neutral-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-3.5">
                <div className="text-neutral-500">อีเมล (Email)</div>
                <div className="mt-0.5 font-semibold text-neutral-950">{accountModalUser.email}</div>
              </div>

              <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-3.5">
                <div className="text-neutral-500">รหัสผ่านเข้ารหัส (Password Hash)</div>
                <div className="font-mono-code mt-1 break-all text-[11px] text-neutral-700">
                  {accountModalUser.password_hash}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-2xl border border-neutral-200 p-3">
                  <div className="text-neutral-500">สถานะบัญชี</div>
                  <div className="mt-1 font-bold text-neutral-950">
                    {accountModalUser.is_blocked ? "ถูกบล็อก" : "ปกติ"}
                  </div>
                </div>
                <div className="rounded-2xl border border-neutral-200 p-3">
                  <div className="text-neutral-500">เข้าชมเว็บ</div>
                  <div className="mt-1 font-bold text-neutral-950 tabular-nums">
                    {accountModalUser.visit_count} ครั้ง
                  </div>
                </div>
                <div className="rounded-2xl border border-neutral-200 p-3">
                  <div className="text-neutral-500">โพสต์ทั้งหมด</div>
                  <div className="mt-1 font-bold text-neutral-950 tabular-nums">
                    {accountModalUser.post_count} โพสต์
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-neutral-500">
                ใช้งานล่าสุด:{" "}
                {accountModalUser.last_active
                  ? new Date(accountModalUser.last_active).toLocaleString("th-TH")
                  : "ยังไม่เคยบันทึก"}
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-neutral-100 pt-4">
              <button
                type="button"
                disabled={mutating}
                onClick={() =>
                  toggleBlockUser(accountModalUser.id, !accountModalUser.is_blocked)
                }
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition ${
                  accountModalUser.is_blocked
                    ? "border border-neutral-950 bg-white text-neutral-950 hover:bg-neutral-100"
                    : "bg-neutral-950 text-white hover:bg-neutral-800"
                }`}
              >
                {accountModalUser.is_blocked ? (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>ปลดบล็อกผู้ใช้</span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="h-4 w-4" />
                    <span>บล็อกผู้ใช้ (Block User)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LAYER 3 MODAL: POST IMAGE REVIEW & MODERATION */}
      {postModalItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-neutral-100 pb-3">
              <div>
                <h2 className="font-heading text-lg font-bold text-neutral-950">
                  {postModalItem.title}
                </h2>
                <p className="text-xs text-neutral-500">
                  โดย {postModalItem.profile_name} ({postModalItem.user_email}) • สถานะ:{" "}
                  <strong className="text-neutral-950 uppercase">{postModalItem.status}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPostModalId(null)}
                aria-label="ปิด"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-neutral-200 text-neutral-600 hover:bg-neutral-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
              <img
                src={postModalItem.image_url}
                alt={postModalItem.title}
                className="mx-auto max-h-72 object-contain"
              />
            </div>

            <div className="mt-4 space-y-2">
              <div className="text-xs font-bold text-neutral-900">จำนวนเม็ดบีดแต่ละสี:</div>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(postModalItem.bead_counts || {}).map(([color, qty]) => (
                  <div
                    key={color}
                    className="flex items-center justify-between rounded-xl border border-neutral-200 px-3 py-2 text-xs"
                  >
                    <span>{color}</span>
                    <span className="font-mono-code font-bold tabular-nums">{qty} เม็ด</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-4">
              <button
                type="button"
                disabled={mutating}
                onClick={() => deletePost(postModalItem.id)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-900 transition hover:border-neutral-950 hover:bg-neutral-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>ลบทิ้ง (Delete)</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={mutating}
                  onClick={() => changePostStatus(postModalItem.id, "rejected")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-100"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>ปฏิเสธ</span>
                </button>
                <button
                  type="button"
                  disabled={mutating}
                  onClick={() => changePostStatus(postModalItem.id, "approved")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-neutral-950 px-5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>อนุมัติ (Approve)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
