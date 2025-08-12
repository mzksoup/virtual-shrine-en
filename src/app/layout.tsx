import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";
import {
  StorageProvider,
  StorageInitializer,
} from "@/components/providers/StorageProvider";
import { AudioManager } from "@/components/audio/AudioManager";
import ShrineNavigation from "@/components/navigation/ShrineNavigation";

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "バーチャル神社 en",
  description:
    "日本の伝統的な参拝体験をバーチャル化し、社会貢献への縁を結ぶWebアプリケーション",
  keywords: ["神社", "参拝", "デジタル", "社会貢献", "願い", "絵馬"],
  authors: [{ name: "Virtual Shrine Team" }],
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className={`${notoSansJP.variable} font-sans antialiased`}>
        <StorageProvider>
          <AudioManager>
            <StorageInitializer>
              <ShrineNavigation />
              {children}
            </StorageInitializer>
          </AudioManager>
        </StorageProvider>
      </body>
    </html>
  );
}
