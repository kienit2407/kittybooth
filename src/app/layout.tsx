import type { Metadata, Viewport } from "next";
import { Baloo_2, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { KittyToaster } from "@/components/ui/KittyToast";
import { OfflineBanner } from "@/components/ui/OfflineBanner";
import "./globals.css";

const baloo2 = Baloo_2({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-baloo-2",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800"],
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
        <KittyToaster />
      </body>
    </html>
  );
}
