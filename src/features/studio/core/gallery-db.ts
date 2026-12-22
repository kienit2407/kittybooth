export const GALLERY_DB_NAME = "kittybooth_gallery";
export const GALLERY_DB_VERSION = 1;
export const GALLERY_STORE_NAME = "captures";

export interface GalleryCaptureRecord {
  readonly id: string;
  readonly createdAt: number;
  readonly filename: string;
  readonly frameName: string;
  readonly frameId: number | null;
  readonly imageBlob: Blob;
  readonly thumbnailBlob: Blob;
  readonly videoBlob?: Blob;
  readonly videoFilename?: string;
  readonly width: number;
  readonly height: number;
}

export type GalleryErrorCode = "unsupported" | "quota-exceeded" | "blocked" | "unknown";

export class GalleryStorageError extends Error {
  readonly code: GalleryErrorCode;

  constructor(code: GalleryErrorCode, message: string) {
    super(message);
    this.name = "GalleryStorageError";
    this.code = code;
  }
}

export function classifyGalleryError(err: unknown): GalleryStorageError {
  if (err instanceof GalleryStorageError) return err;

  const name = err instanceof Error ? err.name : "";
  const message = err instanceof Error ? err.message : "";

  if (name === "QuotaExceededError" || /quota/i.test(message)) {
    return new GalleryStorageError(
      "quota-exceeded",
      "Bộ nhớ trình duyệt đã đầy. Hãy xóa bớt ảnh cũ trong Ảnh đã chụp rồi thử lại.",
    );
  }

  if (name === "SecurityError" || name === "InvalidStateError" || /private|incognito/i.test(message)) {
    return new GalleryStorageError(
      "blocked",
      "Trình duyệt đang chặn lưu trữ cục bộ (có thể do chế độ ẩn danh). Bạn vẫn có thể tải ảnh trực tiếp về máy.",
    );
  }

  return new GalleryStorageError(
    "unknown",
    "Không thể truy cập kho Ảnh đã chụp trên trình duyệt này.",
  );
}

export function sortCapturesNewestFirst<T extends { readonly createdAt: number }>(
  records: readonly T[],
): T[] {
  return [...records].sort((a, b) => b.createdAt - a.createdAt);
}

export function isIndexedDbAvailable(): boolean {
  return typeof indexedDB !== "undefined";
}

function openGalleryDb(): Promise<IDBDatabase> {
  if (!isIndexedDbAvailable()) {
    return Promise.reject(
      new GalleryStorageError(
        "unsupported",
        "Trình duyệt này không hỗ trợ lưu ảnh cục bộ (IndexedDB).",
      ),
    );
  }

  return new Promise((resolve, reject) => {
    let request: IDBOpenDBRequest;
    try {
      request = indexedDB.open(GALLERY_DB_NAME, GALLERY_DB_VERSION);
    } catch (err) {
      reject(classifyGalleryError(err));
      return;
    }

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(GALLERY_STORE_NAME)) {
        const store = db.createObjectStore(GALLERY_STORE_NAME, { keyPath: "id" });
        store.createIndex("by_createdAt", "createdAt", { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(classifyGalleryError(request.error));
    request.onblocked = () =>
      reject(
        new GalleryStorageError(
          "blocked",
          "Kho ảnh đang mở ở tab khác. Vui lòng đóng bớt tab KittyBooth và thử lại.",
        ),
      );
  });
}

/**
 * Runs an IndexedDB store operation and strictly waits for `tx.oncomplete`
 * before resolving so readwrite QuotaExceededError/abort failures at commit
 * time are never silently swallowed.
 */
async function runStoreOp<T>(
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openGalleryDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      let settled = false;
      let result: T;

      const fail = (err: unknown) => {
        if (settled) return;
        settled = true;
        reject(classifyGalleryError(err));
      };

      try {
        const tx = db.transaction(GALLERY_STORE_NAME, mode);
        const store = tx.objectStore(GALLERY_STORE_NAME);
        const req = fn(store);

        req.onsuccess = () => {
          result = req.result;
        };
        req.onerror = () => fail(req.error);
        tx.onerror = () => fail(tx.error ?? req.error);
        tx.onabort = () =>
          fail(tx.error ?? req.error ?? new Error("IndexedDB transaction aborted"));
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

export function createCaptureId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `kb_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export async function saveCapture(record: GalleryCaptureRecord): Promise<void> {
  await runStoreOp("readwrite", (store) => store.put(record));
}

export async function listCaptures(): Promise<GalleryCaptureRecord[]> {
  const rows = await runStoreOp<GalleryCaptureRecord[]>("readonly", (store) => store.getAll());
  return sortCapturesNewestFirst(rows);
}

export async function getCapture(id: string): Promise<GalleryCaptureRecord | null> {
  const found = await runStoreOp<GalleryCaptureRecord | undefined>("readonly", (store) =>
    store.get(id),
  );
  return found ?? null;
}

export async function countCaptures(): Promise<number> {
  return runStoreOp<number>("readonly", (store) => store.count());
}

export async function deleteCapture(id: string): Promise<void> {
  await runStoreOp("readwrite", (store) => store.delete(id));
}

export async function clearAllCaptures(): Promise<void> {
  await runStoreOp("readwrite", (store) => store.clear());
}
