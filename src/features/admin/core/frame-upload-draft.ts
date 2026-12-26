import { uploadBlobToR2, type PresignRequestInput } from "./api-client";
import type { LoadedImageMeta } from "./image-upload";
import type { PresignUploadResponse } from "./types";

/** Only local files/thumbnail bytes exist until explicit form submission. */
export interface FrameUploadDraft {
  file: File;
  meta: LoadedImageMeta;
  rawUploaded?: PresignUploadResponse;
  thumbUploaded?: PresignUploadResponse;
}

type UploadBlob = (blob: Blob, input: PresignRequestInput) => Promise<PresignUploadResponse>;

/** Keep successful stage receipts for retry, even if saving metadata fails. */
export async function uploadFrameDraft(
  draft: FrameUploadDraft,
  upload: UploadBlob = uploadBlobToR2,
): Promise<{ raw: PresignUploadResponse; thumbnail: PresignUploadResponse }> {
  draft.rawUploaded ??= await upload(draft.file, {
    prefix: "frames/raw/",
    filename: draft.file.name,
    contentType: "image/png",
  });
  const extension = draft.meta.thumbnailContentType === "image/webp" ? ".webp" : ".png";
  draft.thumbUploaded ??= await upload(draft.meta.thumbnailBlob, {
    prefix: "frames/thumbs/",
    filename: draft.file.name.replace(/\.png$/i, "") + extension,
    contentType: draft.meta.thumbnailContentType,
  });
  return { raw: draft.rawUploaded, thumbnail: draft.thumbUploaded };
}

export function validateFrameFile(file: File): string | null {
  if (file.type !== "image/png") return "Khung ảnh gốc bắt buộc phải là tệp PNG trong suốt.";
  if (!file.size || file.size > 15 * 1024 * 1024) return "Tệp PNG phải có dung lượng từ 1 byte đến 15 MB.";
  if (!file.name.trim() || file.name.trim().length > 160) return "Tên tệp PNG không được vượt quá 160 ký tự.";
  return null;
}
