import type { StudioFrame } from "./studio-types";

export type StudioStep = "capture" | "editor";

export type EditorToolTab =
  | "frame"
  | "slots"
  | "filter"
  | "effect"
  | "accessory"
  | "text"
  | "sticker"
  | "date";

export interface SlotTransform {
  /** Normalized horizontal pan offset (-1..1 relative to available overflow) */
  readonly panX: number;
  /** Normalized vertical pan offset (-1..1 relative to available overflow) */
  readonly panY: number;
  /** Zoom multiplier (1.0 .. 2.6) */
  readonly zoom: number;
  /** Photo rotation in degrees (-45 .. 45) inside the clipped slot */
  readonly rotation: number;
}

export const DEFAULT_SLOT_TRANSFORM: SlotTransform = {
  panX: 0,
  panY: 0,
  zoom: 1,
  rotation: 0,
};

export const MIN_SLOT_ZOOM = 1;
export const MAX_SLOT_ZOOM = 2.6;
export const MIN_SLOT_ROTATION = -45;
export const MAX_SLOT_ROTATION = 45;

export function clampSlotTransform(
  transform: Partial<SlotTransform>,
): SlotTransform {
  const zoom = Number.isFinite(transform.zoom)
    ? Math.max(MIN_SLOT_ZOOM, Math.min(MAX_SLOT_ZOOM, transform.zoom!))
    : 1;
  const panX = Number.isFinite(transform.panX)
    ? Math.max(-1, Math.min(1, transform.panX!))
    : 0;
  const panY = Number.isFinite(transform.panY)
    ? Math.max(-1, Math.min(1, transform.panY!))
    : 0;
  const rotation = Number.isFinite(transform.rotation)
    ? Math.max(
        MIN_SLOT_ROTATION,
        Math.min(MAX_SLOT_ROTATION, Math.round(transform.rotation!)),
      )
    : 0;
  return { panX, panY, zoom, rotation };
}

export type BasicPatternId = "none" | "dots" | "gingham" | "stripes" | "hearts";

export interface BasicFrameBackground {
  readonly enabled: boolean;
  readonly color: string;
  readonly pattern: BasicPatternId;
  readonly patternColor: string;
}

export interface BasicBgPreset {
  readonly id: string;
  readonly label: string;
  readonly color: string;
  readonly patternColor: string;
}

export const BASIC_BG_PRESETS: readonly BasicBgPreset[] = [
  { id: "cream", label: "Kem ấm", color: "#FFF8EB", patternColor: "#F2DEC0" },
  { id: "strawberry", label: "Hồng dâu", color: "#FFE3E8", patternColor: "#F6B7C3" },
  { id: "peach", label: "Đào sữa", color: "#FFEADB", patternColor: "#F7C5A5" },
  { id: "butter", label: "Vàng bơ", color: "#FFF4C7", patternColor: "#F1D47A" },
  { id: "mint", label: "Xanh mint", color: "#DEF3E8", patternColor: "#A9D9C1" },
  { id: "sky", label: "Xanh mây", color: "#E2EEFD", patternColor: "#B3CEF5" },
  { id: "lavender", label: "Tím pastel", color: "#EFE8FD", patternColor: "#CABBF4" },
  { id: "cocoa", label: "Nâu cacao", color: "#3B2D28", patternColor: "#54413A" },
  { id: "white", label: "Trắng sữa", color: "#FFFFFF", patternColor: "#EAE3D7" },
] as const;

export const DEFAULT_BASIC_BG: BasicFrameBackground = {
  enabled: false,
  color: "#FFF8EB",
  pattern: "none",
  patternColor: "#F2DEC0",
};

export function isBasicFrameCategory(frame: StudioFrame | null): boolean {
  if (!frame) return false;
  const slug = frame.category.slug.trim().toLowerCase();
  const name = frame.category.name.trim().toLowerCase();
  return slug === "basic" || slug.startsWith("basic-") || name === "basic";
}

export type ColorFilterId =
  | "original"
  | "pastel-peach"
  | "milk-tea"
  | "fuji-film"
  | "vintage-90s"
  | "cool-tone"
  | "rosy-glow"
  | "creamy-latte"
  | "seoul-clean"
  | "sakura-soft"
  | "kodak-gold"
  | "matcha-mist"
  | "butter-cream"
  | "classic-bw";

export type EditorFontId =
  | "be-vietnam-pro"
  | "baloo-2"
  | "quicksand"
  | "mali"
  | "coiny"
  | "sriracha"
  | "dancing-script"
  | "pacifico"
  | "charm"
  | "pattaya"
  | "patrick-hand"
  | "pangolin"
  | "amatic-sc"
  | "playfair-display"
  | "fraunces"
  | "vt323"
  | "bangers"
  | "bungee"
  | "chakra-petch"
  | "jetbrains-mono"
  | "itim"
  | "comfortaa"
  | "lobster"
  | "great-vibes"
  | "mitr"
  | "paytone-one"
  | "oswald"
  | "lora"
  | "merriweather"
  | "space-grotesk"
  | "readex-pro"
  | "bungee-shade";

