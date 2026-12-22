import type { Metadata } from "next";
import { GalleryClientLoader } from "./GalleryClientLoader";

export const metadata: Metadata = {
  title: "Ảnh đã chụp",
  description:
    "Thư viện ảnh và video photobooth lưu trữ 100% riêng tư ngay trên trình duyệt của bạn.",
};

export default function GalleryPage() {
  return <GalleryClientLoader />;
}
