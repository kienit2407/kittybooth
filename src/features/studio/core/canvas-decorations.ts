import { computeStickerDrawSize, stickerImageSize } from "./sticker-geometry";
import {
  EDITOR_FONT_OPTIONS,
  type BasicFrameBackground,
  type DateStampConfig,
  type EditorFontId,
  type StickerLayer,
  type TextLayer,
} from "./editor-types";

export type FontFamilyResolver = (fontId: EditorFontId) => string;

export function defaultFontFamilyResolver(fontId: EditorFontId): string {
  const option =
    EDITOR_FONT_OPTIONS.find((item) => item.id === fontId) ??
    EDITOR_FONT_OPTIONS[0]!;
  return `"${option.label}", ${option.fallbackFamily}`;
}

export function drawBasicFrameBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bg: BasicFrameBackground,
): void {
  ctx.save();
  ctx.fillStyle = bg.color;
  ctx.fillRect(0, 0, width, height);

  if (bg.pattern === "none") {
    ctx.restore();
    return;
  }

  const unit = Math.max(20, Math.round(Math.min(width, height) * 0.048));
  ctx.fillStyle = bg.patternColor;
  ctx.strokeStyle = bg.patternColor;

  if (bg.pattern === "dots") {
    const radius = Math.max(2.5, unit * 0.14);
    for (let y = unit * 0.5; y < height + unit; y += unit) {
      const rowOffset = Math.floor(y / unit) % 2 === 0 ? 0 : unit * 0.5;
      for (let x = rowOffset; x < width + unit; x += unit) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (bg.pattern === "gingham") {
    ctx.globalAlpha = 0.42;
    const band = unit * 0.55;
    for (let x = 0; x < width; x += unit) {
      ctx.fillRect(x, 0, band, height);
    }
    for (let y = 0; y < height; y += unit) {
      ctx.fillRect(0, y, width, band);
    }
  } else if (bg.pattern === "stripes") {
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = Math.max(3, unit * 0.18);
    const diag = width + height;
    for (let offset = -height; offset < diag; offset += unit) {
      ctx.beginPath();
      ctx.moveTo(offset, 0);
      ctx.lineTo(offset + height, height);
      ctx.stroke();
    }
  } else if (bg.pattern === "hearts") {
    ctx.globalAlpha = 0.6;
    const size = Math.max(5, unit * 0.24);
    for (let y = unit * 0.6; y < height + unit; y += unit * 1.15) {
      const rowOffset = Math.floor(y / (unit * 1.15)) % 2 === 0 ? 0 : unit * 0.55;
      for (let x = rowOffset + unit * 0.4; x < width + unit; x += unit * 1.15) {
        ctx.beginPath();
        ctx.moveTo(x, y + size * 0.55);
        ctx.bezierCurveTo(
          x - size * 1.1,
          y - size * 0.15,
          x - size * 0.65,
          y - size * 0.95,
          x,
          y - size * 0.3,
        );
        ctx.bezierCurveTo(
          x + size * 0.65,
          y - size * 0.95,
          x + size * 1.1,
          y - size * 0.15,
          x,
          y + size * 0.55,
        );
        ctx.fill();
      }
    }
  }

  ctx.restore();
}

function isDarkHexColor(hex: string): boolean {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return false;
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return false;
  return 0.299 * r + 0.587 * g + 0.114 * b < 120;
}

export function drawDateStampLayer(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  dateStamp: DateStampConfig,
): void {
  const text = dateStamp.dateText.trim();
  if (!dateStamp.enabled || !text) return;

  const fontSize = Math.max(14, Math.round(Math.min(width, height) * 0.036));
  const padX = Math.round(width * 0.042);
  const padY = Math.round(height * 0.028);
  const backdrop = dateStamp.backdrop ?? "pill";
  const hasCustomPos =
    typeof dateStamp.customX === "number" &&
    Number.isFinite(dateStamp.customX) &&
    typeof dateStamp.customY === "number" &&
    Number.isFinite(dateStamp.customY);

  ctx.save();
  ctx.font = `700 ${fontSize}px ui-monospace, "Courier New", monospace`;
  const metrics = ctx.measureText(text);
  const pillPadX = Math.round(fontSize * 0.46);
  const pillPadY = Math.round(fontSize * 0.24);
  const boxW = metrics.width + pillPadX * 2;
  const boxH = fontSize * 1.14 + pillPadY * 2;

  let cx: number;
  let cy: number;
  if (hasCustomPos) {
    cx = Math.max(boxW / 2 + 4, Math.min(width - boxW / 2 - 4, dateStamp.customX! * width));
    cy = Math.max(boxH / 2 + 4, Math.min(height - boxH / 2 - 4, dateStamp.customY! * height));
  } else {
    const isRight = dateStamp.corner.endsWith("right");
    const isTop = dateStamp.corner.startsWith("top");
    cx = isRight ? width - padX - boxW / 2 : padX + boxW / 2;
    cy = isTop ? padY + boxH / 2 : height - padY - boxH / 2;
  }

  const darkInk = isDarkHexColor(dateStamp.color);

  if (backdrop === "pill") {
    drawRoundedRectPath(ctx, cx - boxW / 2, cy - boxH / 2, boxW, boxH, boxH * 0.5);
    ctx.fillStyle = darkInk ? "rgba(255, 253, 249, 0.92)" : "rgba(43, 33, 30, 0.78)";
    ctx.fill();
    ctx.lineWidth = Math.max(1.2, fontSize * 0.07);
    ctx.strokeStyle = darkInk ? "rgba(53, 40, 36, 0.24)" : "rgba(255, 253, 249, 0.4)";
    ctx.stroke?.();
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (backdrop === "outline") {
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(3, Math.round(fontSize * 0.22));
    ctx.strokeStyle = darkInk ? "rgba(255, 253, 249, 0.96)" : "rgba(43, 33, 30, 0.92)";
    ctx.strokeText?.(text, cx, cy);
  } else if (backdrop === "none") {
    ctx.shadowColor = darkInk ? "rgba(255, 253, 249, 0.9)" : "rgba(35, 25, 22, 0.72)";
    ctx.shadowBlur = Math.max(3, fontSize * 0.24);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 1;
  }

  ctx.fillStyle = dateStamp.color;
  ctx.fillText(text, cx, cy);
  ctx.restore();
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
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

export function drawTextLayer(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  layer: TextLayer,
  resolveFont: FontFamilyResolver,
): void {
  const text = layer.text.trim();
  if (!text) return;

  const baseSize = Math.max(18, Math.min(width, height) * 0.056);
  const fontSize = Math.round(baseSize * layer.scale);
  const fontOption =
    EDITOR_FONT_OPTIONS.find((item) => item.id === layer.fontId) ??
    EDITOR_FONT_OPTIONS[0]!;

  ctx.save();
  ctx.translate(layer.x * width, layer.y * height);
  ctx.rotate((layer.rotation * Math.PI) / 180);
  ctx.font = `${fontOption.weight} ${fontSize}px ${resolveFont(layer.fontId)}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const metrics = ctx.measureText(text);
  const textW = metrics.width;
  const textH = fontSize * 1.24;

  if (layer.bgColor) {
    const padX = fontSize * 0.45;
    const padY = fontSize * 0.22;
    const boxW = textW + padX * 2;
    const boxH = textH + padY * 2;
    drawRoundedRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, boxH * 0.42);
    ctx.fillStyle = layer.bgColor;
    ctx.fill();
  } else {
    ctx.shadowColor = "rgba(35, 25, 22, 0.24)";
    ctx.shadowBlur = Math.max(2, fontSize * 0.12);
    ctx.shadowOffsetY = 1;
  }

  ctx.fillStyle = layer.color;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

export function drawStickerLayer(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  layer: StickerLayer,
  image: CanvasImageSource | undefined,
): void {
  if (!image) return;
  const source = stickerImageSize(image);
  const size = computeStickerDrawSize(width, height, layer.scale, source.width, source.height);

  ctx.save();
  ctx.translate(layer.x * width, layer.y * height);
  ctx.rotate((layer.rotation * Math.PI) / 180);
  ctx.drawImage(image, -size.width / 2, -size.height / 2, size.width, size.height);
  ctx.restore();
}
