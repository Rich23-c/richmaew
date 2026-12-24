import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PERLER 3D STUDIO — สตูดิโอเม็ดบีดรีดร้อน 3 มิติ (Offline Pattern Studio)",
  description:
    "เว็บแอปพลิเคชัน 3D สำหรับงานเม็ดบีดรีดร้อน Iron-on Perler / Hama Beads ทำงานในเบราว์เซอร์ 100% พร้อม Carousel 6 ขั้นตอน, Image-to-Bead Converter, Pixel Editor และ Local Command Assistant",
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
      <body className="min-h-screen overflow-x-hidden bg-transparent text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
