import type { FaceWarpParams } from "./face-ar-types";
import type { DetectedFaceData } from "./face-landmarker";

export const MAX_WARP_FACES = 4;

export const FACE_WARP_FRAGMENT_SHADER = `
precision mediump float;
uniform sampler2D u_image;
uniform vec2 u_texelSize;
uniform float u_aspect;
uniform float u_smooth;
uniform float u_brighten;
uniform float u_rosy;
uniform float u_mirror;
uniform float u_warpActive;
uniform int u_faceCount;

uniform vec4 u_warpA;
uniform vec4 u_warpB;
uniform vec4 u_warpC;

uniform vec4 u_faceEyes[4];
uniform vec4 u_faceNoseM[4];
uniform vec4 u_faceBox[4];

varying vec2 v_texCoord;

vec2 radialScale(vec2 uv, vec2 center, float radius, float strength, float aspect) {
  vec2 d = uv - center;
  vec2 da = vec2(d.x * aspect, d.y);
  float dist = length(da);
  if (dist >= radius || dist < 0.0001) return uv;
  float t = 1.0 - dist / radius;
  float factor = t * t * (3.0 - 2.0 * t);
  float scale = 1.0 - strength * factor * 0.55;
  return center + d * scale;
}

vec2 applySingleFaceWarp(vec2 uv, vec4 eyes, vec4 noseM, vec4 box) {
  vec2 lEye = eyes.xy;
  vec2 rEye = eyes.zw;
  vec2 nose = noseM.xy;
  vec2 mouth = noseM.zw;
  vec2 center = box.xy;
  float rx = max(box.z, 0.04);
  float ry = max(box.w, 0.05);
  float baseR = max(rx * u_aspect, ry);

  vec2 p = uv;

  if (abs(u_warpA.w) > 0.005) {
    p = radialScale(p, nose, baseR * 0.92, -u_warpA.w * 0.72, u_aspect);
  }

  if (abs(u_warpB.z) > 0.005) {
    p = radialScale(p, nose, baseR * 1.18, u_warpB.z * 0.92, u_aspect);
  }

  if (abs(u_warpA.y) > 0.005) {
    float eyeR = baseR * 0.34;
    p = radialScale(p, lEye, eyeR, u_warpA.y * 0.85, u_aspect);
    p = radialScale(p, rEye, eyeR, u_warpA.y * 0.85, u_aspect);
  }

  if (abs(u_warpA.x) > 0.005) {
    float s = u_warpA.x;
    vec2 dm = p - mouth;
    vec2 dma = vec2(dm.x * u_aspect * 0.82, dm.y * 0.92);
    float mouthR = baseR * 0.64;
    float distM = length(dma);
    if (distM < mouthR && distM > 0.0001) {
      float t = 1.0 - distM / mouthR;
      float factor = t * t * (3.0 - 2.0 * t);
      float pull = clamp(s * factor * 0.78, -0.68, 0.76);
      p = mouth + dm * (1.0 - pull);
    }
  }

  if (abs(u_warpA.z) > 0.005) {
    vec2 cL = vec2(center.x - rx * 0.62, mouth.y - ry * 0.10);
    vec2 cR = vec2(center.x + rx * 0.62, mouth.y - ry * 0.10);
    float cR_rad = baseR * 0.46;
    p = radialScale(p, cL, cR_rad, u_warpA.z * 0.72, u_aspect);
    p = radialScale(p, cR, cR_rad, u_warpA.z * 0.72, u_aspect);
  }

  if (abs(u_warpB.x) > 0.005) {
    vec2 jL = vec2(center.x - rx * 0.74, mouth.y + ry * 0.16);
    vec2 jR = vec2(center.x + rx * 0.74, mouth.y + ry * 0.16);
    vec2 jawTarget = vec2(center.x, mouth.y + ry * 0.35);
    float jRad = baseR * 0.56;
    vec2 dL = vec2((p.x - jL.x) * u_aspect, p.y - jL.y);
    float distL = length(dL);
    if (distL < jRad) {
      float f = pow(1.0 - distL / jRad, 2.0);
      p -= normalize(jawTarget - jL) * f * rx * 0.24 * u_warpB.x;
    }
    vec2 dR = vec2((p.x - jR.x) * u_aspect, p.y - jR.y);
    float distR = length(dR);
    if (distR < jRad) {
      float f = pow(1.0 - distR / jRad, 2.0);
      p -= normalize(jawTarget - jR) * f * rx * 0.24 * u_warpB.x;
    }
  }

  if (abs(u_warpB.w) > 0.005) {
    vec2 df = (p - center) / vec2(rx * 1.35, ry * 1.35);
    float d2 = dot(df, df);
    if (d2 < 1.0) {
      float f = (1.0 - d2) * (1.0 - d2);
      p.y = center.y + (p.y - center.y) * (1.0 - u_warpB.w * 0.42 * f);
      p.x = center.x + (p.x - center.x) * (1.0 + u_warpB.w * 0.18 * f);
    }
  }

  if (u_warpB.y > 0.005) {
    vec2 df = (p - center) / vec2(rx * 1.55, ry * 1.55);
    float d2 = dot(df, df);
    if (d2 < 1.0) {
      float f = (1.0 - d2);
      float wave = sin((p.y - center.y) * 26.0 + u_warpC.y * 2.2) * rx * 0.18 * u_warpB.y * f;
      p.x += wave;
    }
  }

  if (abs(u_warpC.x) > 0.005) {
    vec2 dm = vec2((p.x - mouth.x) * u_aspect, p.y - mouth.y);
    float mr = baseR * 0.42;
    float distM = length(dm);
    if (distM < mr) {
      float f = (1.0 - distM / mr);
      f = f * f;
      float sideAmt = clamp(abs(p.x - mouth.x) / (rx * 0.34), 0.0, 1.0);
      p.y -= u_warpC.x * ry * 0.13 * f * (sideAmt - 0.42);
    }
  }

  return p;
}

float skinWeight(vec3 c) {
  float warm = smoothstep(0.02, 0.16, c.r - c.b) * smoothstep(-0.02, 0.12, c.r - c.g);
  float luma = dot(c, vec3(0.299, 0.587, 0.114));
  float mid = smoothstep(0.14, 0.34, luma) * (1.0 - smoothstep(0.88, 0.99, luma));
  return clamp(warm * mid, 0.0, 1.0);
}

void main() {
  vec2 uv = vec2(u_mirror > 0.5 ? 1.0 - v_texCoord.x : v_texCoord.x, v_texCoord.y);

  if (u_warpActive > 0.5 && u_faceCount > 0) {
    for (int i = 0; i < 4; i++) {
      if (i >= u_faceCount) break;
      uv = applySingleFaceWarp(uv, u_faceEyes[i], u_faceNoseM[i], u_faceBox[i]);
    }
    uv = clamp(uv, 0.001, 0.999);
  }

  vec4 center = texture2D(u_image, uv);
  vec3 color = center.rgb;

  if (u_smooth > 0.001) {
    vec2 step1 = u_texelSize * (1.8 + u_smooth * 2.0);
    vec2 step2 = u_texelSize * (3.6 + u_smooth * 3.2);
    vec3 sum = color;
    float weightSum = 1.0;

    vec2 offsets[8];
    offsets[0] = vec2(step1.x, 0.0);
    offsets[1] = vec2(-step1.x, 0.0);
    offsets[2] = vec2(0.0, step1.y);
    offsets[3] = vec2(0.0, -step1.y);
    offsets[4] = vec2(step2.x, step2.y);
    offsets[5] = vec2(-step2.x, step2.y);
    offsets[6] = vec2(step2.x, -step2.y);
    offsets[7] = vec2(-step2.x, -step2.y);

    for (int i = 0; i < 8; i++) {
      vec3 sampleColor = texture2D(u_image, clamp(uv + offsets[i], 0.0, 1.0)).rgb;
      float diff = length(sampleColor - color);
      float edgeW = exp(-(diff * diff) / 0.022);
      sum += sampleColor * edgeW;
      weightSum += edgeW;
    }

    vec3 smoothed = sum / weightSum;
    float mask = mix(0.45, 1.0, skinWeight(color));
    color = mix(color, smoothed, u_smooth * 0.85 * mask);
  }

  if (u_brighten > 0.001) {
    float lift = u_brighten * 0.28;
    vec3 lifted = 1.0 - (1.0 - color) * (1.0 - lift);
    color = mix(color, lifted, 0.88);
  }

  if (u_rosy > 0.001) {
    float mask = mix(0.35, 1.0, skinWeight(color));
    vec3 blush = vec3(
      min(1.0, color.r + u_rosy * 0.13 * mask),
      min(1.0, color.g + u_rosy * 0.025 * mask),
      min(1.0, color.b + u_rosy * 0.04 * mask)
    );
    color = mix(color, blush, 0.92);
  }

  gl_FragColor = vec4(clamp(color, 0.0, 1.0), center.a);
}
`;