export interface EditorFontOption {
  readonly id: EditorFontId;
  readonly label: string;
  readonly cssVar: string;
  readonly fallbackFamily: string;
  readonly weight: number;
  readonly sample: string;
}

export const EDITOR_FONT_OPTIONS: readonly EditorFontOption[] = [
  {
    id: "be-vietnam-pro",
    label: "Be Vietnam Pro",
    cssVar: "--font-be-vietnam-pro",
    fallbackFamily: "sans-serif",
    weight: 700,
    sample: "Xinh xắn",
  },
  {
    id: "baloo-2",
    label: "Baloo 2",
    cssVar: "--font-baloo-2",
    fallbackFamily: "sans-serif",
    weight: 700,
    sample: "Mũm mĩm",
  },
  {
    id: "quicksand",
    label: "Quicksand",
    cssVar: "--font-quicksand",
    fallbackFamily: "sans-serif",
    weight: 700,
    sample: "Dễ thương",
  },
  {
    id: "mali",
    label: "Mali",
    cssVar: "--font-mali",
    fallbackFamily: "cursive",
    weight: 600,
    sample: "Bầu bĩnh",
  },
  {
    id: "coiny",
    label: "Coiny",
    cssVar: "--font-coiny",
    fallbackFamily: "sans-serif",
    weight: 400,
    sample: "Bong bóng",
  },
  {
    id: "sriracha",
    label: "Sriracha",
    cssVar: "--font-sriracha",
    fallbackFamily: "cursive",
    weight: 400,
    sample: "Tươi tắn",
  },
  {
    id: "dancing-script",
    label: "Dancing Script",
    cssVar: "--font-dancing-script",
    fallbackFamily: "cursive",
    weight: 700,
    sample: "Kỷ niệm",
  },
  {
    id: "pacifico",
    label: "Pacifico",
    cssVar: "--font-pacifico",
    fallbackFamily: "cursive",
    weight: 400,
    sample: "Ngọt ngào",
  },
  {
    id: "charm",
    label: "Charm",
    cssVar: "--font-charm",
    fallbackFamily: "cursive",
    weight: 700,
    sample: "Dịu dàng",
  },
  {
    id: "pattaya",
    label: "Pattaya",
    cssVar: "--font-pattaya",
    fallbackFamily: "cursive",
    weight: 400,
    sample: "Mềm mại",
  },
  {
    id: "patrick-hand",
    label: "Patrick Hand",
    cssVar: "--font-patrick-hand",
    fallbackFamily: "cursive",
    weight: 400,
    sample: "Ghi chú",
  },
  {
    id: "pangolin",
    label: "Pangolin",
    cssVar: "--font-pangolin",
    fallbackFamily: "cursive",
    weight: 400,
    sample: "Nhật ký",
  },
  {
    id: "amatic-sc",
    label: "Amatic SC",
    cssVar: "--font-amatic-sc",
    fallbackFamily: "cursive",
    weight: 700,
    sample: "INDIE XINH",
  },
  {
    id: "playfair-display",
    label: "Playfair Display",
    cssVar: "--font-playfair-display",
    fallbackFamily: "serif",
    weight: 700,
    sample: "Thanh lịch",
  },
  {
    id: "fraunces",
    label: "Fraunces",
    cssVar: "--font-fraunces",
    fallbackFamily: "serif",
    weight: 700,
    sample: "Tạp chí",
  },
  {
    id: "vt323",
    label: "VT323",
    cssVar: "--font-vt323",
    fallbackFamily: "monospace",
    weight: 400,
    sample: "RETRO 90S",
  },
  {
    id: "bangers",
    label: "Bangers",
    cssVar: "--font-bangers",
    fallbackFamily: "sans-serif",
    weight: 400,
    sample: "SIÊU CHẤT!",
  },
  {
    id: "bungee",
    label: "Bungee",
    cssVar: "--font-bungee",
    fallbackFamily: "sans-serif",
    weight: 400,
    sample: "POSTER Y2K",
  },
  {
    id: "chakra-petch",
    label: "Chakra Petch",
    cssVar: "--font-chakra-petch",
    fallbackFamily: "sans-serif",
    weight: 700,
    sample: "CYBER CUTE",
  },
  {
    id: "jetbrains-mono",
    label: "JetBrains Mono",
    cssVar: "--font-jetbrains-mono",
    fallbackFamily: "monospace",
    weight: 700,
    sample: "FILM 2026",
  },
  {
    id: "itim",
    label: "Itim",
    cssVar: "--font-itim",
    fallbackFamily: "cursive",
    weight: 400,
    sample: "Nét cọ mềm",
  },
  {
    id: "comfortaa",
    label: "Comfortaa",
    cssVar: "--font-comfortaa",
    fallbackFamily: "sans-serif",
    weight: 700,
    sample: "Tròn kawaii",
  },
  {
    id: "lobster",
    label: "Lobster",
    cssVar: "--font-lobster",
    fallbackFamily: "cursive",
    weight: 400,
    sample: "Cổ điển",
  },
  {
    id: "great-vibes",
    label: "Great Vibes",
    cssVar: "--font-great-vibes",
    fallbackFamily: "cursive",
    weight: 400,
    sample: "Chữ ký",
  },
  {
    id: "mitr",
    label: "Mitr",
    cssVar: "--font-mitr",
    fallbackFamily: "sans-serif",
    weight: 600,
    sample: "Dịu ngọt",
  },
  {
    id: "paytone-one",
    label: "Paytone One",
    cssVar: "--font-paytone-one",
    fallbackFamily: "sans-serif",
    weight: 400,
    sample: "Đậm béo",
  },
  {
    id: "oswald",
    label: "Oswald",
    cssVar: "--font-oswald",
    fallbackFamily: "sans-serif",
    weight: 700,
    sample: "BÌA POSTER",
  },
  {
    id: "lora",
    label: "Lora",
    cssVar: "--font-lora",
    fallbackFamily: "serif",
    weight: 700,
    sample: "Thơ mộng",
  },
  {
    id: "merriweather",
    label: "Merriweather",
    cssVar: "--font-merriweather",
    fallbackFamily: "serif",
    weight: 700,
    sample: "Sách ảnh",
  },
  {
    id: "space-grotesk",
    label: "Space Grotesk",
    cssVar: "--font-space-grotesk",
    fallbackFamily: "sans-serif",
    weight: 700,
    sample: "Hiện đại",
  },
  {
    id: "readex-pro",
    label: "Readex Pro",
    cssVar: "--font-readex-pro",
    fallbackFamily: "sans-serif",
    weight: 700,
    sample: "Gọn gàng",
  },
  {
    id: "bungee-shade",
    label: "Bungee Shade",
    cssVar: "--font-bungee-shade",
    fallbackFamily: "sans-serif",
    weight: 400,
    sample: "3D Y2K",
  },
] as const;

