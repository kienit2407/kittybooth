"use client";

import { buildProxyAssetUrl, fetchAssetArrayBuffer } from "./face-ar-assets";

export interface NormalizedLandmark {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface FaceWarpAnchors {
  readonly leftEye: readonly [number, number];
  readonly rightEye: readonly [number, number];
  readonly nose: readonly [number, number];
  readonly mouth: readonly [number, number];
  readonly faceCenter: readonly [number, number];
  readonly faceRadiusX: number;
  readonly faceRadiusY: number;
}

export interface DetectedFaceData {
  readonly landmarks: readonly NormalizedLandmark[];
  readonly matrix: Float32Array | null;
  readonly anchors: FaceWarpAnchors;
}

interface MediaPipeModule {
  FaceLandmarker: {
    FACE_LANDMARKS_TESSELATION: Array<{ start: number; end: number }>;
    createFromOptions: (
      fileset: { wasmLoaderPath: string; wasmBinaryPath: string },
      options: Record<string, unknown>,
    ) => Promise<MediaPipeFaceLandmarker>;
  };
}

interface MediaPipeFaceLandmarker {
  detectForVideo: (
    video: HTMLVideoElement,
    timestampMs: number,
  ) => MediaPipeDetectionResult;
  detect: (
    image: HTMLImageElement | HTMLCanvasElement | ImageBitmap,
  ) => MediaPipeDetectionResult;
  close: () => void;
}

interface MediaPipeDetectionResult {
  faceLandmarks?: Array<Array<{ x: number; y: number; z: number }>>;
  facialTransformationMatrixes?: Array<{ data: Float32Array | number[] }>;
}

let cachedMediapipeBaseUrl: string | null = null;
let cachedTesselation: Array<{ start: number; end: number }> | null = null;
let modelBytesPromise: Promise<Uint8Array> | null = null;
let videoLandmarkerPromise: Promise<MediaPipeFaceLandmarker> | null = null;
let imageLandmarkerPromise: Promise<MediaPipeFaceLandmarker> | null = null;
const imageDetectionCache = new Map<string, DetectedFaceData[]>();

export function setMediapipeBaseUrl(baseUrl: string | null): void {
  if (baseUrl && baseUrl.trim()) {
    cachedMediapipeBaseUrl = baseUrl.replace(/\/+$/, "");
  }
}

export function getFaceMeshTesselation(): Array<{ start: number; end: number }> {
  return cachedTesselation ?? [];
}

function resolveMediapipeBaseUrl(): string {
  if (cachedMediapipeBaseUrl) return cachedMediapipeBaseUrl;
  throw new Error("Thiếu đường dẫn mô hình MediaPipe từ máy chủ.");
}

async function loadModelBytes(): Promise<Uint8Array> {
  if (!modelBytesPromise) {
    const base = resolveMediapipeBaseUrl();
    modelBytesPromise = fetchAssetArrayBuffer(`${base}/face_landmarker.task`).then(
      (buf) => new Uint8Array(buf),
    );
  }
  return modelBytesPromise;
}

async function createLandmarker(
  runningMode: "VIDEO" | "IMAGE",
  numFaces: number,
): Promise<MediaPipeFaceLandmarker> {
  const base = resolveMediapipeBaseUrl();
  const [mpMod, modelBytes] = await Promise.all([
    import("@mediapipe/tasks-vision") as unknown as Promise<MediaPipeModule>,
    loadModelBytes(),
  ]);

  cachedTesselation = mpMod.FaceLandmarker.FACE_LANDMARKS_TESSELATION;

  const fileset = {
    wasmLoaderPath: buildProxyAssetUrl(`${base}/wasm/vision_wasm_internal.js`),
    wasmBinaryPath: buildProxyAssetUrl(`${base}/wasm/vision_wasm_internal.wasm`),
  };

  const modelCopy = new Uint8Array(modelBytes.byteLength);
  modelCopy.set(modelBytes);

  try {
    return await mpMod.FaceLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetBuffer: modelCopy, delegate: "GPU" },
      runningMode,
      numFaces,
      outputFacialTransformationMatrixes: true,
      minFaceDetectionConfidence: 0.45,
      minFacePresenceConfidence: 0.45,
      minTrackingConfidence: 0.45,
    });
  } catch {
    const cpuCopy = new Uint8Array(modelBytes.byteLength);
    cpuCopy.set(modelBytes);
    return mpMod.FaceLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetBuffer: cpuCopy, delegate: "CPU" },
      runningMode,
      numFaces,
      outputFacialTransformationMatrixes: true,
      minFaceDetectionConfidence: 0.45,
      minFacePresenceConfidence: 0.45,
      minTrackingConfidence: 0.45,
    });
  }
}

