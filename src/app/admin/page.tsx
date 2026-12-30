import type { Metadata } from "next";
import AdminPanelClient from "@/components/admin/AdminPanelClient";

export const metadata: Metadata = {
  title: "Admin Studio — RICH SHOP",
  description: "Apple Minimalist Control Panel สำหรับจัดการธีมเทศกาล แอนิเมชัน และเครื่องมือหน้าเว็บ RICH SHOP",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminPanelClient />;
}
