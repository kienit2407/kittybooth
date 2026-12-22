import {
  formatKittyBoothFilename,
  type RecordedVideoClip,
  type VideoFileExtension,
} from "./studio-types";

export interface VideoFormatSelection {
  readonly mimeType: string;
  readonly extension: VideoFileExtension;
}

const PREFERRED_MIME_TYPES: readonly string[] = [
  "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
  "video/mp4;codecs=avc1.42E01E",
  "video/mp4",
  "video/webm;codecs=vp9",
  "video/webm;codecs=vp8",
  "video/webm",
];

export function selectBestVideoFormat(
  isTypeSupported?: (mime: string) => boolean,
): VideoFormatSelection | null {
  const checker =
    isTypeSupported ??
    (typeof MediaRecorder !== "undefined" &&
    typeof MediaRecorder.isTypeSupported === "function"
      ? (mime: string) => MediaRecorder.isTypeSupported(mime)
      : null);

  if (!checker) return null;

  for (const candidate of PREFERRED_MIME_TYPES) {
    if (checker(candidate)) {
      const extension: VideoFileExtension = candidate.startsWith("video/mp4")
        ? "mp4"
        : "webm";
      return { mimeType: candidate, extension };
    }
  }

  return null;
}

export function isCanvasRecordingSupported(): boolean {
  return (
    typeof MediaRecorder !== "undefined" &&
    typeof HTMLCanvasElement !== "undefined" &&
    typeof HTMLCanvasElement.prototype.captureStream === "function" &&
    selectBestVideoFormat() !== null
  );
}

export interface CanvasVideoRecorder {
  start: () => VideoFormatSelection;
  stop: () => Promise<RecordedVideoClip | null>;
  isRecording: () => boolean;
  dispose: () => void;
}

export function createCanvasVideoRecorder(
  canvas: HTMLCanvasElement,
  fps = 30,
  onUnexpectedError?: () => void,
): CanvasVideoRecorder {
  let recorder: MediaRecorder | null = null;
  let stream: MediaStream | null = null;
  let chunks: Blob[] = [];
  let startedAt = 0;
  let activeFormat: VideoFormatSelection | null = null;

  function cleanupStream() {
    if (stream) {
      for (const track of stream.getTracks()) {
        try {
          track.stop();
        } catch {
          // Ignore teardown errors
        }
      }
      stream = null;
    }
  }

  return {
    start() {
      const format = selectBestVideoFormat();
      if (!format || typeof canvas.captureStream !== "function") {
        throw new Error("Trình duyệt hiện chưa hỗ trợ quay video hậu trường.");
      }

      cleanupStream();
      chunks = [];
      activeFormat = format;
      stream = canvas.captureStream(fps);
      recorder = new MediaRecorder(stream, {
        mimeType: format.mimeType,
        videoBitsPerSecond: 3_200_000,
      });

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      recorder.onerror = () => {
        chunks = [];
        recorder = null;
        cleanupStream();
        onUnexpectedError?.();
      };

      startedAt = Date.now();
      recorder.start(400);
      return format;
    },

    stop() {
      return new Promise((resolve) => {
        const current = recorder;
        const format = activeFormat;
        if (!current || current.state === "inactive" || !format) {
          cleanupStream();
          resolve(null);
          return;
        }

        const durationMs = Math.max(0, Date.now() - startedAt);
        current.onstop = () => {
          const blob = new Blob(chunks, { type: format.mimeType });
          chunks = [];
          recorder = null;
          cleanupStream();

          if (blob.size === 0) {
            resolve(null);
            return;
          }

          const objectUrl = URL.createObjectURL(blob);
          resolve({
            blob,
            objectUrl,
            mimeType: format.mimeType,
            extension: format.extension,
            filename: formatKittyBoothFilename(format.extension),
            durationMs,
          });
        };

        current.onerror = () => {
          chunks = [];
          recorder = null;
          cleanupStream();
          resolve(null);
        };

        current.stop();
      });
    },

    isRecording() {
      return recorder !== null && recorder.state === "recording";
    },

    dispose() {
      if (recorder && recorder.state !== "inactive") {
        try {
          recorder.stop();
        } catch {
          // Ignore stop errors on dispose
        }
      }
      recorder = null;
      chunks = [];
      cleanupStream();
    },
  };
}
