import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { deletePostById, updatePostStatus } from "@/lib/db";
import type { PostStatus } from "@/lib/types";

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
    const status = body?.status as PostStatus;
    if (status !== "approved" && status !== "rejected" && status !== "pending") {
      return NextResponse.json({ success: false, error: "สถานะโพสต์ไม่ถูกต้อง" }, { status: 400 });
    }

    const updated = await updatePostStatus(id, status);
    if (!updated) {
      return NextResponse.json({ success: false, error: "ไม่พบโพสต์นี้" }, { status: 404 });
    }
    return NextResponse.json({ success: true, post: updated });
  } catch (err) {
    console.error("[Admin Post PATCH Error]", err);
    return NextResponse.json(
      { success: false, error: "ไม่สามารถอัปเดตสถานะโพสต์ได้" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const deleted = await deletePostById(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "ไม่พบโพสต์นี้" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[Admin Post DELETE Error]", err);
    return NextResponse.json(
      { success: false, error: "ไม่สามารถลบโพสต์ได้" },
      { status: 500 }
    );
  }
}
