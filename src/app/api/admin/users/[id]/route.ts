import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { setUserBlockedStatus } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json();
    if (typeof body?.is_blocked !== "boolean") {
      return NextResponse.json(
        { success: false, error: "กรุณาระบุสถานะ is_blocked เป็น true หรือ false" },
        { status: 400 }
      );
    }

    const updated = await setUserBlockedStatus(id, body.is_blocked);
    if (!updated) {
      return NextResponse.json({ success: false, error: "ไม่พบผู้ใช้งานนี้" }, { status: 404 });
    }

    return NextResponse.json({ success: true, user: updated });
  } catch (err) {
    console.error("[Admin User PATCH Error]", err);
    return NextResponse.json(
      { success: false, error: "ไม่สามารถอัปเดตสถานะผู้ใช้ได้" },
      { status: 500 }
    );
  }
}
