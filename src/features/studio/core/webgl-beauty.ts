import {
  BEAUTY_VERTEX_SHADER,
  normalizeBeautyUniforms,
} from "./beauty-shaders";
import type { FaceWarpParams } from "./face-ar-types";
import type { DetectedFaceData } from "./face-landmarker";
import {
  FACE_WARP_FRAGMENT_SHADER,
  packFaceWarpUniforms,
} from "./face-warp-shaders";
import type { BeautySettings } from "./studio-types";

export { normalizeBeautyUniforms };
export type BeautyEngineMode = "webgl" | "canvas2d";

export interface FaceWarpRenderInput {
  readonly warpParams: FaceWarpParams | null;
  readonly warpIntensity: number;
  readonly faces: readonly DetectedFaceData[];
  readonly timeSec?: number;
}

interface WebGLState {
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  texture: WebGLTexture;
  posBuffer: WebGLBuffer;
  uvBuffer: WebGLBuffer;
  uTexelSize: WebGLUniformLocation | null;
  uAspect: WebGLUniformLocation | null;
  uSmooth: WebGLUniformLocation | null;
  uBrighten: WebGLUniformLocation | null;
  uRosy: WebGLUniformLocation | null;
  uMirror: WebGLUniformLocation | null;
  uWarpActive: WebGLUniformLocation | null;
  uFaceCount: WebGLUniformLocation | null;
  uWarpA: WebGLUniformLocation | null;
  uWarpB: WebGLUniformLocation | null;
  uWarpC: WebGLUniformLocation | null;
  uFaceEyes: WebGLUniformLocation | null;
  uFaceNoseM: WebGLUniformLocation | null;
  uFaceBox: WebGLUniformLocation | null;
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function initWebGL(canvas: HTMLCanvasElement): WebGLState | null {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });
  if (!gl) return null;

  const vs = compileShader(gl, gl.VERTEX_SHADER, BEAUTY_VERTEX_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FACE_WARP_FRAGMENT_SHADER);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  gl.useProgram(program);
  const posBuffer = gl.createBuffer();
  const uvBuffer = gl.createBuffer();
  const texture = gl.createTexture();
  if (!posBuffer || !uvBuffer || !texture) return null;

  gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );
  const posLoc = gl.getAttribLocation(program, "a_position");
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 0]),
    gl.STATIC_DRAW,
  );
  const uvLoc = gl.getAttribLocation(program, "a_texCoord");
  gl.enableVertexAttribArray(uvLoc);
  gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  return {
    gl,
    program,
    texture,
    posBuffer,
    uvBuffer,
    uTexelSize: gl.getUniformLocation(program, "u_texelSize"),
    uAspect: gl.getUniformLocation(program, "u_aspect"),
    uSmooth: gl.getUniformLocation(program, "u_smooth"),
    uBrighten: gl.getUniformLocation(program, "u_brighten"),
    uRosy: gl.getUniformLocation(program, "u_rosy"),
    uMirror: gl.getUniformLocation(program, "u_mirror"),
    uWarpActive: gl.getUniformLocation(program, "u_warpActive"),
    uFaceCount: gl.getUniformLocation(program, "u_faceCount"),
    uWarpA: gl.getUniformLocation(program, "u_warpA"),
    uWarpB: gl.getUniformLocation(program, "u_warpB"),
    uWarpC: gl.getUniformLocation(program, "u_warpC"),
    uFaceEyes: gl.getUniformLocation(program, "u_faceEyes[0]"),
    uFaceNoseM: gl.getUniformLocation(program, "u_faceNoseM[0]"),
    uFaceBox: gl.getUniformLocation(program, "u_faceBox[0]"),
  };
}

type RenderSource = HTMLVideoElement | HTMLImageElement | HTMLCanvasElement;

function getSourceDims(source: RenderSource): { w: number; h: number } {
  if (source instanceof HTMLVideoElement) {
    return { w: source.videoWidth, h: source.videoHeight };
  }
  if (source instanceof HTMLImageElement) {
    return { w: source.naturalWidth || source.width, h: source.naturalHeight || source.height };
  }
  return { w: source.width, h: source.height };
}

