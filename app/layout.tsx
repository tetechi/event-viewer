import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "イベントビューア",
  description: "アート・音楽イベントを快適に閲覧・管理するアプリ",
  manifest: "/manifest.json",
  // iOS Safari向けPWA設定
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "イベント",
  },
  // Chrome（Android/PC）向け: manifest.jsonで対応
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f9fafb" },
    { media: "(prefers-color-scheme: dark)", color: "#111827" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <head>
        <link rel="apple-touch-icon" href="/icon-192.png" />
      </head>
      <body className="antialiased">
        <div className="max-w-[430px] mx-auto min-h-screen">
          {children}
        </div>
      </body>
    </html>
  );
}
