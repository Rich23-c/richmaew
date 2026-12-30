import type { Metadata } from "next";
import {
  IBM_Plex_Sans_Thai,
  JetBrains_Mono,
  Kanit,
  Noto_Sans_Thai,
  Prompt,
} from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";

const ibmPlexSansThai = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex",
  display: "swap",
});

const notoSansThai = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-thai",
  display: "swap",
});

const prompt = Prompt({
  subsets: ["thai", "latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-prompt",
  display: "swap",
});

const kanit = Kanit({
  subsets: ["thai", "latin"],
  weight: ["500", "600", "700"],
  variable: "--font-kanit",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RICH SHOP — ขั้นตอนการทำเม็ดบีดรีดร้อน 6 ขั้นตอน",
  description:
    "คู่มือสอนทำเม็ดบีดรีดร้อน (Iron-on Perler / Hama Beads) ทั้ง 6 ขั้นตอนแบบการ์ดโค้ง 3 มิติ พร้อมโมเดล 3D โดย RICH SHOP",
};

const THEME_INIT_SCRIPT = `(function(){try{var v={"minimal-light":1,"minimal-dark":1,"christmas":1,"newyear":1};var q=new URLSearchParams(window.location.search).get("theme");var s=window.localStorage.getItem("richshop_editorial_theme_v1");var t=(q&&Object.prototype.hasOwnProperty.call(v,q))?q:(s&&Object.prototype.hasOwnProperty.call(v,s))?s:"minimal-light";document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html
      lang="th"
      data-theme="minimal-light"
      suppressHydrationWarning
      className={`${ibmPlexSansThai.variable} ${notoSansThai.variable} ${prompt.variable} ${kanit.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script nonce={nonce}>{THEME_INIT_SCRIPT}</script>
      </head>
      <body className="min-h-screen overflow-x-hidden bg-[var(--bg-page)] text-[var(--text-primary)] antialiased">
        {children}
      </body>
    </html>
  );
}
