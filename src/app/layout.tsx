import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PERLER STUDIO — สอนทำเม็ดบีดรีดร้อน & แกลเลอรีแพทเทิร์น",
  description:
    "คู่มือทำเม็ดบีดรีดร้อนแบบโต้ตอบ สแกนวิเคราะห์ถาดเม็ดบีดด้วย Canvas และพื้นที่แบ่งปันแพทเทิร์นสไตล์ Monochrome Minimal",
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
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Prompt:wght@400;500;600;700&family=Sarabun:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-white text-neutral-950 antialiased">{children}</body>
    </html>
  );
}
