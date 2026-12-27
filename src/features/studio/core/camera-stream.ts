import type { CameraErrorCode, CameraFacingMode, CameraStatus } from "./studio-types";

export type CameraErrorState = Extract<CameraStatus, { kind: "error" }>;

export const CAMERA_SOURCE_TIMEOUT_MS = 10_000;

export interface CameraStreamResult {
  readonly stream: MediaStream;
  readonly facingMode: CameraFacingMode;
  readonly width: number;
  readonly height: number;
  readonly deviceLabel: string;
  readonly deviceId: string;
}

function getErrorName(error: unknown): string {
  if (error instanceof DOMException) return error.name;
  if (error instanceof Error) return error.name;
  if (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    typeof error.name === "string"
  ) {
    return error.name;
  }
  return "";
}

export function mapCameraError(error: unknown): CameraErrorState {
  const name = getErrorName(error);

  if (name === "TimeoutError") {
    return createCameraError(
      "timeout",
      "Camera không phản hồi",
      "Thiết bị chưa kết nối được sau 10 giây.",
      [
        "Kiểm tra cáp và chế độ webcam trên thiết bị.",
        "Chọn nguồn camera khác hoặc nhấn Thử mở lại.",
      ],
      true,
    );
  }

  if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") {
    return createCameraError(
      "permission-denied",
      "Chưa có quyền mở Camera",
      "Trình duyệt đang chặn quyền truy cập máy ảnh cho KittyBooth.",
      [
        "Nhấn vào biểu tượng ổ khóa hoặc cài đặt trang web cạnh thanh địa chỉ.",
        "Chọn mục Camera → Cho phép (Allow), sau đó nhấn Thử mở lại bên dưới.",
        "Hoặc chọn tải ảnh có sẵn từ thư viện máy ngay bên dưới.",
      ],
      true,
    );
  }

  if (name === "NotFoundError" || name === "DevicesNotFoundError" || name === "OverconstrainedError") {
    return createCameraError(
      "not-found",
      "Không tìm thấy thiết bị Camera",
      "Máy của bạn hiện không có camera khả dụng hoặc camera đã bị ngắt kết nối.",
      [
        "Kiểm tra lại kết nối webcam hoặc thử đổi sang camera khác.",
        "Bạn vẫn có thể dùng nút Tải ảnh từ thư viện để ghép khung ngay!",
      ],
      true,
    );
  }

  if (name === "NotReadableError" || name === "TrackStartError" || name === "AbortError") {
    return createCameraError(
      "in-use",
      "Camera đang bận ở ứng dụng khác",
      "Một ứng dụng hoặc tab trình duyệt khác đang sử dụng máy ảnh.",
      [
        "Đóng các ứng dụng họp video (Zoom, Meet, Zalo, Messenger...) đang mở camera.",
        "Sau khi đóng xong, nhấn Thử mở lại camera.",
      ],
      true,
    );
  }

  if (name === "NotSupportedError") {
    return createCameraError(
      "unsupported",
      "Trình duyệt chưa hỗ trợ Camera",
      "Camera chỉ hoạt động trên HTTPS hoặc localhost ở trình duyệt hiện đại.",
      [
        "Mở KittyBooth bằng Safari (iOS) hoặc Chrome (Android/PC) phiên bản mới nhất.",
        "Bạn vẫn có thể tải ảnh có sẵn từ thư viện để tạo ảnh photobooth.",
      ],
      false,
    );
  }

  return createCameraError(
    "unknown",
    "Chưa mở được Camera lúc này",
    "Đã xảy ra sự cố tạm thời khi kết nối với máy ảnh.",
    [
      "Nhấn Thử mở lại camera hoặc tải lại trang.",
      "Bạn cũng có thể tải ảnh từ thư viện máy để tiếp tục ngay.",
    ],
    true,
  );
}

