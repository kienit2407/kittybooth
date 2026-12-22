import {
  BEAUTY_FRAGMENT_SHADER,
  BEAUTY_VERTEX_SHADER,
  normalizeBeautyUniforms,
} from "./beauty-shaders";
import type { BeautySettings } from "./studio-types";

export { normalizeBeautyUniforms };
export type BeautyEngineMode = "webgl" | "canvas2d";

interface WebGLState {
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  texture: WebGLTexture;
  posBuffer: WebGLBuffer;
  uvBuffer: WebGLBuffer;
  uTexelSize: WebGLUniformLocation | null;
  uSmooth: WebGLUniformLocation | null;
  uBrighten: WebGLUniformLocation | null;
  uRosy: WebGLUniformLocation | null;
  uMirror: WebGLUniformLocation | null;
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
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, BEAUTY_FRAGMENT_SHADER);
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
    uSmooth: gl.getUniformLocation(program, "u_smooth"),
    uBrighten: gl.getUniformLocation(program, "u_brighten"),
    uRosy: gl.getUniformLocation(program, "u_rosy"),
    uMirror: gl.getUniformLocation(program, "u_mirror"),
  };
}

export class BeautyCanvasRenderer {
  private readonly canvas: HTMLCanvasElement;
  private webgl: WebGLState | null = null;
  private ctx2d: CanvasRenderingContext2D | null = null;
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
    this.webgl = initWebGL(this.canvas);
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const glState = initWebGL(canvas);
    if (glState) {
      this.webgl = glState;
      this.engineMode = "webgl";
      canvas.addEventListener("webglcontextlost", this.handleContextLost);
      canvas.addEventListener("webglcontextrestored", this.handleContextRestored);
    } else {
      this.ctx2d = canvas.getContext("2d", { alpha: false });
      this.engineMode = "canvas2d";
    }
  }

  get mode(): BeautyEngineMode {
    return this.engineMode;
  }

  render(
    source: HTMLVideoElement | HTMLCanvasElement,
    settings: BeautySettings,
    mirror: boolean,
  ): void {
    if (this.disposed) return;

    const srcW =
      source instanceof HTMLVideoElement ? source.videoWidth : source.width;
    const srcH =
      source instanceof HTMLVideoElement ? source.videoHeight : source.height;
    if (srcW <= 0 || srcH <= 0) return;

    if (this.canvas.width !== srcW || this.canvas.height !== srcH) {
      this.canvas.width = srcW;
      this.canvas.height = srcH;
    }

    const uniforms = normalizeBeautyUniforms(settings);

    if (this.engineMode === "webgl") {
      if (this.contextLost || !this.webgl || this.webgl.gl.isContextLost()) {
        return;
      }
      const { gl } = this.webgl;
      gl.viewport(0, 0, srcW, srcH);
      gl.useProgram(this.webgl.program);
      gl.bindTexture(gl.TEXTURE_2D, this.webgl.texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.uniform2f(this.webgl.uTexelSize, 1 / srcW, 1 / srcH);
      gl.uniform1f(this.webgl.uSmooth, uniforms.smooth);
      gl.uniform1f(this.webgl.uBrighten, uniforms.brighten);
      gl.uniform1f(this.webgl.uRosy, uniforms.rosy);
      gl.uniform1f(this.webgl.uMirror, mirror ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      return;
    }

    const ctx = this.ctx2d;
    if (!ctx) return;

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

  async captureBlob(
    type: "image/jpeg" | "image/png" = "image/jpeg",
    quality = 0.94,
  ): Promise<Blob> {
    return new Promise((resolve, reject) => {
      this.canvas.toBlob(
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
    this.canvas.removeEventListener("webglcontextlost", this.handleContextLost);
    this.canvas.removeEventListener(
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
    this.ctx2d = null;
  }
}
