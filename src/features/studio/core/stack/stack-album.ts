import type { GalleryCaptureRecord } from "../gallery-db";

export const STACK_BOARD_LIMIT = 12;
export const STACK_IMPORT_PREFIX = "stack-import-";

export interface StackAlbum {
  /** null means show the newest captures until the person customizes their board. */
  readonly selectedIds: readonly string[] | null;
  readonly imports: readonly GalleryCaptureRecord[];
}

export const EMPTY_STACK_ALBUM: StackAlbum = { selectedIds: null, imports: [] };

export function cleanSelection(ids: readonly string[], available: readonly string[]): string[] {
  const allowed = new Set(available);
  return [...new Set(ids)].filter(id => allowed.has(id)).slice(0, STACK_BOARD_LIMIT);
}

export function selectBoardIds(album: StackAlbum, galleryIds: readonly string[]): string[] {
  const available = [...galleryIds, ...album.imports.map(record => record.id)];
  return cleanSelection(album.selectedIds ?? available, available);
}

export function toggleBoardPhoto(ids: readonly string[], id: string): string[] {
  if (ids.includes(id)) return ids.filter(current => current !== id);
  return ids.length < STACK_BOARD_LIMIT ? [...ids, id] : [...ids];
}

export function parseStackAlbum(value: unknown): StackAlbum {
  if (!value || typeof value !== "object") return EMPTY_STACK_ALBUM;
  const candidate = value as Partial<StackAlbum>;
  const imports = Array.isArray(candidate.imports) ? candidate.imports.filter((r): r is GalleryCaptureRecord =>
    Boolean(r && typeof r.id === "string" && r.id.startsWith(STACK_IMPORT_PREFIX) &&
      typeof r.frameName === "string" && typeof r.filename === "string" &&
      Number.isFinite(r.createdAt) && Number.isFinite(r.width) && Number.isFinite(r.height) &&
      r.width > 0 && r.height > 0 && r.imageBlob instanceof Blob && r.thumbnailBlob instanceof Blob)) : [];
  const selectedIds = Array.isArray(candidate.selectedIds)
    ? [...new Set(candidate.selectedIds.filter(id => typeof id === "string"))].slice(0, STACK_BOARD_LIMIT)
    : null;
  return { selectedIds, imports };
}
