import { NextRequest, NextResponse } from "next/server";
import {
  buildCookieOptions,
  hashPassword,
  isRequestHttps,
  MEMBER_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";
import { createUser, findUserByEmail, toPublicUser } from "@/lib/db";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const profileName = String(body?.profile_name || "").trim();
    const password = String(body?.password || "");

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ success: false, error: "รูปแบบอีเมลไม่ถูกต้อง" }, { status: 400 });
    }
    if (profileName.length < 2 || profileName.length > 48) {
      return NextResponse.json(
        { success: false, error: "ชื่อโปรไฟล์ต้องยาว 2–48 ตัวอักษร" },
        { status: 400 }
      );
    }
    if (password.length < 6 || password.length > 100) {
      return NextResponse.json(
        { success: false, error: "รหัสผ่านต้องยาวอย่างน้อย 6 ตัวอักษร" },
        { status: 400 }
      );
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { success: false, error: "อีเมลนี้ถูกสมัครใช้งานแล้ว" },
        { status: 409 }
      );
    }

    const user = await createUser({
      email,
      profile_name: profileName,
      password_hash: hashPassword(password),
    });

    const token = signSessionToken(user.id, "member");
    const res = NextResponse.json({ success: true, user: toPublicUser(user) }, { status: 201 });
    res.cookies.set(MEMBER_COOKIE_NAME, token, buildCookieOptions(undefined, isRequestHttps(req)));
    return res;
  } catch (err) {
    console.error("[Auth Register Error]", err);
    return NextResponse.json(
      { success: false, error: "ไม่สามารถสมัครสมาชิกได้ในขณะนี้" },
      { status: 500 }
    );
  }
}
