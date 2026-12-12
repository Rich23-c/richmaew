import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  buildCookieOptions,
  isAdminAuthenticated,
  isRequestHttps,
  signSessionToken,
  verifyAdminPassword,
} from "@/lib/auth";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json(
    { success: true, authenticated },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const password = String(body?.password || "");
    const check = verifyAdminPassword(password);
    if (!check.ok) {
      return NextResponse.json(
        { success: false, error: check.error || "รหัสผ่านแอดมินไม่ถูกต้อง" },
        { status: 401 }
      );
    }

    const token = signSessionToken("admin-root", "admin");
    const res = NextResponse.json({ success: true, authenticated: true });
    res.cookies.set(ADMIN_COOKIE_NAME, token, buildCookieOptions(60 * 60 * 12, isRequestHttps(req)));
    return res;
  } catch {
    return NextResponse.json({ success: false, error: "คำขอไม่ถูกต้อง" }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const res = NextResponse.json({ success: true, authenticated: false });
  res.cookies.set(ADMIN_COOKIE_NAME, "", buildCookieOptions(0, isRequestHttps(req)));
  return res;
}
