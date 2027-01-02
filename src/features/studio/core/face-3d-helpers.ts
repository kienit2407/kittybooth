"use client";

import type * as ThreeNS from "three";
import type {
  AccessoryTransformConfig,
  FaceAccessoryZone,
} from "./face-ar-types";
import type { NormalizedLandmark } from "./face-landmarker";

export const MEDIAPIPE_VFOV_DEG = 63;

export function buildTrianglesFromConnections(
  connections: ReadonlyArray<{ start: number; end: number }>,
): number[] {
  const adj = new Map<number, Set<number>>();
  for (const { start, end } of connections) {
    if (start >= 468 || end >= 468) continue;
    let sA = adj.get(start);
    if (!sA) {
      sA = new Set();
      adj.set(start, sA);
    }
    let sB = adj.get(end);
    if (!sB) {
      sB = new Set();
      adj.set(end, sB);
    }
    sA.add(end);
    sB.add(start);
  }

  const seen = new Set<string>();
  const tris: number[] = [];
  for (const [a, neighA] of adj.entries()) {
    for (const b of neighA) {
      if (b <= a) continue;
      const neighB = adj.get(b);
      if (!neighB) continue;
      for (const c of neighA) {
        if (c <= b) continue;
        if (neighB.has(c)) {
          const key = `${a},${b},${c}`;
          if (!seen.has(key)) {
            seen.add(key);
            tris.push(a, b, c);
          }
        }
      }
    }
  }
  return tris;
}

export function orientTrianglesOutward(
  THREE: typeof ThreeNS,
  indices: readonly number[],
  positions: Float32Array,
): number[] {
  const out: number[] = [];
  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vC = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const n = new THREE.Vector3();

  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i]!;
    const b = indices[i + 1]!;
    const c = indices[i + 2]!;
    vA.fromArray(positions, a * 3);
    vB.fromArray(positions, b * 3);
    vC.fromArray(positions, c * 3);
    ab.subVectors(vB, vA);
    ac.subVectors(vC, vA);
    n.crossVectors(ab, ac);
    if (n.z < 0) out.push(a, c, b);
    else out.push(a, b, c);
  }
  return out;
}

export interface HeadFitMetrics {
  readonly headPos: ThreeNS.Vector3;
  readonly headQuat: ThreeNS.Quaternion;
  readonly headScale: ThreeNS.Vector3;
  readonly propScale: number;
  readonly propOffset: ThreeNS.Vector3;
  readonly skullScale: ThreeNS.Vector3;
  readonly skullPos: ThreeNS.Vector3;
  readonly localPositions: Float32Array;
  readonly canonicalUvs: Float32Array;
}

