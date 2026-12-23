import type { PoseGuideMode } from "./studio-types";

export const POSE_CATEGORIES = ["solo", "couple", "group", "idol"] as const;
export type PoseCategory = (typeof POSE_CATEGORIES)[number];
export type PoseFilterCategory = "all" | PoseCategory;

export const POSE_CATEGORY_LABELS: Readonly<Record<PoseCategory, string>> = {
  solo: "1 người",
  couple: "Cặp đôi",
  group: "Nhóm bạn",
  idol: "Idol / Trend",
};

export const POSE_FILTER_OPTIONS: readonly {
  readonly id: PoseFilterCategory;
  readonly label: string;
}[] = [
  { id: "all", label: "Tất cả" },
  { id: "solo", label: POSE_CATEGORY_LABELS.solo },
  { id: "couple", label: POSE_CATEGORY_LABELS.couple },
  { id: "group", label: POSE_CATEGORY_LABELS.group },
  { id: "idol", label: POSE_CATEGORY_LABELS.idol },
];

export const POSE_MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const POSE_MAX_BATCH_FILES = 20;

export const POSE_ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
export type PoseAllowedMimeType = (typeof POSE_ALLOWED_MIME_TYPES)[number];

export interface StudioPoseItem {
  readonly id: string;
  readonly title: string;
  readonly category: PoseCategory;
  readonly imageUrl: string;
  readonly sortOrder: number;
}

export const FALLBACK_POSE_CATALOG: readonly StudioPoseItem[] = [
  {
    id: "fallback-solo-1",
    category: "solo",
    title: "Chữ V tươi tắn",
    imageUrl: "/hero-strip-1.webp",
    sortOrder: 1,
  },
  {
    id: "fallback-couple-1",
    category: "couple",
    title: "Cặp đôi thả tim",
    imageUrl: "/hero-strip-2.webp",
    sortOrder: 2,
  },
  {
    id: "fallback-group-1",
    category: "group",
    title: "Nhóm bạn vui nhộn",
    imageUrl: "/hero-strip-3.webp",
    sortOrder: 3,
  },
  {
    id: "fallback-idol-1",
    category: "idol",
    title: "Idol dễ thương",
    imageUrl: "/hero-strip-4.webp",
    sortOrder: 4,
  },
];

export function isPoseCategory(value: unknown): value is PoseCategory {
  return (
    typeof value === "string" &&
    (POSE_CATEGORIES as readonly string[]).includes(value)
  );
}

export function normalizePoseCategory(
  value: unknown,
  fallback: PoseCategory = "solo",
): PoseCategory {
  if (typeof value !== "string") return fallback;
  const lowered = value.trim().toLowerCase();
  return isPoseCategory(lowered) ? lowered : fallback;
}

export function derivePoseTitleFromFilename(filename: string): string {
  const base = filename
    .replace(/^.*[\\/]/, "")
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!base) return "Dáng chụp mẫu";
  const cleaned = base.slice(0, 80);
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function validatePoseUploadFile(file: {
  readonly name: string;
  readonly type: string;
  readonly size: number;
}): { ok: true; mime: PoseAllowedMimeType } | { ok: false; message: string } {
  const normalizedType = file.type.trim().toLowerCase();
  const mime =
    normalizedType === "image/jpg" ? "image/jpeg" : normalizedType;

  if (!(POSE_ALLOWED_MIME_TYPES as readonly string[]).includes(mime)) {
    return {
      ok: false,
      message: `Ảnh "${file.name}" không đúng định dạng JPG, PNG hoặc WebP.`,
    };
  }

  if (!Number.isFinite(file.size) || file.size <= 0) {
    return {
      ok: false,
      message: `Ảnh "${file.name}" bị trống hoặc hỏng.`,
    };
  }

  if (file.size > POSE_MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      message: `Ảnh "${file.name}" vượt quá giới hạn 10 MB.`,
    };
  }

  return { ok: true, mime: mime as PoseAllowedMimeType };
}

export function detectPoseImageFormat(
  bytes: Uint8Array,
): { mime: PoseAllowedMimeType; ext: "jpg" | "png" | "webp" } | null {
  if (bytes.length < 12) return null;
  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mime: "image/png", ext: "png" };
  }
  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mime: "image/webp", ext: "webp" };
  }
  return null;
}

export function buildPoseR2Key(
  filename: string,
  ext: "jpg" | "png" | "webp",
  uniqueToken: string,
): string {
  const slug = filename
    .replace(/^.*[\\/]/, "")
    .replace(/\.[^.]+$/, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const safeSlug = slug || "pose";
  return `poses/${uniqueToken}-${safeSlug}.${ext}`;
}

export interface ResolvedStudioPoses {
  readonly source: "remote" | "fallback";
  readonly allItems: readonly StudioPoseItem[];
  readonly items: readonly StudioPoseItem[];
}

/**
 * Prioritizes 100% live DB/R2 poses whenever available; falls back cleanly to
 * the 4 bundled real-photo samples in `public/hero-strip-1..4.webp` if DB is
 * empty or temporarily unreachable.
 */
export function resolveStudioPoses(
  remotePoses: readonly StudioPoseItem[] | null | undefined,
  mode: PoseGuideMode,
): ResolvedStudioPoses {
  const hasRemote = Boolean(remotePoses && remotePoses.length > 0);
  const pool: readonly StudioPoseItem[] = hasRemote
    ? (remotePoses as readonly StudioPoseItem[])
    : FALLBACK_POSE_CATALOG;

  if (mode === "off") {
    return { source: hasRemote ? "remote" : "fallback", allItems: pool, items: [] };
  }

  if (mode === "all") {
    return { source: hasRemote ? "remote" : "fallback", allItems: pool, items: pool };
  }

  const filtered = pool.filter((item) => item.category === mode);
  return {
    source: hasRemote ? "remote" : "fallback",
    allItems: pool,
    items: filtered.length > 0 ? filtered : pool,
  };
}
