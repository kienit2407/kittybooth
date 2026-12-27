import { clamp, type StackPose } from "./stack-state";

export interface StackPhotoSpec {
  id: string;
  ratio: number;
}

export function displaySize(ratio: number, width: number, height: number, total: number) {
  const safeRatio = Number.isFinite(ratio) && ratio > 0 ? clamp(ratio, 0.15, 4) : 0.75;
  const cols = Math.min(total, width > 640 ? 5 : 3);
  const rows = Math.ceil(total / cols);
  const boundWidth = Math.min(width / cols * 0.82, 210);
  const boundHeight = Math.min(height / Math.max(2, rows) * 0.8, width > 640 ? 245 : 150);
  const w = Math.min(boundWidth, boundHeight * safeRatio);
  return { w, h: w / safeRatio };
}

export function defaultPose(index: number, total: number, width: number): StackPose {
  const cols = Math.min(total, width > 640 ? 5 : 3);
  const rows = Math.ceil(total / cols);
  const col = index % cols;
  const row = Math.floor(index / cols);
  return {
    x: (col + 0.5) / cols,
    y: (row + 0.5) / Math.max(rows, 2) + (rows === 1 ? 0.13 : 0),
    angle: (((index * 37) % 19) - 9) * Math.PI / 180,
    z: index + 1,
    pin: false,
  };
}

export function boardPosition(pose: StackPose, size: { w: number; h: number }, width: number, height: number) {
  const c = Math.abs(Math.cos(pose.angle)), s = Math.abs(Math.sin(pose.angle));
  const halfW = (size.w * c + size.h * s) / 2 + 3;
  const halfH = (size.w * s + size.h * c) / 2 + 3;
  return { x: clamp(pose.x * width, halfW, width - halfW), y: clamp(pose.y * height, halfH, height - halfH) };
}
