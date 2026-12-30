import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RICH SHOP — ขั้นตอนการทำเม็ดบีดรีดร้อน 6 ขั้นตอน",
  description:
    "คู่มือสอนทำเม็ดบีดรีดร้อน (Iron-on Perler / Hama Beads) ทั้ง 6 ขั้นตอนแบบการ์ดโค้ง 3 มิติ พร้อมโมเดล 3D โดย RICH SHOP",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" data-theme="minimal-light">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&family=Kanit:wght@500;600;700&family=Noto+Sans+Thai:wght@400;500;600;700&family=Prompt:wght@500;600;700;800&display=swap"
        />
      </head>
      <body className="min-h-screen overflow-x-hidden bg-[var(--bg-page)] text-[var(--text-primary)] antialiased">
        {children}
      </body>
    </html>
  );
}