export class BeautyCanvasRenderer {
  private readonly displayCanvas: HTMLCanvasElement;
  private readonly glCanvas: HTMLCanvasElement;
  private readonly displayCtx2d: CanvasRenderingContext2D | null;
  private webgl: WebGLState | null = null;
  private engineMode: BeautyEngineMode = "canvas2d";
  private contextLost = false;
  private disposed = false;

  private readonly handleContextLost = (event: Event) => {
    event.preventDefault();
    this.contextLost = true;
  };

  private readonly handleContextRestored = () => {
    if (this.disposed) return;
    this.contextLost = false;
    this.webgl = initWebGL(this.glCanvas);
  };

  constructor(canvas: HTMLCanvasElement) {
    this.displayCanvas = canvas;
    this.displayCtx2d = canvas.getContext("2d", { alpha: false });
    this.glCanvas = document.createElement("canvas");
    const glState = initWebGL(this.glCanvas);
    if (glState) {
      this.webgl = glState;
      this.engineMode = "webgl";
      this.glCanvas.addEventListener("webglcontextlost", this.handleContextLost);
      this.glCanvas.addEventListener(
        "webglcontextrestored",
        this.handleContextRestored,
      );
    } else {
      this.engineMode = "canvas2d";
    }
  }

  get mode(): BeautyEngineMode {
    return this.engineMode;
  }

  get canvasElement(): HTMLCanvasElement {
    return this.displayCanvas;
  }