export function computeHeadFitMetrics(
  THREE: typeof ThreeNS,
  landmarks: readonly NormalizedLandmark[],
  matrixData: Float32Array,
  aspect: number,
  localOut?: Float32Array,
  uvOut?: Float32Array,
): HeadFitMetrics {
  const mpMatrix = new THREE.Matrix4().fromArray(matrixData);
  const headPos = new THREE.Vector3();
  const headQuat = new THREE.Quaternion();
  const headScale = new THREE.Vector3();
  mpMatrix.decompose(headPos, headQuat, headScale);

  const invMp = mpMatrix.clone().invert();
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(MEDIAPIPE_VFOV_DEG) / 2);
  const camZ = Math.abs(headPos.z);
  const halfH = camZ * tanHalf;
  const halfW = halfH * aspect;

  const localPositions = localOut ?? new Float32Array(468 * 3);
  const canonicalUvs = uvOut ?? new Float32Array(468 * 2);

  const forehead = landmarks[10]!;
  const chin = landmarks[152]!;
  const leftCheek = landmarks[234]!;
  const rightCheek = landmarks[454]!;
  const faceW2d = Math.max(0.02, rightCheek.x - leftCheek.x);
  const faceH2d = Math.max(0.02, chin.y - forehead.y);
  const faceCx2d = (leftCheek.x + rightCheek.x) * 0.5;
  const faceCy2d = (forehead.y + chin.y) * 0.5;

  const tmp = new THREE.Vector3();
  for (let i = 0; i < 468; i += 1) {
    const lm = landmarks[i]!;
    const zWorld = headPos.z - lm.z * (halfW * 2.0);
    const depthScale = Math.abs(zWorld) * tanHalf;
    const xWorld = (lm.x - 0.5) * 2.0 * depthScale * aspect;
    const yWorld = (0.5 - lm.y) * 2.0 * depthScale;
    tmp.set(xWorld, yWorld, zWorld).applyMatrix4(invMp);
    localPositions[i * 3] = tmp.x;
    localPositions[i * 3 + 1] = tmp.y;
    localPositions[i * 3 + 2] = tmp.z;

    const uCan = 0.5 + (lm.x - faceCx2d) / (faceW2d * 1.18);
    const vImgCan = 0.495 + (lm.y - faceCy2d) / (faceH2d * 1.28);
    canonicalUvs[i * 2] = uCan;
    canonicalUvs[i * 2 + 1] = 1.0 - vImgCan;
  }

  const pt = (idx: number) =>
    new THREE.Vector3(
      localPositions[idx * 3]!,
      localPositions[idx * 3 + 1]!,
      localPositions[idx * 3 + 2]!,
    );

  const pEyeL = pt(33).add(pt(133)).multiplyScalar(0.5);
  const pEyeR = pt(362).add(pt(263)).multiplyScalar(0.5);
  const pBridge = pt(168);
  const pForehead = pt(10);
  const pChin = pt(152);
  const pCheekL = pt(234);
  const pCheekR = pt(454);

  const actualEyeMid = pEyeL.clone().add(pEyeR).multiplyScalar(0.5);
  const actualEyeDist = Math.max(1.5, pEyeL.distanceTo(pEyeR));
  const propScale = actualEyeDist / 6.3;
  const propOffset = new THREE.Vector3(
    actualEyeMid.x,
    actualEyeMid.y - 2.15 * propScale,
    pBridge.z - 4.05 * propScale,
  );

  const skullHalfW = Math.abs(pCheekR.x - pCheekL.x) * 0.51;
  const skullH = (pForehead.y - pChin.y) * 0.6;
  const skullCenterY = pEyeL.y + (pForehead.y - pEyeL.y) * 0.28;
  const skullDepthR = skullHalfW * 0.96;
  const skullCenterZ = -skullDepthR - 1.55;

  return {
    headPos,
    headQuat,
    headScale,
    propScale,
    propOffset,
    skullScale: new THREE.Vector3(skullHalfW, skullH * 1.02, skullDepthR),
    skullPos: new THREE.Vector3(actualEyeMid.x, skullCenterY, skullCenterZ),
    localPositions,
    canonicalUvs,
  };
}

export function applyAdminTransform(
  THREE: typeof ThreeNS,
  obj: ThreeNS.Object3D,
  cfg?: AccessoryTransformConfig | null,
): void {
  if (!cfg) return;
  obj.position.set(cfg.offsetX, cfg.offsetY, cfg.offsetZ);
  obj.rotation.set(
    THREE.MathUtils.degToRad(cfg.rotX),
    THREE.MathUtils.degToRad(cfg.rotY),
    THREE.MathUtils.degToRad(cfg.rotZ),
  );
  obj.scale.setScalar(cfg.scale || 1);
}

export function getOverlay25dAnchor(zone: FaceAccessoryZone): {
  y: number;
  z: number;
  width: number;
} {
  switch (zone) {
    case "head_top":
      return { y: 10.6, z: 1.5, width: 17.5 };
    case "eyes":
      return { y: 2.15, z: 5.0, width: 14.5 };
    case "neck_mouth":
      return { y: -6.2, z: 4.5, width: 16.0 };
    case "cheeks_nose":
      return { y: -0.6, z: 5.2, width: 13.0 };
  }
}
