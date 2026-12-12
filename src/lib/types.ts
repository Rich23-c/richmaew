export type PostStatus = "pending" | "approved" | "rejected";

export type BeadCounts = Record<string, number>;

export interface UserRecord {
  id: string;
  email: string;
  profile_name: string;
  password_hash: string;
  is_blocked: boolean;
  created_at: string;
}

export interface PublicUser {
  id: string;
  email: string;
  profile_name: string;
  is_blocked: boolean;
  created_at: string;
}

export interface PostRecord {
  id: string;
  user_id: string;
  title: string;
  image_url: string;
  bead_counts: BeadCounts;
  status: PostStatus;
  created_at: string;
  profile_name?: string;
  user_email?: string;
}

export interface UserViewRecord {
  id: string;
  user_id: string;
  visit_count: number;
  last_active: string;
}

export interface AuditLogRecord {
  id: string;
  action: "BLOCK_USER" | "UNBLOCK_USER" | "APPROVE_POST" | "REJECT_POST" | "DELETE_POST";
  target_type: "user" | "post";
  target_id: string;
  details: Record<string, unknown>;
  created_at: string;
}

export interface AdminUserSummary extends UserRecord {
  visit_count: number;
  last_active: string | null;
  post_count: number;
  pending_count: number;
}
