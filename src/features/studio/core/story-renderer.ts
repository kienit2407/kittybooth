import { canvasToBlob, releaseCanvasMemory } from "./export-engine";
import { formatKittyBoothFilename } from "./studio-types";

export const STORY_WIDTH = 1080;
export const STORY_HEIGHT = 1920;

export type StoryBackgroundMode = "pastel" | "blur";

export interface StoryPastelPreset {
  readonly id: string;
  readonly label: string;
  readonly color: string;
  readonly accent: string;
}

export const STORY_PASTEL_PRESETS: readonly StoryPastelPreset[] = [
  { id: "cream", label: "Kem ấm", color: "#FFFAF0", accent: "#F5ECDC" },
  { id: "strawberry", label: "Hồng dâu", color: "#FFE5E9", accent: "#FFD0D8" },
  { id: "peach", label: "Đào sữa", color: "#FFF0E6", accent: "#FFDCC6" },
  { id: "butter", label: "Bơ sữa", color: "#FFF6D6", accent: "#FCE8A6" },
  { id: "mint", label: "Bạc hà", color: "#E3F4EC", accent: "#C6E8D8" },
  { id: "lavender", label: "Tím phấn", color: "#F0EBFC", accent: "#DFD5F8" },
] as const;

export interface StoryStripRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly radius: number;
}

export function computeStoryStripRect(
  stripWidth: number,
  stripHeight: number,
  storyWidth = STORY_WIDTH,
  storyHeight = STORY_HEIGHT,
): StoryStripRect {
  const safeStripW = Math.max(1, stripWidth);
  const safeStripH = Math.max(1, stripHeight);
  const paddingX = Math.round(storyWidth * 0.1);
  const topMargin = Math.round(storyHeight * 0.068);
  const bottomMargin = Math.round(storyHeight * 0.118);

  const maxW = Math.max(1, storyWidth - paddingX * 2);
  const maxH = Math.max(1, storyHeight - topMargin - bottomMargin);
  const scale = Math.min(maxW / safeStripW, maxH / safeStripH);

  const width = Math.round(safeStripW * scale);
  const height = Math.round(safeStripH * scale);
  return {
    x: Math.round((storyWidth - width) / 2),
    y: Math.round(topMargin + (maxH - height) / 2),
    width,
    height,
    radius: Math.round(Math.min(width, height) * 0.025),
  };
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function resolveBrandCanvasFont(): string {
  if (typeof document !== "undefined" && typeof getComputedStyle === "function") {
    const resolved = getComputedStyle(document.documentElement)
      .getPropertyValue("--font-nunito")
      .trim();
    if (resolved) return `${resolved}, system-ui, sans-serif`;
  }
  return 'system-ui, -apple-system, "Segoe UI", sans-serif';
}

function drawKittyBoothStoryMark(
  ctx: CanvasRenderingContext2D,
  storyWidth: number,
  storyHeight: number,
  isBlurBg: boolean,
): void {
  const cx = storyWidth / 2;
  const cy = storyHeight - 104;

  ctx.save();
  drawRoundedRectPath(ctx, cx - 145, cy - 31, 290, 62, 31);
  ctx.fillStyle = isBlurBg ? "rgba(255, 250, 240, 0.88)" : "rgba(255, 254, 250, 0.94)";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(215, 197, 174, 0.85)";
  ctx.stroke();

  const catX = cx - 96;
  const catY = cy + 2;
  ctx.fillStyle = "#EE6C7F";
  ctx.beginPath();
  ctx.arc(catX, catY, 13, 0, Math.PI * 2);
  ctx.fill();

  for (const dir of [-1, 1] as const) {
    ctx.beginPath();
    ctx.moveTo(catX + dir * 11, catY - 5);
    ctx.lineTo(catX + dir * 13, catY - 17);
    ctx.lineTo(catX + dir * 2, catY - 11);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = "#231916";
  ctx.beginPath();
  ctx.arc(catX - 4.5, catY - 1, 1.9, 0, Math.PI * 2);
  ctx.arc(catX + 4.5, catY - 1, 1.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#352824";
  ctx.font = `800 28px ${resolveBrandCanvasFont()}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("KittyBooth", catX + 24, cy + 1);
  ctx.restore();
}

export interface RenderedStoryAsset {
  readonly blob: Blob;
  readonly width: number;
  readonly height: number;
  readonly filename: string;
}

export async function renderStory9x16Canvas(
  source: HTMLCanvasElement | HTMLImageElement,
  options: { mode: StoryBackgroundMode; pastelColor?: string; date?: Date },
): Promise<RenderedStoryAsset> {
  const srcW =
    source instanceof HTMLCanvasElement ? source.width : source.naturalWidth || source.width;
  const srcH =
    source instanceof HTMLCanvasElement ? source.height : source.naturalHeight || source.height;

  const canvas = document.createElement("canvas");
  canvas.width = STORY_WIDTH;
  canvas.height = STORY_HEIGHT;

  try {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Không thể khởi tạo Canvas 2D cho Story 9:16.");

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    if (options.mode === "blur") {
      const coverScale =
        Math.max(STORY_WIDTH / Math.max(1, srcW), STORY_HEIGHT / Math.max(1, srcH)) * 1.18;
      const bgW = srcW * coverScale;
      const bgH = srcH * coverScale;
      ctx.save();
      ctx.filter = "blur(36px) saturate(1.12) brightness(1.03)";
      ctx.drawImage(source, (STORY_WIDTH - bgW) / 2, (STORY_HEIGHT - bgH) / 2, bgW, bgH);
      ctx.restore();

      ctx.fillStyle = "rgba(255, 250, 240, 0.28)";
      ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT);
    } else {
      const preset =
        STORY_PASTEL_PRESETS.find((p) => p.color === options.pastelColor) ??
        STORY_PASTEL_PRESETS[0]!;
      ctx.fillStyle = options.pastelColor ?? preset.color;
      ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT);

      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = preset.accent;
      ctx.beginPath();
      ctx.arc(STORY_WIDTH * 0.14, STORY_HEIGHT * 0.12, 260, 0, Math.PI * 2);
      ctx.arc(STORY_WIDTH * 0.88, STORY_HEIGHT * 0.84, 310, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const rect = computeStoryStripRect(srcW, srcH, STORY_WIDTH, STORY_HEIGHT);

    ctx.save();
    ctx.shadowColor = "rgba(53, 40, 36, 0.26)";
    ctx.shadowBlur = 46;
    ctx.shadowOffsetY = 20;
    drawRoundedRectPath(ctx, rect.x, rect.y, rect.width, rect.height, rect.radius);
    ctx.fillStyle = "#FFFEFA";
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, rect.x, rect.y, rect.width, rect.height, rect.radius);
    ctx.clip();
    ctx.drawImage(source, rect.x, rect.y, rect.width, rect.height);
    ctx.restore();

    drawKittyBoothStoryMark(ctx, STORY_WIDTH, STORY_HEIGHT, options.mode === "blur");

    const blob = await canvasToBlob(canvas, "image/png", 1);
    return {
      blob,
      width: STORY_WIDTH,
      height: STORY_HEIGHT,
      filename: formatKittyBoothFilename("png", options.date),
    };
  } finally {
    releaseCanvasMemory(canvas);
  }
}