function extractAnchors(
  lms: readonly NormalizedLandmark[],
): FaceWarpAnchors {
  const at = (i: number) => lms[i] ?? { x: 0.5, y: 0.5, z: 0 };
  const lTop = at(159);
  const lBot = at(145);
  const rTop = at(386);
  const rBot = at(374);
  const nose = at(1);
  const mTop = at(13);
  const mBot = at(14);
  const forehead = at(10);
  const chin = at(152);
  const cheekL = at(234);
  const cheekR = at(454);

  const faceCenterX = (cheekL.x + cheekR.x) * 0.5;
  const faceCenterY = (forehead.y + chin.y) * 0.5;
  const faceRadiusX = Math.max(0.04, Math.abs(cheekR.x - cheekL.x) * 0.55);
  const faceRadiusY = Math.max(0.05, Math.abs(chin.y - forehead.y) * 0.56);

  return {
    leftEye: [(lTop.x + lBot.x) * 0.5, (lTop.y + lBot.y) * 0.5],
    rightEye: [(rTop.x + rBot.x) * 0.5, (rTop.y + rBot.y) * 0.5],
    nose: [nose.x, nose.y],
    mouth: [(mTop.x + mBot.x) * 0.5, (mTop.y + mBot.y) * 0.5],
    faceCenter: [faceCenterX, faceCenterY],
    faceRadiusX,
    faceRadiusY,
  };
}

function mapDetectionResult(res: MediaPipeDetectionResult): DetectedFaceData[] {
  const faces = res.faceLandmarks ?? [];
  const mats = res.facialTransformationMatrixes ?? [];
  return faces.map((lms, idx) => {
    const rawMat = mats[idx]?.data;
    return {
      landmarks: lms,
      matrix: rawMat ? new Float32Array(rawMat) : null,
      anchors: extractAnchors(lms),
    };
  });
}

export async function ensureVideoLandmarker(): Promise<MediaPipeFaceLandmarker> {
  if (!videoLandmarkerPromise) {
    videoLandmarkerPromise = createLandmarker("VIDEO", 2).catch((err) => {
      videoLandmarkerPromise = null;
      throw err;
    });
  }
  return videoLandmarkerPromise;
}

export async function detectVideoFaces(
  video: HTMLVideoElement,
  timestampMs: number,
): Promise<DetectedFaceData[]> {
  const lm = await ensureVideoLandmarker();
  if (video.readyState < 2 || video.videoWidth <= 0 || video.videoHeight <= 0) {
    return [];
  }
  const result = lm.detectForVideo(video, timestampMs);
  return mapDetectionResult(result);
}

export async function detectImageFacesCached(
  cacheKey: string,
  source: HTMLImageElement | HTMLCanvasElement,
): Promise<DetectedFaceData[]> {
  const cached = imageDetectionCache.get(cacheKey);
  if (cached) return cached;

  if (!imageLandmarkerPromise) {
    imageLandmarkerPromise = createLandmarker("IMAGE", 4).catch((err) => {
      imageLandmarkerPromise = null;
      throw err;
    });
  }
  const lm = await imageLandmarkerPromise;
  const faces = mapDetectionResult(lm.detect(source));
  if (imageDetectionCache.size >= 40) {
    const oldest = imageDetectionCache.keys().next().value;
    if (oldest) imageDetectionCache.delete(oldest);
  }
  imageDetectionCache.set(cacheKey, faces);
  return faces;
}

export function clearImageFaceCache(cacheKey?: string): void {
  if (cacheKey) imageDetectionCache.delete(cacheKey);
  else imageDetectionCache.clear();
}