  private renderWebGLPass(
    source: RenderSource,
    srcW: number,
    srcH: number,
    settings: BeautySettings,
    mirror: boolean,
    warp?: FaceWarpRenderInput | null,
  ): boolean {
    if (this.engineMode !== "webgl") return false;
    if (this.contextLost || !this.webgl || this.webgl.gl.isContextLost()) {
      return false;
    }

    if (this.glCanvas.width !== srcW || this.glCanvas.height !== srcH) {
      this.glCanvas.width = srcW;
      this.glCanvas.height = srcH;
    }

    const uniforms = normalizeBeautyUniforms(settings);
    const packed = packFaceWarpUniforms(
      warp?.warpParams ?? null,
      warp?.warpIntensity ?? 0,
      warp?.faces ?? [],
      warp?.timeSec ?? 0,
    );

    const { gl } = this.webgl;
    gl.viewport(0, 0, srcW, srcH);
    gl.useProgram(this.webgl.program);
    gl.bindTexture(gl.TEXTURE_2D, this.webgl.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.uniform2f(this.webgl.uTexelSize, 1 / srcW, 1 / srcH);
    gl.uniform1f(this.webgl.uAspect, srcW / Math.max(1, srcH));
    gl.uniform1f(this.webgl.uSmooth, uniforms.smooth);
    gl.uniform1f(this.webgl.uBrighten, uniforms.brighten);
    gl.uniform1f(this.webgl.uRosy, uniforms.rosy);
    gl.uniform1f(this.webgl.uMirror, mirror ? 1 : 0);
    gl.uniform1f(this.webgl.uWarpActive, packed.active ? 1 : 0);
    gl.uniform1i(this.webgl.uFaceCount, packed.faceCount);
    gl.uniform4fv(this.webgl.uWarpA, packed.warpA);
    gl.uniform4fv(this.webgl.uWarpB, packed.warpB);
    gl.uniform4fv(this.webgl.uWarpC, packed.warpC);
    gl.uniform4fv(this.webgl.uFaceEyes, packed.eyes);
    gl.uniform4fv(this.webgl.uFaceNoseM, packed.noseM);
    gl.uniform4fv(this.webgl.uFaceBox, packed.box);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    return true;
  }

  private render2dFallback(
    ctx: CanvasRenderingContext2D,
    source: RenderSource,
    srcW: number,
    srcH: number,
    settings: BeautySettings,
    mirror: boolean,
  ): void {
    const uniforms = normalizeBeautyUniforms(settings);
    ctx.save();
    const brightness = 1 + uniforms.brighten * 0.16;
    const contrast = 1 - uniforms.smooth * 0.06;
    const saturate = 1 + uniforms.rosy * 0.18;
    ctx.filter = `brightness(${brightness.toFixed(2)}) contrast(${contrast.toFixed(2)}) saturate(${saturate.toFixed(2)})`;
    if (mirror) {
      ctx.translate(srcW, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(source, 0, 0, srcW, srcH);
    ctx.restore();

    if (uniforms.rosy > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = "soft-light";
      ctx.fillStyle = `rgba(255, 168, 186, ${(uniforms.rosy * 0.24).toFixed(3)})`;
      ctx.fillRect(0, 0, srcW, srcH);
      ctx.restore();
    }
  }

  render(
    source: RenderSource,
    settings: BeautySettings,
    mirror: boolean,
    warp?: FaceWarpRenderInput | null,
    arOverlayCanvas?: HTMLCanvasElement | null,
  ): void {
    if (this.disposed) return;
    const { w: srcW, h: srcH } = getSourceDims(source);
    if (srcW <= 0 || srcH <= 0) return;

    if (this.displayCanvas.width !== srcW || this.displayCanvas.height !== srcH) {
      this.displayCanvas.width = srcW;
      this.displayCanvas.height = srcH;
    }

    const ctx = this.displayCtx2d;
    if (!ctx) return;

    const didGl = this.renderWebGLPass(source, srcW, srcH, settings, mirror, warp);
    if (didGl) {
      ctx.drawImage(this.glCanvas, 0, 0, srcW, srcH);
    } else {
      this.render2dFallback(ctx, source, srcW, srcH, settings, mirror);
    }

    if (arOverlayCanvas && arOverlayCanvas.width > 0 && arOverlayCanvas.height > 0) {
      ctx.save();
      if (mirror) {
        ctx.translate(srcW, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(arOverlayCanvas, 0, 0, srcW, srcH);
      ctx.restore();
    }
  }

  async captureRawBeautyBlob(
    source: RenderSource,
    settings: BeautySettings,
    mirror: boolean,
    type: "image/jpeg" | "image/png" = "image/jpeg",
    quality = 0.94,
  ): Promise<Blob> {
    const { w: srcW, h: srcH } = getSourceDims(source);
    if (srcW > 0 && srcH > 0) {
      const didGl = this.renderWebGLPass(source, srcW, srcH, settings, mirror, null);
      if (didGl) {
        return new Promise((resolve, reject) => {
          this.glCanvas.toBlob(
            (blob) => {
              if (blob) resolve(blob);
              else reject(new Error("Không thể xuất ảnh từ khung ngắm camera."));
            },
            type,
            quality,
          );
        });
      }
      const temp = document.createElement("canvas");
      temp.width = srcW;
      temp.height = srcH;
      const tctx = temp.getContext("2d", { alpha: false });
      if (tctx) {
        this.render2dFallback(tctx, source, srcW, srcH, settings, mirror);
        return new Promise((resolve, reject) => {
          temp.toBlob(
            (blob) => {
              if (blob) resolve(blob);
              else reject(new Error("Không thể xuất ảnh từ khung ngắm camera."));
            },
            type,
            quality,
          );
        });
      }
    }
    return this.captureBlob(type, quality);
  }

  async captureBlob(
    type: "image/jpeg" | "image/png" = "image/jpeg",
    quality = 0.94,
  ): Promise<Blob> {
    return new Promise((resolve, reject) => {
      this.displayCanvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Không thể xuất ảnh từ khung ngắm camera."));
        },
        type,
        quality,
      );
    });
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.glCanvas.removeEventListener("webglcontextlost", this.handleContextLost);
    this.glCanvas.removeEventListener(
      "webglcontextrestored",
      this.handleContextRestored,
    );
    if (this.webgl) {
      const { gl, program, texture, posBuffer, uvBuffer } = this.webgl;
      if (!gl.isContextLost()) {
        gl.deleteTexture(texture);
        gl.deleteBuffer(posBuffer);
        gl.deleteBuffer(uvBuffer);
        gl.deleteProgram(program);
      }
      this.webgl = null;
    }
  }
}
