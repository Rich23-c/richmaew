import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";
import { hashPassword } from "./auth";
import type {
  AdminUserSummary,
  AuditLogRecord,
  BeadCounts,
  PostRecord,
  PostStatus,
  PublicUser,
  UserRecord,
  UserViewRecord,
} from "./types";

interface LocalStore {
  users: UserRecord[];
  posts: PostRecord[];
  user_views: UserViewRecord[];
  audit_logs: AuditLogRecord[];
}

const LOCAL_STORE_PATH = path.join(os.tmpdir(), "perler-studio-local-db.json");

function buildMonochromeBeadSvgDataUrl(label: string, matrix: string[]): string {
  const size = matrix.length;
  const cell = 24;
  const pad = 20;
  const dim = size * cell + pad * 2;
  const circles: string[] = [];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const ch = matrix[r][c];
      const cx = pad + c * cell + cell / 2;
      const cy = pad + r * cell + cell / 2;
      if (ch === "#") {
        circles.push(
          `<circle cx="${cx}" cy="${cy}" r="9.5" fill="#111111" />`,
          `<circle cx="${cx}" cy="${cy}" r="3.4" fill="#ffffff" />`
        );
      } else if (ch === "g") {
        circles.push(
          `<circle cx="${cx}" cy="${cy}" r="9.5" fill="#737373" />`,
          `<circle cx="${cx}" cy="${cy}" r="3.4" fill="#ffffff" />`
        );
      } else if (ch === "w") {
        circles.push(
          `<circle cx="${cx}" cy="${cy}" r="9.5" fill="#f5f5f5" stroke="#111111" stroke-width="1.5" />`,
          `<circle cx="${cx}" cy="${cy}" r="3.2" fill="#d4d4d4" />`
        );
      } else {
        circles.push(`<circle cx="${cx}" cy="${cy}" r="2" fill="#e5e5e5" />`);
      }
    }
  }

  const safeLabel = label.replace(/[<>&"]/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${dim}" height="${dim + 28}" viewBox="0 0 ${dim} ${dim + 28}">
    <rect width="100%" height="100%" rx="20" fill="#ffffff" stroke="#e5e5e5" stroke-width="2" />
    ${circles.join("")}
    <text x="${dim / 2}" y="${dim + 12}" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="600" fill="#525252">${safeLabel}</text>
  </svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;
}

function createInitialSeedStore(): LocalStore {
  const now = Date.now();
  const u1 = "11111111-1111-4111-8111-111111111111";
  const u2 = "22222222-2222-4222-8222-222222222222";
  const u3 = "33333333-3333-4333-8333-333333333333";

  const heartMatrix = [
    ".##..##.",
    "#ww##ww#",
    "#wwwwww#",
    "#wggggw#",
    ".#wwww#.",
    "..#ww#..",
    "...##...",
    "........",
  ];

  const catMatrix = [
    "#......#",
    "##....##",
    "#wwwwww#",
    "#w#ww#w#",
    "#wwwwww#",
    "#wwggww#",
    ".######.",
    "........",
  ];

  const starMatrix = [
    "...##...",
    "...##...",
    ".#gggg#.",
    "###ww###",
    "###ww###",
    ".#gggg#.",
    "...##...",
    "...##...",
  ];

  return {
    users: [
      {
        id: u1,
        email: "mira@perler.studio",
        profile_name: "Mira Minimal",
        password_hash: hashPassword("demo1234"),
        is_blocked: false,
        created_at: new Date(now - 86400000 * 6).toISOString(),
      },
      {
        id: u2,
        email: "khao@perler.studio",
        profile_name: "Khao Studio",
        password_hash: hashPassword("demo1234"),
        is_blocked: false,
        created_at: new Date(now - 86400000 * 3).toISOString(),
      },
      {
        id: u3,
        email: "spam.user@example.com",
        profile_name: "Blocked Account",
        password_hash: hashPassword("demo1234"),
        is_blocked: true,
        created_at: new Date(now - 86400000 * 2).toISOString(),
      },
    ],
    posts: [
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
        user_id: u1,
        title: "หัวใจมินิมอล 8×8 (Monochrome Heart)",
        image_url: buildMonochromeBeadSvgDataUrl("Monochrome Heart • 8x8", heartMatrix),
        bead_counts: { "Obsidian Black": 18, "Pure White": 12, "Stone Gray": 4 },
        status: "approved",
        created_at: new Date(now - 86400000 * 4).toISOString(),
      },
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
        user_id: u2,
        title: "น้องแมวขาวดำ (Pixel Cat Coaster)",
        image_url: buildMonochromeBeadSvgDataUrl("Pixel Cat • 8x8", catMatrix),
        bead_counts: { "Obsidian Black": 22, "Pure White": 18, "Stone Gray": 2 },
        status: "approved",
        created_at: new Date(now - 86400000 * 2).toISOString(),
      },
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3",
        user_id: u1,
        title: "ดาวแปดแฉกรอตรวจ (Orbital Star)",
        image_url: buildMonochromeBeadSvgDataUrl("Orbital Star • Pending", starMatrix),
        bead_counts: { "Obsidian Black": 22, "Stone Gray": 8, "Pure White": 4 },
        status: "pending",
        created_at: new Date(now - 3600000 * 5).toISOString(),
      },
    ],
    user_views: [
      {
        id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1",
        user_id: u1,
        visit_count: 24,
        last_active: new Date(now - 3600000 * 2).toISOString(),
      },
      {
        id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2",
        user_id: u2,
        visit_count: 11,
        last_active: new Date(now - 3600000 * 9).toISOString(),
      },
      {
        id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3",
        user_id: u3,
        visit_count: 3,
        last_active: new Date(now - 86400000).toISOString(),
      },
    ],
    audit_logs: [
      {
        id: "cccccccc-cccc-4ccc-8ccc-ccccccccccc1",
        action: "BLOCK_USER",
        target_type: "user",
        target_id: u3,
        details: { profile_name: "Blocked Account", email: "spam.user@example.com", reason: "Seeded sample block" },
        created_at: new Date(now - 86400000).toISOString(),
      },
    ],
  };
}

