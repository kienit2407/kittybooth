import { triggerBlobDownload } from "./export-engine";

export type ShareOrDownloadResult =
  | { readonly method: "web-share" }
  | { readonly method: "download" }
  | { readonly method: "cancelled" };

export function createShareableFile(blob: Blob, filename: string): File {
  return new File([blob], filename, {
    type: blob.type || "image/png",
    lastModified: Date.now(),
  });
}

export function canWebShareFiles(files: readonly File[]): boolean {
  if (typeof navigator === "undefined") return false;
  if (typeof navigator.share !== "function") return false;
  if (typeof navigator.canShare !== "function") return false;

  try {
    return navigator.canShare({ files: [...files] });
  } catch {
    return false;
  }
}

export function isWebShareFileCapable(): boolean {
  if (typeof navigator === "undefined") return false;
  return typeof navigator.share === "function" && typeof navigator.canShare === "function";
}

/**
 * Shares an exported PNG/Video directly through the OS native share sheet
 * (saves straight to iOS Photos or shares to Zalo/Instagram/Messenger),
 * falling back cleanly to a direct download when unsupported.
 */
export async function shareOrDownloadFile(params: {
  blob: Blob;
  filename: string;
  title: string;
  text?: string;
}): Promise<ShareOrDownloadResult> {
  const file = createShareableFile(params.blob, params.filename);

  if (canWebShareFiles([file])) {
    try {
      await navigator.share({
        title: params.title,
        text: params.text,
        files: [file],
      });
      return { method: "web-share" };
    } catch (err) {
      if ((err instanceof DOMException || err instanceof Error) && err.name === "AbortError") {
        return { method: "cancelled" };
      }
      // Fall through to clean download when share rejects unexpectedly
    }
  }

  triggerBlobDownload(params.blob, params.filename);
  return { method: "download" };
}
