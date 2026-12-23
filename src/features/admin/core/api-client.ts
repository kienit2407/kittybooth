import type {
  AdminApiErrorShape,
  PresignUploadResponse,
} from "./types";

export class AdminApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly issues?: Array<{ path: string; message: string }>;

  constructor(
    status: number,
    message: string,
    code = "API_ERROR",
    issues?: Array<{ path: string; message: string }>,
  ) {
    super(message);
    this.name = "AdminApiError";
    this.status = status;
    this.code = code;
    this.issues = issues;
  }
}

export async function adminFetchJson<T>(
  url: string,
  init?: RequestInit,
): Promise<T> {
  const isFormData =
    typeof FormData !== "undefined" && init?.body instanceof FormData;
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body && !isFormData ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let payload: AdminApiErrorShape | null = null;
    try {
      payload = (await response.json()) as AdminApiErrorShape;
    } catch {
      payload = null;
    }

    const message =
      payload?.message ??
      payload?.error ??
      (response.status === 401
        ? "Phiên đăng nhập quản trị đã hết hạn. Vui lòng đăng nhập lại."
        : `Yêu cầu thất bại (HTTP ${response.status}).`);

    throw new AdminApiError(
      response.status,
      message,
      payload?.error ?? `HTTP_${response.status}`,
      payload?.issues,
    );
  }

  return (await response.json()) as T;
}

export interface PresignRequestInput {
  prefix: "frames/raw/" | "frames/thumbs/" | "stickers/";
  subpath?: string;
  filename: string;
  contentType: "image/png" | "image/webp" | "image/svg+xml";
  fileSizeBytes?: number;
}

export async function uploadBlobToR2(
  blob: Blob,
  input: PresignRequestInput,
): Promise<PresignUploadResponse> {
  const presigned = await adminFetchJson<PresignUploadResponse>(
    "/api/v1/admin/uploads/presign",
    {
      method: "POST",
      body: JSON.stringify({
        ...input,
        fileSizeBytes: blob.size,
      }),
    },
  );

  try {
    const putRes = await fetch(presigned.uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": input.contentType,
      },
      body: blob,
    });

    if (!putRes.ok) {
      throw new AdminApiError(
        putRes.status,
        `Tải tệp lên Cloudflare R2 thất bại (HTTP ${putRes.status}).`,
        "R2_PUT_FAILED",
      );
    }
  } catch (err) {
    if (err instanceof AdminApiError) throw err;
    throw new AdminApiError(
      0,
      "Không thể tải tệp trực tiếp lên R2 (có thể R2 Bucket chưa bật CORS PUT cho domain hiện tại).",
      "R2_CORS_ERROR",
    );
  }

  return presigned;
}