function readLocalStore(): LocalStore {
  try {
    if (fs.existsSync(LOCAL_STORE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(LOCAL_STORE_PATH, "utf8")) as LocalStore;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.posts)) {
        return parsed;
      }
    }
  } catch {}
  const seeded = createInitialSeedStore();
  writeLocalStore(seeded);
  return seeded;
}

function writeLocalStore(store: LocalStore): void {
  try {
    fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(store, null, 2), "utf8");
  } catch (err) {
    console.warn("[LocalStore] Write notice:", err);
  }
}

let cachedSupabase: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  const url = process.env.SUPABASE_URL?.trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY)?.trim();
  return Boolean(url && key && url.startsWith("http"));
}

function getSupabase(): SupabaseClient {
  if (!cachedSupabase) {
    const url = process.env.SUPABASE_URL!.trim().replace(/\/+$/, "");
    const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY)!.trim();
    cachedSupabase = createClient(url, key, { auth: { persistSession: false } });
  }
  return cachedSupabase;
}

export function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    email: user.email,
    profile_name: user.profile_name,
    is_blocked: Boolean(user.is_blocked),
    created_at: user.created_at,
  };
}

export function sanitizeBeadCounts(raw: unknown): BeadCounts {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const result: BeadCounts = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>).slice(0, 40)) {
    const cleanKey = String(key).trim().slice(0, 48);
    const num = Math.max(0, Math.min(10000, Math.round(Number(value) || 0)));
    if (cleanKey && num > 0) {
      result[cleanKey] = num;
    }
  }
  return result;
}

export function sanitizeImageUrl(url: string): string {
  const trimmed = String(url || "").trim();
  if (!trimmed) return "";
  if (/^https:\/\//i.test(trimmed) || /^http:\/\/(localhost|127\.0\.0\.1)/i.test(trimmed)) {
    return trimmed;
  }
  if (/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed.length <= 2_200_000 ? trimmed : "";
  }
  return "";
}

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const cleanEmail = email.trim().toLowerCase();
  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabase()
      .from("users")
      .select("*")
      .ilike("email", cleanEmail)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as UserRecord | null) ?? null;
  }
  const store = readLocalStore();
  return store.users.find((u) => u.email.toLowerCase() === cleanEmail) ?? null;
}

