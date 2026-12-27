import { formatKittyBoothFilename, type RecordedVideoClip } from "../studio-types";
import { selectBestVideoFormat, isCanvasRecordingSupported, type VideoFormatSelection } from "../media-recorder";
import { MEMORY_VIDEO_FPS, MEMORY_VIDEO_WIDTH, MEMORY_VIDEO_HEIGHT, memoryVideoDuration } from "./memory-video-timeline";
import { drawMemoryFrame } from "./memory-video-render";

export function canExportMemoryVideo() {
  return isCanvasRecordingSupported() && selectBestVideoFormat(mime => !mime.includes("mp4a") && MediaRecorder.isTypeSupported(mime)) !== null;
}

export function releaseMemoryPhotos(photos: readonly HTMLCanvasElement[]) {
  for (const photo of photos) { photo.width = 1; photo.height = 1; }
}
async function decodePhoto(blob: Blob, signal: AbortSignal): Promise<HTMLCanvasElement> {
  signal.throwIfAborted();
  const image = new Image();
  const url = URL.createObjectURL(blob);
  try {
    await new Promise<void>((resolve, reject) => {
      const finish = (error?: unknown) => {
        signal.removeEventListener("abort", abort);
        image.onload = image.onerror = null;
        if (error) reject(error); else resolve();
      };
      const abort = () => finish(signal.reason);
      signal.addEventListener("abort", abort, { once: true });
      image.onload = () => finish();
      image.onerror = () => finish(new Error("Một ảnh không đọc được. Hãy bỏ chọn ảnh đó và thử lại."));
      image.src = url;
    });
    signal.throwIfAborted();
    const scale = Math.min(1, 1050 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Không thể chuẩn bị ảnh trên thiết bị này.");
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally { image.removeAttribute("src"); URL.revokeObjectURL(url); }
}
export async function loadMemoryPhotos(blobs: readonly Blob[], signal: AbortSignal, onProgress: (n: number) => void) {
  if (!memoryVideoDuration(blobs.length)) throw new Error("Chọn từ 1 đến 30 ảnh.");
  const result: HTMLCanvasElement[] = [];
  try {
    for (const blob of blobs) {
      result.push(await decodePhoto(blob, signal));
      onProgress(result.length / blobs.length);
    }
    return result;
  } catch (error) { releaseMemoryPhotos(result); throw error; }
}

export function playMemoryFrames(canvas: HTMLCanvasElement, photos: readonly HTMLCanvasElement[], signal: AbortSignal,
  onProgress: (n: number) => void, year = new Date().getFullYear()): Promise<void> {
  signal.throwIfAborted();
  const duration = memoryVideoDuration(photos.length);
  if (!duration) throw new Error("Chọn từ 1 đến 30 ảnh.");
  canvas.width = MEMORY_VIDEO_WIDTH; canvas.height = MEMORY_VIDEO_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Thiết bị chưa hỗ trợ xem video này.");
  drawMemoryFrame(ctx, photos, 0, year);
  return new Promise((resolve, reject) => {
    const start = performance.now();
    let frame = 0, lastStep = -1;
    const cleanup = () => { cancelAnimationFrame(frame); signal.removeEventListener("abort", abort); document.removeEventListener("visibilitychange", visibility); };
    const fail = (reason: unknown) => { cleanup(); reject(reason); };
    const abort = () => fail(signal.reason);
    const visibility = () => {
      if (document.hidden) fail(new Error("Video đã dừng khi bạn rời tab. Giữ KittyBooth mở rồi thử lại."));
    };
    const tick = (now: number) => {
      if (signal.aborted) { abort(); return; }
      const elapsed = Math.min(duration, now - start);
      const step = Math.floor(elapsed / (1000 / MEMORY_VIDEO_FPS));
      if (step !== lastStep || elapsed === duration) {
        try { lastStep = step; drawMemoryFrame(ctx, photos, elapsed, year); onProgress(elapsed / duration); }
        catch (error) { fail(error); return; }
      }
      if (elapsed >= duration) { cleanup(); resolve(); }
      else frame = requestAnimationFrame(tick);
    };
    signal.addEventListener("abort", abort, { once: true });
    document.addEventListener("visibilitychange", visibility);
    if (document.hidden) visibility(); else frame = requestAnimationFrame(tick);
  });
}

function startSilentRecorder(stream: MediaStream): { recorder: MediaRecorder; format: VideoFormatSelection } {
  const attempted = new Set<string>();
  while (true) {
    const format = selectBestVideoFormat(mime => !mime.includes("mp4a") && !attempted.has(mime) && MediaRecorder.isTypeSupported(mime));
    if (!format) throw new Error("Trình duyệt chưa hỗ trợ xuất MP4 hoặc WebM. Hãy thử Chrome hoặc Safari mới.");
    attempted.add(format.mimeType);
    try {
      const recorder = new MediaRecorder(stream, { mimeType: format.mimeType, videoBitsPerSecond: 3_200_000 });
      recorder.start(400);
      return { recorder, format };
    } catch { /* Try the next browser-supported, genuinely silent format. */ }
  }
}

export async function exportMemoryVideo(canvas: HTMLCanvasElement, photos: readonly HTMLCanvasElement[],
  signal: AbortSignal, onProgress: (n: number) => void): Promise<RecordedVideoClip> {
  if (!canExportMemoryVideo()) throw new Error("Trình duyệt chưa hỗ trợ xuất video. Bạn vẫn có thể xem trước hoặc thử Chrome mới.");
  signal.throwIfAborted();
  const durationMs = memoryVideoDuration(photos.length);
  canvas.width = MEMORY_VIDEO_WIDTH; canvas.height = MEMORY_VIDEO_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx || !durationMs) throw new Error("Không thể tạo video từ những ảnh đã chọn.");
  const year = new Date().getFullYear();
  drawMemoryFrame(ctx, photos, 0, year);
  const stream = canvas.captureStream(MEMORY_VIDEO_FPS);
  let recorder: MediaRecorder | undefined;
  let timeout: number | undefined;
  const render = new AbortController();
  const abortRender = () => render.abort(signal.reason);
  signal.addEventListener("abort", abortRender, { once: true });
  try {
    const started = startSilentRecorder(stream);
    recorder = started.recorder;
    const { format } = started;
    const chunks: Blob[] = [];
    const finished = new Promise<Blob>((resolve, reject) => {
      recorder!.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      recorder!.onstop = () => resolve(new Blob(chunks, { type: recorder!.mimeType || format.mimeType }));
      recorder!.onerror = () => reject(new Error("Trình duyệt không hoàn tất video. Hãy thử lại."));
    });
    // Rejecting before we await finalization must not become an unhandled rejection.
    void finished.catch(() => {});
    await Promise.race([playMemoryFrames(canvas, photos, render.signal, onProgress, year), finished.then(() => { throw new Error("Video bị dừng sớm. Hãy thử lại."); })]);
    signal.throwIfAborted();
    recorder.stop();
    const blob = await new Promise<Blob>((resolve, reject) => {
      const abort = () => reject(signal.reason);
      signal.addEventListener("abort", abort, { once: true });
      timeout = window.setTimeout(() => reject(new Error("Chưa hoàn tất video. Hãy thử lại.")), 5000);
      finished.then(resolve, reject).finally(() => signal.removeEventListener("abort", abort)).catch(() => {});
      if (signal.aborted) abort();
    });
    signal.throwIfAborted();
    if (!blob.size) throw new Error("Video trống. Hãy thử lại.");
    return { blob, objectUrl: URL.createObjectURL(blob), filename: formatKittyBoothFilename(format.extension),
      mimeType: blob.type, extension: format.extension, durationMs };
  } finally {
    render.abort(new DOMException("Rendering ended", "AbortError"));
    signal.removeEventListener("abort", abortRender);
    window.clearTimeout(timeout);
    if (recorder && recorder.state !== "inactive") { try { recorder.stop(); } catch { /* already stopped */ } }
    for (const track of stream.getTracks()) track.stop();
  }
}
