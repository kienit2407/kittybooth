import { clampBeautyValue, type BeautySettings } from "./studio-types";

export const BEAUTY_VERTEX_SHADER = `
attribute vec2 a_position;
attribute vec2 a_texCoord;
varying vec2 v_texCoord;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
  v_texCoord = a_texCoord;
}
`;

export const BEAUTY_FRAGMENT_SHADER = `
precision mediump float;
uniform sampler2D u_image;
uniform vec2 u_texelSize;
uniform float u_smooth;
uniform float u_brighten;
uniform float u_rosy;
uniform float u_mirror;
varying vec2 v_texCoord;

float skinWeight(vec3 c) {
  float warm = smoothstep(0.02, 0.16, c.r - c.b) * smoothstep(-0.02, 0.12, c.r - c.g);
  float luma = dot(c, vec3(0.299, 0.587, 0.114));
  float mid = smoothstep(0.14, 0.34, luma) * (1.0 - smoothstep(0.88, 0.99, luma));
  return clamp(warm * mid, 0.0, 1.0);
}

void main() {
  vec2 uv = vec2(u_mirror > 0.5 ? 1.0 - v_texCoord.x : v_texCoord.x, v_texCoord.y);
  vec4 center = texture2D(u_image, uv);
  vec3 color = center.rgb;

  if (u_smooth > 0.001) {
    vec2 step1 = u_texelSize * (1.6 + u_smooth * 1.4);
    vec2 step2 = u_texelSize * (3.2 + u_smooth * 2.4);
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
      float edgeW = exp(-(diff * diff) / 0.018);
      sum += sampleColor * edgeW;
      weightSum += edgeW;
    }

    vec3 smoothed = sum / weightSum;
    float mask = mix(0.35, 1.0, skinWeight(color));
    color = mix(color, smoothed, u_smooth * 0.72 * mask);
  }

  if (u_brighten > 0.001) {
    float lift = u_brighten * 0.19;
    vec3 lifted = 1.0 - (1.0 - color) * (1.0 - lift);
    color = mix(color, lifted, 0.85);
  }

  if (u_rosy > 0.001) {
    float mask = mix(0.28, 1.0, skinWeight(color));
    vec3 blush = vec3(
      min(1.0, color.r + u_rosy * 0.085 * mask),
      min(1.0, color.g + u_rosy * 0.015 * mask),
      min(1.0, color.b + u_rosy * 0.025 * mask)
    );
    color = mix(color, blush, 0.9);
  }

  gl_FragColor = vec4(clamp(color, 0.0, 1.0), center.a);
}
`;

export interface NormalizedBeautyUniforms {
  readonly smooth: number;
  readonly brighten: number;
  readonly rosy: number;
}

export function normalizeBeautyUniforms(
  settings: BeautySettings,
): NormalizedBeautyUniforms {
  return {
    smooth: clampBeautyValue(settings.smooth) / 100,
    brighten: clampBeautyValue(settings.brighten) / 100,
    rosy: clampBeautyValue(settings.rosy) / 100,
  };
}