export async function findUserById(id: string): Promise<UserRecord | null> {
  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabase().from("users").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as UserRecord | null) ?? null;
  }
  const store = readLocalStore();
  return store.users.find((u) => u.id === id) ?? null;
}

export async function createUser(input: {
  email: string;
  profile_name: string;
  password_hash: string;
}): Promise<UserRecord> {
  const cleanEmail = input.email.trim().toLowerCase();
  const cleanProfile = input.profile_name.trim().slice(0, 48);
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from("users")
      .insert({
        email: cleanEmail,
        profile_name: cleanProfile,
        password_hash: input.password_hash,
        is_blocked: false,
      })
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to create user");

    await sb.from("user_views").upsert(
      { user_id: data.id, visit_count: 1, last_active: now },
      { onConflict: "user_id" }
    );
    return data as UserRecord;
  }

  const store = readLocalStore();
  if (store.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    throw new Error("EMAIL_EXISTS");
  }
  const user: UserRecord = {
    id: crypto.randomUUID(),
    email: cleanEmail,
    profile_name: cleanProfile,
    password_hash: input.password_hash,
    is_blocked: false,
    created_at: now,
  };
  store.users.unshift(user);
  store.user_views.push({
    id: crypto.randomUUID(),
    user_id: user.id,
    visit_count: 1,
    last_active: now,
  });
  writeLocalStore(store);
  return user;
}

export async function recordUserVisit(userId: string): Promise<UserViewRecord | null> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { data: existing } = await sb
      .from("user_views")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (existing) {
      const { data, error } = await sb
        .from("user_views")
        .update({ visit_count: Number(existing.visit_count || 0) + 1, last_active: now })
        .eq("user_id", userId)
        .select("*")
        .single();
      if (error) return null;
      return data as UserViewRecord;
    }

    const { data, error } = await sb
      .from("user_views")
      .insert({ user_id: userId, visit_count: 1, last_active: now })
      .select("*")
      .single();
    if (error) return null;
    return data as UserViewRecord;
  }

  const store = readLocalStore();
  let view = store.user_views.find((v) => v.user_id === userId);
  if (view) {
    view.visit_count += 1;
    view.last_active = now;
  } else {
    view = { id: crypto.randomUUID(), user_id: userId, visit_count: 1, last_active: now };
    store.user_views.push(view);
  }
  writeLocalStore(store);
  return view;
}

export async function listPublicPosts(viewerUserId: string | null): Promise<PostRecord[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { data: posts, error } = await sb
      .from("posts")
      .select("*, users!inner(profile_name)")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);

    return (posts || [])
      .filter((p) => p.status === "approved" || (viewerUserId && p.user_id === viewerUserId))
      .map((p) => {
        const joinedUser = Array.isArray(p.users) ? p.users[0] : p.users;
        return {
          id: p.id,
          user_id: p.user_id,
          title: p.title,
          image_url: p.image_url,
          bead_counts: sanitizeBeadCounts(p.bead_counts),
          status: p.status as PostStatus,
          created_at: p.created_at,
          profile_name: joinedUser?.profile_name || "Member",
        };
      });
  }

  const store = readLocalStore();
  const userMap = new Map(store.users.map((u) => [u.id, u]));
  return store.posts
    .filter((p) => p.status === "approved" || (viewerUserId && p.user_id === viewerUserId))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((p) => ({
      ...p,
      profile_name: userMap.get(p.user_id)?.profile_name || "Member",
    }));
}

