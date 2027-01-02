import type {
  BasicFrameBackground,
  ColorFilterId,
  DateStampConfig,
  SlotTransform,
  StickerLayer,
  StudioStep,
  TextLayer,
} from "./editor-types";
import type { ShotFaceArConfig } from "./face-ar-types";
import type {
  CaptureFlowMode,
  CaptureLayoutPresetId,
  ShotSource,
  StudioFrame,
  StudioShot,
} from "./studio-types";

export const STUDIO_DRAFT_DB_NAME = "kittybooth_draft";
export const STUDIO_DRAFT_DB_VERSION = 1;
export const STUDIO_DRAFT_STORE_NAME = "drafts";
export const STUDIO_DRAFT_KEY = "active";
export const STUDIO_DRAFT_TTL_MS = 24 * 60 * 60 * 1000;

export interface PersistedDraftShot {
  readonly id: string;
  readonly slotIndex: number;
  readonly source: ShotSource;
  readonly blob: Blob;
  readonly previewBlob?: Blob;
  readonly width: number;
  readonly height: number;
  readonly mirrored: boolean;
  readonly createdAt: number;
  readonly faceAr?: ShotFaceArConfig;
}

export interface PersistedDraftEditorState {
  readonly slotAssignments: Record<number, string>;
  readonly slotTransforms: Record<number, SlotTransform>;
  readonly basicBg: BasicFrameBackground;
  readonly activeFilterId: ColorFilterId;
  readonly filterIntensity: number;
  readonly textLayers: readonly TextLayer[];
  readonly stickerLayers: readonly StickerLayer[];
  readonly dateStamp: DateStampConfig;
  readonly nextZIndex: number;
}

export interface StudioDraftRecord {
  readonly id: typeof STUDIO_DRAFT_KEY;
  readonly updatedAt: number;
  readonly studioStep: StudioStep;
  readonly flowMode: CaptureFlowMode;
  readonly layoutPreset: CaptureLayoutPresetId;
  readonly shootExtra: boolean;
  readonly extraShotBonus: number;
  readonly activeFrame: StudioFrame | null;
  readonly shots: readonly PersistedDraftShot[];
  readonly editor: PersistedDraftEditorState;
}

export function serializeDraftShots(
  shots: readonly StudioShot[],
): PersistedDraftShot[] {
  return shots.map((shot) => ({
    id: shot.id,
    slotIndex: shot.slotIndex,
    source: shot.source,
    blob: shot.blob,
    ...(shot.previewBlob ? { previewBlob: shot.previewBlob } : {}),
    width: shot.width,
    height: shot.height,
    mirrored: shot.mirrored,
    createdAt: shot.createdAt,
    ...(shot.faceAr ? { faceAr: shot.faceAr } : {}),
  }));
}

export function hydrateDraftShots(
  shots: readonly PersistedDraftShot[],
): StudioShot[] {
  return shots
    .filter((shot) => shot.blob instanceof Blob && shot.blob.size > 0)
    .map((shot) => ({
      id: shot.id,
      slotIndex: shot.slotIndex,
      source: shot.source,
      blob: shot.blob,
      objectUrl: URL.createObjectURL(shot.blob),
      ...(shot.previewBlob instanceof Blob && shot.previewBlob.size > 0
        ? {
            previewBlob: shot.previewBlob,
            previewObjectUrl: URL.createObjectURL(shot.previewBlob),
          }
        : {}),
      width: shot.width,
      height: shot.height,
      mirrored: shot.mirrored,
      createdAt: shot.createdAt,
      ...(shot.faceAr ? { faceAr: shot.faceAr } : {}),
    }))
    .sort((a, b) => a.slotIndex - b.slotIndex);
}

export function isDraftExpired(
  updatedAt: number,
  now = Date.now(),
  ttlMs = STUDIO_DRAFT_TTL_MS,
): boolean {
  if (!Number.isFinite(updatedAt)) return true;
  return now - updatedAt > ttlMs;
}

function isIndexedDbSupported(): boolean {
  return typeof indexedDB !== "undefined";
}

function openDraftDb(): Promise<IDBDatabase> {
  if (!isIndexedDbSupported()) {
    return Promise.reject(new Error("IndexedDB unavailable"));
  }
  return new Promise((resolve, reject) => {
    let request: IDBOpenDBRequest;
    try {
      request = indexedDB.open(STUDIO_DRAFT_DB_NAME, STUDIO_DRAFT_DB_VERSION);
    } catch (err) {
      reject(err);
      return;
    }

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STUDIO_DRAFT_STORE_NAME)) {
        db.createObjectStore(STUDIO_DRAFT_STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("Draft DB blocked"));
  });
}

async function runDraftOp<T>(
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDraftDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      let settled = false;
      let result: T;

      const fail = (err: unknown) => {
        if (settled) return;
        settled = true;
        reject(err);
      };

      try {
        const tx = db.transaction(STUDIO_DRAFT_STORE_NAME, mode);
        const store = tx.objectStore(STUDIO_DRAFT_STORE_NAME);
        const req = fn(store);
        req.onsuccess = () => {
          result = req.result;
        };
        req.onerror = () => fail(req.error);
        tx.onerror = () => fail(tx.error ?? req.error);
        tx.onabort = () => fail(tx.error ?? req.error ?? new Error("Aborted"));
        tx.oncomplete = () => {
          if (settled) return;
          settled = true;
          resolve(result);
        };
      } catch (err) {
        fail(err);
      }
    });
  } finally {
    db.close();
  }
}

export async function saveStudioDraft(
  record: StudioDraftRecord,
): Promise<void> {
  try {
    await runDraftOp("readwrite", (store) => store.put(record));
  } catch {
    // Fail-soft: quota or incognito restrictions must never break Studio
  }
}

export async function loadStudioDraft(): Promise<StudioDraftRecord | null> {
  try {
    const found = await runDraftOp<StudioDraftRecord | undefined>(
      "readonly",
      (store) => store.get(STUDIO_DRAFT_KEY),
    );
    if (!found || !Array.isArray(found.shots) || found.shots.length === 0) {
      return null;
    }
    if (isDraftExpired(found.updatedAt)) {
      await clearStudioDraft();
      return null;
    }
    return found;
  } catch {
    return null;
  }
}

export async function clearStudioDraft(): Promise<void> {
  try {
    await runDraftOp("readwrite", (store) => store.delete(STUDIO_DRAFT_KEY));
  } catch {
    // Ignore storage errors
  }
}
