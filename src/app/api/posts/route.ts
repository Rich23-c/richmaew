import { NextRequest, NextResponse } from "next/server";
import { getMemberSessionUserId } from "@/lib/auth";
import {
  createPost,
  findUserById,
  listPublicPosts,
  sanitizeBeadCounts,
  sanitizeImageUrl,
} from "@/lib/db";

export async function GET() {
  try {
    const viewerUserId = await getMemberSessionUserId();
    const posts = await listPublicPosts(viewerUserId);
    return NextResponse.json(
      { success: true, posts },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err) {
    console.error("[Posts GET Error]", err);
    return NextResponse.json(
      { success: false, error: "ไม่สามารถโหลดรายการแพทเทิร์นได้" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await getMemberSessionUserId();
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "กรุณาเข้าสู่ระบบก่อนโพสต์แพทเทิร์น" },
        { status: 401 }
      );
    }

    const user = await findUserById(userId);
    if (!user) {
      return NextResponse.json({ success: false, error: "ไม่พบบัญชีผู้ใช้" }, { status: 401 });
    }
    if (user.is_blocked) {
      return NextResponse.json(
        { success: false, error: "บัญชีของคุณถูกระงับสิทธิ์การโพสต์" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const title = String(body?.title || "").trim();
    const imageUrl = sanitizeImageUrl(String(body?.image_url || ""));
    const beadCounts = sanitizeBeadCounts(body?.bead_counts);

    if (title.length < 2 || title.length > 120) {
      return NextResponse.json(
        { success: false, error: "กรุณากรอกชื่อผลงานความยาว 2–120 ตัวอักษร" },
        { status: 400 }
      );
    }
    if (!imageUrl) {
      return NextResponse.json(
        { success: false, error: "กรุณาอัปโหลดรูปภาพหรือระบุ URL รูปภาพที่ถูกต้อง" },
        { status: 400 }
      );
    }

    const post = await createPost({
      user_id: user.id,
      title,
      image_url: imageUrl,
      bead_counts: beadCounts,
    });

    return NextResponse.json(
      {
        success: true,
        post: { ...post, profile_name: user.profile_name },
        message: "ส่งผลงานเรียบร้อยแล้ว รอแอดมินตรวจสอบอนุมัติก่อนแสดงในหน้าหลัก",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Posts POST Error]", err);
    return NextResponse.json(
      { success: false, error: "ไม่สามารถบันทึกโพสต์ได้ในขณะนี้" },
      { status: 500 }
    );
  }
}