export interface TextLayer {
  readonly id: string;
  readonly text: string;
  readonly fontId: EditorFontId;
  readonly color: string;
  readonly bgColor: string | null;
  /** Normalized 0..1 center X on frame canvas */
  readonly x: number;
  /** Normalized 0..1 center Y on frame canvas */
  readonly y: number;
  /** Scale multiplier (0.5 .. 2.8) */
  readonly scale: number;
  /** Degrees clockwise (-180 .. 180) */
  readonly rotation: number;
  readonly zIndex: number;
}

export interface StickerCatalogItem {
  readonly id: number;
  readonly name: string;
  readonly category: string;
  readonly imageUrl: string;
  readonly sortOrder: number;
}

export interface StickerLayer {
  readonly id: string;
  readonly stickerId: number;
  readonly name: string;
  readonly imageUrl: string;
  /** Normalized 0..1 center X on frame canvas */
  readonly x: number;
  /** Normalized 0..1 center Y on frame canvas */
  readonly y: number;
  /** Scale multiplier (0.4 .. 2.8) */
  readonly scale: number;
  /** Degrees clockwise (-180 .. 180) */
  readonly rotation: number;
  readonly zIndex: number;
}

export type DateStampCorner =
  | "bottom-right"
  | "bottom-left"
  | "top-right"
  | "top-left";

export type DateStampBackdrop = "pill" | "outline" | "none";

export interface DateStampConfig {
  readonly enabled: boolean;
  readonly corner: DateStampCorner;
  readonly color: string;
  readonly dateText: string;
  readonly backdrop?: DateStampBackdrop;
  /** Optional normalized 0..1 center when user drags date stamp on stage */
  readonly customX?: number | null;
  readonly customY?: number | null;
}

export function formatDateStamp(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;
}

export function createDefaultDateStamp(date: Date = new Date()): DateStampConfig {
  return {
    enabled: false,
    corner: "bottom-right",
    color: "#FF8A3D",
    dateText: formatDateStamp(date),
    backdrop: "pill",
    customX: null,
    customY: null,
  };
}

export interface SnapGuide {
  readonly axis: "x" | "y";
  readonly position: number;
  readonly kind: "center" | "safe-margin";
}

export type SelectedEditorTarget =
  | { readonly kind: "slot"; readonly slotIndex: number }
  | { readonly kind: "text"; readonly id: string }
  | { readonly kind: "sticker"; readonly id: string }
  | { readonly kind: "date" }
  | null;
