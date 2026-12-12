import { NextRequest, NextResponse } from "next/server";
import {
  buildCookieOptions,
  isRequestHttps,
  MEMBER_COOKIE_NAME,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { findUserByEmail, recordUserVisit, toPublicUser } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "กรุณากรอกอีเมลและรหัสผ่าน" },
        { status: 400 }
      );
    }

    const user = await findUserByEmail(email);
    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json(
        { success: false, error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" },
        { status: 401 }
      );
    }

    if (user.is_blocked) {
      return NextResponse.json(
        { success: false, error: "บัญชีนี้ถูกแอดมินระงับการใช้งานชั่วคราว" },
        { status: 403 }
      );
    }

    await recordUserVisit(user.id);
    const token = signSessionToken(user.id, "member");
    const res = NextResponse.json({ success: true, user: toPublicUser(user) });
    res.cookies.set(MEMBER_COOKIE_NAME, token, buildCookieOptions(undefined, isRequestHttps(req)));
    return res;
  } catch (err) {
    console.error("[Auth Login Error]", err);
    return NextResponse.json(
      { success: false, error: "เกิดข้อผิดพลาดในการเข้าสู่ระบบ" },
      { status: 500 }
    );
  }
}
