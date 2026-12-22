import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Nunito } from "next/font/google";
import type { ReactNode } from "react";
import { KittyToaster } from "@/components/ui/KittyToast";
import { OfflineBanner } from "@/components/ui/OfflineBanner";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--font-nunito",
  display: "swap",
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
  variable: "--font-be-vietnam-pro",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "KittyBooth — Photobooth Online Dễ Thương",
    template: "%s | KittyBooth",
  },
  description:
    "Chụp ảnh photobooth pastel siêu xinh ngay trên trình duyệt với khung ảnh idol, filter Hàn Quốc, sticker dễ thương và xuất ảnh HD miễn phí.",
  applicationName: "KittyBooth",
  openGraph: {
    title: "KittyBooth — Photobooth Online Dễ Thương",
    description:
      "Chụp ảnh photobooth pastel siêu xinh với khung ảnh idol, filter Hàn Quốc và xuất ảnh HD cực nhanh.",
    locale: "vi_VN",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fffaf0",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="vi"
      className={`${nunito.variable} ${beVietnamPro.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh bg-[var(--kb-paper)] text-[var(--kb-ink)] antialiased">
        <OfflineBanner />
        {children}
        <KittyToaster />
      </body>
    </html>
  );
}
