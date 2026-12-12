import { NextRequest, NextResponse } from "next/server";
import {
  buildCookieOptions,
  getMemberSessionUserId,
  isRequestHttps,
  MEMBER_COOKIE_NAME,
} from "@/lib/auth";
import { findUserById, toPublicUser } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const userId = await getMemberSessionUserId();
    if (!userId) {
      return NextResponse.json({ success: true, user: null });
    }

    const user = await findUserById(userId);
    if (!user || user.is_blocked) {
      const res = NextResponse.json({
        success: true,
        user: null,
        blocked: Boolean(user?.is_blocked),
      });
      res.cookies.set(MEMBER_COOKIE_NAME, "", buildCookieOptions(0, isRequestHttps(req)));
      return res;
    }

    return NextResponse.json({ success: true, user: toPublicUser(user) });
  } catch {
    return NextResponse.json({ success: true, user: null });
  }
}