function createCameraError(
  code: CameraErrorCode,
  title: string,
  message: string,
  recoverySteps: readonly string[],
  canRetry: boolean,
): CameraErrorState {
  return {
    kind: "error",
    code,
    title,
    message,
    recoverySteps,
    canRetry,
  };
}

export function isCameraSupported(): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.mediaDevices !== "undefined" &&
    typeof navigator.mediaDevices.getUserMedia === "function"
  );
}

export function stopMediaStream(stream: MediaStream | null | undefined): void {
  if (!stream) return;
  for (const track of stream.getTracks()) {
    try {
      track.stop();
    } catch {
      // Ignore track teardown errors on already-ended streams.
    }
  }
}

/** Browsers cannot abort getUserMedia. Abandon the wait and dispose any
 * stream that resolves after cancellation, without starting a relaxed retry. */
export function waitForCameraOperation<T>(
  operation: () => Promise<T>,
  signal: AbortSignal,
  discard?: (value: T) => void,
): Promise<T> {
  if (signal.aborted) return Promise.reject(signal.reason);
  return new Promise<T>((resolve, reject) => {
    const cancelled = () => reject(signal.reason);
    signal.addEventListener("abort", cancelled, { once: true });
    const detach = () => signal.removeEventListener("abort", cancelled);
    try {
      operation().then(value => {
        detach();
        if (signal.aborted) {
          discard?.(value);
          reject(signal.reason);
        } else resolve(value);
      }, error => {
        detach();
        reject(error);
      });
    } catch (error) {
      detach();
      reject(error);
    }
  });
}

export async function requestCameraStream(
  facingMode: CameraFacingMode,
  deviceId?: string,
  signal?: AbortSignal,
): Promise<CameraStreamResult> {
  if (!isCameraSupported()) {
    throw new DOMException("MediaDevices unavailable", "NotSupportedError");
  }

  const primaryConstraints: MediaStreamConstraints = {
    audio: false,
    video: {
      ...(deviceId ? { deviceId: { exact: deviceId } } : { facingMode: { ideal: facingMode } }),
      width: { ideal: 1280, max: 1920 },
      height: { ideal: 960, max: 1440 },
      frameRate: { ideal: 30, max: 60 },
    },
  };

  const getStream = (constraints: MediaStreamConstraints) => signal
    ? waitForCameraOperation(() => navigator.mediaDevices.getUserMedia(constraints), signal, stopMediaStream)
    : navigator.mediaDevices.getUserMedia(constraints);

  let stream: MediaStream;
  try {
    stream = await getStream(primaryConstraints);
  } catch (err) {
    const name = getErrorName(err);
    if (signal?.aborted) throw signal.reason;
    if (name === "OverconstrainedError") {
      stream = await getStream({
        audio: false,
        video: deviceId ? { deviceId: { exact: deviceId } } : true,
      });
    } else {
      throw err;
    }
  }

  if (signal?.aborted) {
    stopMediaStream(stream);
    throw signal.reason;
  }
  const videoTrack = stream.getVideoTracks()[0];
  const settings = videoTrack?.getSettings();
  if (!videoTrack || videoTrack.readyState === "ended" ||
      (deviceId && settings?.deviceId && settings.deviceId !== deviceId)) {
    stopMediaStream(stream);
    throw new DOMException("Requested camera unavailable", "NotFoundError");
  }
  const resolvedFacing: CameraFacingMode =
    settings?.facingMode === "environment" ? "environment" :
    settings?.facingMode === "user" ? "user" : facingMode;

  return {
    stream,
    facingMode: resolvedFacing,
    width: settings?.width ?? 1280,
    height: settings?.height ?? 960,
    deviceLabel: videoTrack?.label || "Camera",
    deviceId: settings?.deviceId || deviceId || "",
  };
}

export async function hasMultipleCameras(): Promise<boolean> {
  if (
    typeof navigator === "undefined" ||
    !navigator.mediaDevices?.enumerateDevices
  ) {
    return false;
  }
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.filter((device) => device.kind === "videoinput").length > 1;
  } catch {
    return false;
  }
}
