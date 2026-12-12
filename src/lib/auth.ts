import crypto from "crypto";
import { cookies } from "next/headers";

export const MEMBER_COOKIE_NAME = "perler_session";
export const ADMIN_COOKIE_NAME = "perler_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

const globalForSecrets = globalThis as unknown as {
  __perlerSessionSecret?: string;
  __perlerDevAdminPass?: string;
};

function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) return envSecret;

  if (!globalForSecrets.__perlerSessionSecret) {
    if (process.env.NODE_ENV === "production") {
      console.warn(
        "[Security] SESSION_SECRET is missing or short; generated an ephemeral secret for this instance."
      );
    }
    globalForSecrets.__perlerSessionSecret = crypto.randomBytes(32).toString("hex");
  }
  return globalForSecrets.__perlerSessionSecret;
}

function getExpectedAdminPassword(): string | null {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) return envPass;

  if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
    if (!globalForSecrets.__perlerDevAdminPass) {
      globalForSecrets.__perlerDevAdminPass = crypto.randomBytes(6).toString("hex");
      console.warn(
        `\n[Admin Dev Notice] ADMIN_PASSWORD is not set in .env.local. Temporary dev admin password: ${globalForSecrets.__perlerDevAdminPass}\n`
      );
    }
    return globalForSecrets.__perlerDevAdminPass;
  }
  return null;
}

/**
 * Hash a password with a unique 16-byte random salt using Node crypto.scryptSync.
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

/**
 * Constant-time password verification against a stored scrypt$<salt>$<hash> string.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  if (!password || !storedHash) return false;
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hexHash] = parts;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const storedBuf = Buffer.from(hexHash, "hex");
    if (derived.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(derived, storedBuf);
  } catch {
    return false;
  }
}

export function verifyAdminPassword(candidate: string): { ok: boolean; error?: string } {
  const expected = getExpectedAdminPassword();
  if (!expected) {
    return { ok: false, error: "ยังไม่ได้ตั้งค่า ADMIN_PASSWORD ใน Environment Variables" };
  }
  const a = Buffer.from(String(candidate || ""), "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, error: "รหัสผ่านแอดมินไม่ถูกต้อง" };
  }
  return { ok: true };
}

interface TokenPayload {
  sub: string;
  role: "member" | "admin";
  iat: number;
  exp: number;
}

export function signSessionToken(sub: string, role: "member" | "admin"): string {
  const now = Date.now();
  const payload: TokenPayload = {
    sub,
    role,
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getSessionSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined,
  expectedRole: "member" | "admin"
): TokenPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as TokenPayload;
    if (payload.role !== expectedRole || !payload.sub || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function getMemberSessionUserId(): Promise<string | null> {
  const store = await cookies();
  const token = store.get(MEMBER_COOKIE_NAME)?.value;
  const payload = verifySessionToken(token, "member");
  return payload ? payload.sub : null;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  return Boolean(verifySessionToken(token, "admin"));
}

export function isRequestHttps(req?: {
  headers?: { get(name: string): string | null };
  nextUrl?: { protocol?: string };
}): boolean {
  if (process.env.VERCEL === "1") return true;
  if (!req) return false;
  const proto = req.headers?.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  if (proto === "https") return true;
  return req.nextUrl?.protocol === "https:";
}

export function buildCookieOptions(
  maxAgeSeconds = 60 * 60 * 24 * 7,
  secure = process.env.VERCEL === "1"
) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
