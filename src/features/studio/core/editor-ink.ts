import type { DateStampBackdrop, DateStampCorner } from "./editor-types";
import type { FrameLayoutFilterPreset } from "./studio-types";

// Canvas ink values must remain stable across UI themes.
export const STAMP_COLORS: ReadonlyArray<{ label: string; value: string }> = [
  { label: "Cam phim", value: "#FF8A3D" },
  { label: "Vàng cổ điển", value: "#F6C959" },
  { label: "Trắng kem", value: "#FFFDF7" },
  { label: "Hồng dâu", value: "#EE6C7F" },
  { label: "Mực đậm", value: "#352824" },
];

export const DATE_STAMP_CORNERS: ReadonlyArray<{
  id: DateStampCorner;
  label: string;
}> = [
  { id: "bottom-right", label: "Góc dưới phải" },
  { id: "bottom-left", label: "Góc dưới trái" },
  { id: "top-right", label: "Góc trên phải" },
  { id: "top-left", label: "Góc trên trái" },
];

export const DATE_STAMP_BACKDROPS: ReadonlyArray<{
  id: DateStampBackdrop;
  label: string;
}> = [
  { id: "pill", label: "Nền nổi" },
  { id: "outline", label: "Viền sáng" },
  { id: "none", label: "Chữ trần" },
];

export const FRAME_LAYOUT_CHIPS: ReadonlyArray<{
  id: FrameLayoutFilterPreset;
  label: string;
}> = [
  { id: "all", label: "Tất cả" },
  { id: "1x4", label: "1×4 (4 ô)" },
  { id: "2x2", label: "2×2 (4 ô)" },
  { id: "2x3", label: "2×3 (6 ô)" },
];

const STICKER_CATEGORY_LABELS: Readonly<Record<string, string>> = {
  all: "Tất cả",
  cute: "Dễ thương",
  cats: "Mèo Kitty",
  kitty: "Mèo Kitty",
  sparkle: "Lấp lánh",
  love: "Tim & Yêu",
  retro: "Cổ điển",
  stamp: "Con dấu",
  text: "Lời nhắn",
  ribbon: "Nơ & Ruy-băng",
  food: "Đồ ngọt",
};

export function labelForStickerCategory(cat: string): string {
  return STICKER_CATEGORY_LABELS[cat.toLowerCase()] ?? cat;
}

export const TEXT_COLORS = [
  "#352824",
  "#FFFFFF",
  "#EE6C7F",
  "#D9465B",
  "#F6C959",
  "#4E9A7B",
  "#5B8FD4",
  "#8C74CF",
] as const;

export const PILL_BG_COLORS: ReadonlyArray<{ label: string; value: string | null }> = [
  { label: "Không nền", value: null },
  { label: "Kem bơ", value: "#FFF6D6" },
  { label: "Hồng dâu", value: "#FFE5E9" },
  { label: "Trắng sữa", value: "#FFFFFF" },
  { label: "Mực đậm", value: "#352824" },
  { label: "Xanh mint", value: "#E3F4EC" },
];