export async function createPost(input: {
  user_id: string;
  title: string;
  image_url: string;
  bead_counts: BeadCounts;
}): Promise<PostRecord> {
  const now = new Date().toISOString();
  const cleanTitle = input.title.trim().slice(0, 120);
  const cleanCounts = sanitizeBeadCounts(input.bead_counts);

  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabase()
      .from("posts")
      .insert({
        user_id: input.user_id,
        title: cleanTitle,
        image_url: input.image_url,
        bead_counts: cleanCounts,
        status: "pending",
      })
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to create post");
    return data as PostRecord;
  }

  const store = readLocalStore();
  const post: PostRecord = {
    id: crypto.randomUUID(),
    user_id: input.user_id,
    title: cleanTitle,
    image_url: input.image_url,
    bead_counts: cleanCounts,
    status: "pending",
    created_at: now,
  };
  store.posts.unshift(post);
  writeLocalStore(store);
  return post;
}

function normalizeSupabaseAdminLogs(rows: Array<Record<string, unknown>>): AuditLogRecord[] {
  return rows.map((row) => {
    const actionType = String(row.action_type || row.action || "DELETE_POST") as AuditLogRecord["action"];
    if (typeof row.target_info === "string") {
      const targetInfo = row.target_info;
      const inferredType: "user" | "post" = actionType.includes("USER") ? "user" : "post";
      const idMatch = targetInfo.match(/[0-9a-f]{8}-[0-9a-f-]{27}/i);
      return {
        id: String(row.id || crypto.randomUUID()),
        action: actionType,
        target_type: inferredType,
        target_id: idMatch ? idMatch[0] : targetInfo.slice(0, 12),
        details: { target_info: targetInfo },
        created_at: String(row.created_at || new Date().toISOString()),
      };
    }
    return {
      id: String(row.id || crypto.randomUUID()),
      action: actionType,
      target_type: (row.target_type === "user" ? "user" : "post") as "user" | "post",
      target_id: String(row.target_id || ""),
      details:
        row.details && typeof row.details === "object"
          ? (row.details as Record<string, unknown>)
          : {},
      created_at: String(row.created_at || new Date().toISOString()),
    };
  });
}

export async function getAdminExplorerData(): Promise<{
  mode: "supabase" | "local_demo";
  users: AdminUserSummary[];
  posts: PostRecord[];
  audit_logs: AuditLogRecord[];
}> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const [usersRes, postsRes, viewsRes, adminLogsRes] = await Promise.all([
      sb.from("users").select("*").order("created_at", { ascending: false }),
      sb.from("posts").select("*").order("created_at", { ascending: false }),
      sb.from("user_views").select("*"),
      sb.from("admin_logs").select("*").order("created_at", { ascending: false }).limit(100),
    ]);

    if (usersRes.error) throw new Error(usersRes.error.message);
    if (postsRes.error) throw new Error(postsRes.error.message);

    let rawLogRows = (adminLogsRes.data || []) as Array<Record<string, unknown>>;
    if (adminLogsRes.error) {
      const fallbackLogsRes = await sb
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      rawLogRows = (fallbackLogsRes.data || []) as Array<Record<string, unknown>>;
    }

    const rawUsers = (usersRes.data || []) as UserRecord[];
    const rawPosts = (postsRes.data || []) as PostRecord[];
    const rawViews = (viewsRes.data || []) as UserViewRecord[];
    const rawLogs = normalizeSupabaseAdminLogs(rawLogRows);

    return buildExplorerPayload("supabase", rawUsers, rawPosts, rawViews, rawLogs);
  }

  const store = readLocalStore();
  return buildExplorerPayload(
    "local_demo",
    store.users,
    store.posts,
    store.user_views,
    store.audit_logs
  );
}

