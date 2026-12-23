import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PERLER AI STUDIO 3D — สตูดิโอเม็ดบีดรีดร้อน 3 มิติ & AI ออกแบบลาย",
  description:
    "เว็บแอปพลิเคชัน 3D สำหรับงานเม็ดบีดรีดร้อน Iron-on Perler / Hama Beads พร้อมเมนูขั้นตอน Carousel 3D, พื้นหลังเทศกาล และ AI แชทบอทออกแบบแพทเทิร์น",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&family=Kanit:wght@500;600;700&family=Noto+Sans+Thai:wght@400;500;600;700&family=Prompt:wght@500;600;700;800&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#FFFDF7] text-slate-900 antialiased">{children}</body>
    </html>
  );
}
