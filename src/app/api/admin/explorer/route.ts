import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAdminExplorerData } from "@/lib/db";

export async function GET() {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    const data = await getAdminExplorerData();
    return NextResponse.json(
      { success: true, ...data },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err) {
    console.error("[Admin Explorer GET Error]", err);
    return NextResponse.json(
      { success: false, error: "ไม่สามารถโหลดข้อมูลระบบจัดการได้" },
      { status: 500 }
    );
  }
}
