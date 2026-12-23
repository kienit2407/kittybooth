import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { KittyToaster } from "@/components/ui/KittyToast";
import { OfflineBanner } from "@/components/ui/OfflineBanner";
import { AppUpdateHost } from "@/features/updates/components/AppUpdateHost";
import "./globals.css";

const baloo2 = localFont({
  src: [
    { path: "./fonts/baloo-2-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/baloo-2-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/baloo-2-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/baloo-2-800.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-baloo-2",
  display: "swap",
});

const plusJakartaSans = localFont({
  src: [
    { path: "./fonts/plus-jakarta-sans-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/plus-jakarta-sans-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/plus-jakarta-sans-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/plus-jakarta-sans-800.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-plus-jakarta",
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
  themeColor: "#faf6ee",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="vi"
      data-cursor="kitty"
      data-scroll-behavior="smooth"
      className={`${baloo2.variable} ${plusJakartaSans.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh bg-[var(--kb-paper)] text-[var(--kb-ink)] antialiased">
        <OfflineBanner />
        {children}
        <AppUpdateHost />
        <KittyToaster />
      </body>
    </html>
  );
}