function buildExplorerPayload(
  mode: "supabase" | "local_demo",
  rawUsers: UserRecord[],
  rawPosts: PostRecord[],
  rawViews: UserViewRecord[],
  rawLogs: AuditLogRecord[]
) {
  const viewByUser = new Map(rawViews.map((v) => [v.user_id, v]));
  const userById = new Map(rawUsers.map((u) => [u.id, u]));

  const users: AdminUserSummary[] = rawUsers.map((u) => {
    const userPosts = rawPosts.filter((p) => p.user_id === u.id);
    const v = viewByUser.get(u.id);
    return {
      ...u,
      visit_count: v ? Number(v.visit_count || 0) : 0,
      last_active: v ? v.last_active : null,
      post_count: userPosts.length,
      pending_count: userPosts.filter((p) => p.status === "pending").length,
    };
  });

  const posts: PostRecord[] = rawPosts.map((p) => {
    const author = userById.get(p.user_id);
    return {
      ...p,
      bead_counts: sanitizeBeadCounts(p.bead_counts),
      profile_name: author?.profile_name || "Unknown User",
      user_email: author?.email || "",
    };
  });

  const audit_logs = [...rawLogs].sort((a, b) => b.created_at.localeCompare(a.created_at));
  return { mode, users, posts, audit_logs };
}

function formatTargetInfo(
  target_type: AuditLogRecord["target_type"],
  target_id: string,
  details: Record<string, unknown>
): string {
  const parts = [`${target_type}:${target_id}`];
  if (typeof details.profile_name === "string" && details.profile_name) {
    parts.push(details.profile_name);
  }
  if (typeof details.email === "string" && details.email) {
    parts.push(`(${details.email})`);
  }
  if (typeof details.title === "string" && details.title) {
    parts.push(details.title);
  }
  return parts.join(" ");
}

async function appendAuditLog(
  action: AuditLogRecord["action"],
  target_type: AuditLogRecord["target_type"],
  target_id: string,
  details: Record<string, unknown>
): Promise<void> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { error } = await sb.from("admin_logs").insert({
      action_type: action,
      target_info: formatTargetInfo(target_type, target_id, details),
    });
    if (error) {
      await sb.from("audit_logs").insert({
        action,
        target_type,
        target_id,
        details,
      });
    }
    return;
  }
  const store = readLocalStore();
  store.audit_logs.unshift({
    id: crypto.randomUUID(),
    action,
    target_type,
    target_id,
    details,
    created_at: new Date().toISOString(),
  });
  writeLocalStore(store);
}

export async function setUserBlockedStatus(userId: string, isBlocked: boolean): Promise<UserRecord | null> {
  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabase()
      .from("users")
      .update({ is_blocked: isBlocked })
      .eq("id", userId)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;
    await appendAuditLog(isBlocked ? "BLOCK_USER" : "UNBLOCK_USER", "user", userId, {
      profile_name: data.profile_name,
      email: data.email,
    });
    return data as UserRecord;
  }

  const store = readLocalStore();
  const user = store.users.find((u) => u.id === userId);
  if (!user) return null;
  user.is_blocked = isBlocked;
  writeLocalStore(store);
  await appendAuditLog(isBlocked ? "BLOCK_USER" : "UNBLOCK_USER", "user", userId, {
    profile_name: user.profile_name,
    email: user.email,
  });
  return user;
}

export async function updatePostStatus(postId: string, status: PostStatus): Promise<PostRecord | null> {
  const action: AuditLogRecord["action"] = status === "approved" ? "APPROVE_POST" : "REJECT_POST";
  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabase()
      .from("posts")
      .update({ status })
      .eq("id", postId)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;
    await appendAuditLog(action, "post", postId, { title: data.title, status });
    return data as PostRecord;
  }

  const store = readLocalStore();
  const post = store.posts.find((p) => p.id === postId);
  if (!post) return null;
  post.status = status;
  writeLocalStore(store);
  await appendAuditLog(action, "post", postId, { title: post.title, status });
  return post;
}

export async function deletePostById(postId: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { data: existing } = await sb.from("posts").select("id,title").eq("id", postId).maybeSingle();
    if (!existing) return false;
    const { error } = await sb.from("posts").delete().eq("id", postId);
    if (error) throw new Error(error.message);
    await appendAuditLog("DELETE_POST", "post", postId, { title: existing.title });
    return true;
  }

  const store = readLocalStore();
  const idx = store.posts.findIndex((p) => p.id === postId);
  if (idx === -1) return false;
  const [removed] = store.posts.splice(idx, 1);
  writeLocalStore(store);
  await appendAuditLog("DELETE_POST", "post", postId, { title: removed.title });
  return true;
}
