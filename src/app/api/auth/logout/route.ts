import { NextRequest, NextResponse } from "next/server";
import { buildCookieOptions, isRequestHttps, MEMBER_COOKIE_NAME } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const res = NextResponse.json({ success: true });
  res.cookies.set(MEMBER_COOKIE_NAME, "", buildCookieOptions(0, isRequestHttps(req)));
  return res;
}
