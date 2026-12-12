import { NextResponse } from "next/server";
import { getMemberSessionUserId } from "@/lib/auth";
import { findUserById, recordUserVisit } from "@/lib/db";

export async function POST() {
  try {
    const userId = await getMemberSessionUserId();
    if (!userId) {
      return NextResponse.json({ success: true, tracked: false });
    }
    const user = await findUserById(userId);
    if (!user || user.is_blocked) {
      return NextResponse.json({ success: true, tracked: false });
    }
    const view = await recordUserVisit(user.id);
    return NextResponse.json({ success: true, tracked: true, view });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