export interface PackedFaceWarpUniforms {
  readonly active: boolean;
  readonly faceCount: number;
  readonly warpA: Float32Array;
  readonly warpB: Float32Array;
  readonly warpC: Float32Array;
  readonly eyes: Float32Array;
  readonly noseM: Float32Array;
  readonly box: Float32Array;
}

export function packFaceWarpUniforms(
  params: FaceWarpParams | null,
  intensityPct: number,
  faces: readonly DetectedFaceData[],
  timeSec = 0,
): PackedFaceWarpUniforms {
  const k = Math.max(0, Math.min(1, intensityPct / 100));
  const faceCount = Math.min(MAX_WARP_FACES, faces.length);
  const active = Boolean(params && k > 0.005 && faceCount > 0);

  const warpA = new Float32Array(4);
  const warpB = new Float32Array(4);
  const warpC = new Float32Array(4);
  if (params && active) {
    warpA[0] = params.mouthScale * k;
    warpA[1] = params.eyeScale * k;
    warpA[2] = params.cheekPuff * k;
    warpA[3] = params.faceShrink * k;
    warpB[0] = params.jawSlim * k;
    warpB[1] = params.waveAmp * k;
    warpB[2] = params.fisheye * k;
    warpB[3] = params.stretchY * k;
    warpC[0] = params.poutWarp * k;
    warpC[1] = timeSec;
  }

  const eyes = new Float32Array(MAX_WARP_FACES * 4);
  const noseM = new Float32Array(MAX_WARP_FACES * 4);
  const box = new Float32Array(MAX_WARP_FACES * 4);

  for (let i = 0; i < faceCount; i += 1) {
    const a = faces[i]!.anchors;
    eyes[i * 4] = a.leftEye[0];
    eyes[i * 4 + 1] = a.leftEye[1];
    eyes[i * 4 + 2] = a.rightEye[0];
    eyes[i * 4 + 3] = a.rightEye[1];

    noseM[i * 4] = a.nose[0];
    noseM[i * 4 + 1] = a.nose[1];
    noseM[i * 4 + 2] = a.mouth[0];
    noseM[i * 4 + 3] = a.mouth[1];

    box[i * 4] = a.faceCenter[0];
    box[i * 4 + 1] = a.faceCenter[1];
    box[i * 4 + 2] = a.faceRadiusX;
    box[i * 4 + 3] = a.faceRadiusY;
  }

  return { active, faceCount, warpA, warpB, warpC, eyes, noseM, box };
}
