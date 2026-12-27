import { parseStackAlbum, type StackAlbum } from "./stack-album";

export const STACK_LAYOUT_KEY = "kittybooth.stack.positions.v1";
export const STACK_PREFERENCES_KEY = "kittybooth.stack.preferences.v1";
export const STACK_BACKDROPS = ["cork", "gingham", "sky", "lavender", "custom"] as const;
export type StackBackdrop = (typeof STACK_BACKDROPS)[number];

export interface StackPose {
  x: number;
  y: number;
  angle: number;
  z: number;
  pin: boolean;
}
export type StackLayout = Record<string, StackPose>;

export function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function readStackLayout(): StackLayout {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STACK_LAYOUT_KEY) ?? "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const result: StackLayout = Object.create(null);
    for (const [id, pose] of Object.entries(value)) {
      if (pose && typeof pose === "object" &&
        [pose.x, pose.y, pose.angle, pose.z].every(Number.isFinite)) {
        result[id] = {
          x: clamp(pose.x, 0, 1), y: clamp(pose.y, 0, 1),
          angle: Math.atan2(Math.sin(pose.angle), Math.cos(pose.angle)),
          z: clamp(pose.z, 0, 100000), pin: pose.pin === true,
        };
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function writeStackLayout(layout: StackLayout) {
  localStorage.setItem(STACK_LAYOUT_KEY, JSON.stringify(layout));
}

export function cleanStackLayout(layout: StackLayout, ids: readonly string[]): StackLayout {
  const live = new Set(ids);
  return Object.fromEntries(Object.entries(layout).filter(([id]) => live.has(id)));
}

export function readStackBackdrop(): StackBackdrop {
  try {
    const value = localStorage.getItem(STACK_PREFERENCES_KEY);
    return STACK_BACKDROPS.includes(value as StackBackdrop) ? value as StackBackdrop : "cork";
  } catch { return "cork"; }
}

export function writeStackBackdrop(value: StackBackdrop) {
  localStorage.setItem(STACK_PREFERENCES_KEY, value);
}

/** Compact background storage; it never copies gallery captures. */
function openStackDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("kittybooth_stack", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("settings");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error("Kho nền đang bận."));
  });
}

async function backdropTransaction<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>) {
  const db = await openStackDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction("settings", mode);
      const req = run(tx.objectStore("settings"));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = tx.onabort = () => reject(tx.error ?? req.error ?? new Error("Không lưu được nền."));
    });
  } finally { db.close(); }
}

/** The imported photos and curated IDs commit atomically, separate from Gallery. */
export async function readStackAlbum(): Promise<StackAlbum> {
  return parseStackAlbum(await backdropTransaction("readonly", store => store.get("album")));
}

export async function writeStackAlbum(album: StackAlbum) {
  await backdropTransaction("readwrite", store => store.put(album, "album"));
}

export async function readCustomBackdrop(): Promise<Blob | null> {
  const blob = await backdropTransaction("readonly", store => store.get("backdrop"));
  return blob instanceof Blob && blob.type.startsWith("image/") ? blob : null;
}

export async function writeCustomBackdrop(blob: Blob) {
  await backdropTransaction("readwrite", store => store.put(blob, "backdrop"));
}

export async function compressBackdrop(file: File): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp|avif|heic|heif)$/.test(file.type) || file.size > 20 * 1024 * 1024) {
    throw new Error("Chọn ảnh JPG, PNG hoặc WebP dưới 20 MB.");
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const ratio = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * ratio));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * ratio));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Không đọc được ảnh nền.");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(b => b ? resolve(b) : reject(new Error("Không đọc được ảnh nền.")), "image/webp", 0.82));
  } finally { URL.revokeObjectURL(url); }
}
