import { MEMORY_VIDEO_HEIGHT as H, MEMORY_VIDEO_WIDTH as W, memoryPageTransition, memoryScene } from "./memory-video-timeline";

const themes = [
  { paper: "#f9eddf", accent: "#bd455e", ribbon: "#f4b4c2" },
  { paper: "#fff1cf", accent: "#997025", ribbon: "#f6cf65" },
  { paper: "#e6f0df", accent: "#397653", ribbon: "#a9cfaa" },
  { paper: "#e4f0f8", accent: "#467b9c", ribbon: "#b7ddf3" },
  { paper: "#efe8f9", accent: "#78558c", ribbon: "#d9bff0" },
];
const ink = "#30241e";
const cream = "#fffaf0";
const clamp = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const smooth = (t: number) => { const p = clamp(t); return p * p * (3 - 2 * p); };
type Theme = typeof themes[number];
let displayFamily = "", bodyFamily = "";

function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
function label(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, size: number,
  color = ink, weight = 700, display = false, align: CanvasTextAlign = "center") {
  if (!displayFamily) {
    const style = getComputedStyle(ctx.canvas);
    displayFamily = style.getPropertyValue("--font-display").trim() || "system-ui";
    bodyFamily = style.getPropertyValue("--font-body").trim() || "system-ui";
  }
  ctx.font = `${weight} ${size}px ${display ? displayFamily : bodyFamily}, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillText(value, x, y, W - 80);
}
function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, -size); ctx.quadraticCurveTo(size * .18, -size * .15, size, 0);
  ctx.quadraticCurveTo(size * .18, size * .15, 0, size);
  ctx.quadraticCurveTo(-size * .18, size * .15, -size, 0);
  ctx.quadraticCurveTo(-size * .18, -size * .15, 0, -size); ctx.fill(); ctx.restore();
}
function heart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, theme: Theme) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size / 24, size / 24);
  ctx.fillStyle = theme.accent; ctx.beginPath(); ctx.moveTo(0, 11);
  ctx.bezierCurveTo(-5, 5, -16, -1, -12, -8); ctx.bezierCurveTo(-9, -15, -3, -12, 0, -6);
  ctx.bezierCurveTo(3, -12, 9, -15, 12, -8); ctx.bezierCurveTo(16, -1, 5, 5, 0, 11); ctx.fill(); ctx.restore();
}
function catStamp(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, theme: Theme) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size / 48, size / 48);
  ctx.fillStyle = cream; ctx.strokeStyle = theme.accent; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-20, -3); ctx.lineTo(-17, -22); ctx.lineTo(-5, -14);
  ctx.quadraticCurveTo(0, -17, 5, -14); ctx.lineTo(17, -22); ctx.lineTo(20, -3);
  ctx.bezierCurveTo(27, 15, 11, 23, 0, 23); ctx.bezierCurveTo(-11, 23, -27, 15, -20, -3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ink; for (const eye of [-7, 7]) { ctx.beginPath(); ctx.ellipse(eye, 1, 2.5, 3.1, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = theme.accent; ctx.beginPath(); ctx.arc(0, 7, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = theme.accent; ctx.lineWidth = 1.6; ctx.beginPath();
  ctx.moveTo(-5, 9); ctx.quadraticCurveTo(0, 14, 5, 9); ctx.stroke(); ctx.restore();
}
function paper(ctx: CanvasRenderingContext2D, theme: Theme, index: number) {
  // A tactile album page: ruled paper or dot paper, with a single colored binding.
  const light = ctx.createLinearGradient(0, 0, W, H);
  light.addColorStop(0, cream); light.addColorStop(1, theme.paper);
  ctx.fillStyle = light; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = .19; ctx.strokeStyle = theme.accent; ctx.fillStyle = theme.accent;
  if (index % 2 === 0) {
    for (let y = 135; y < H - 50; y += 38) {
      ctx.beginPath(); ctx.moveTo(44, y); ctx.lineTo(W - 44, y); ctx.lineWidth = .75; ctx.stroke();
    }
  } else {
    for (let y = 130; y < H - 50; y += 39) for (let x = 55; x < W - 50; x += 39) {
      ctx.fillRect(x, y, 2, 2);
    }
  }
  ctx.restore();
  ctx.fillStyle = theme.ribbon; ctx.fillRect(0, 0, 17, H);
  ctx.globalAlpha = .38; ctx.strokeStyle = theme.accent; ctx.lineWidth = 1.5;
  rounded(ctx, 29, 29, W - 58, H - 58, 24); ctx.stroke(); ctx.globalAlpha = 1;
}
function tape(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, theme: Theme) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.07);
  ctx.globalAlpha = .91; ctx.fillStyle = theme.ribbon;
  ctx.beginPath(); ctx.moveTo(-width / 2, -13); ctx.lineTo(width / 2 - 5, -13);
  ctx.lineTo(width / 2, 0); ctx.lineTo(width / 2 - 5, 13); ctx.lineTo(-width / 2, 13);
  ctx.lineTo(-width / 2 + 5, 0); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = .25; ctx.strokeStyle = cream; ctx.lineWidth = 2;
  for (let x = -width / 2 + 10; x < width / 2 - 8; x += 15) {
    ctx.beginPath(); ctx.moveTo(x, -11); ctx.lineTo(x + 8, 11); ctx.stroke();
  }
  ctx.restore();
}
function photoMat(ctx: CanvasRenderingContext2D, image: HTMLCanvasElement, x: number, y: number,
  maxW: number, maxH: number, angle: number, theme: Theme, scaleEffect = 1) {
  const scale = Math.min(maxW / image.width, maxH / image.height) * scaleEffect;
  const w = image.width * scale, h = image.height * scale, pad = 14, footing = 34;
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  // A short hard paper lip and soft contact shadow, rather than a floating glass card.
  ctx.fillStyle = "#39261825";
  rounded(ctx, -w / 2 - pad + 6, -h / 2 - pad + 8, w + pad * 2, h + pad + footing, 6); ctx.fill();
  ctx.shadowColor = "#382b242a"; ctx.shadowBlur = 15; ctx.shadowOffsetY = 7;
  rounded(ctx, -w / 2 - pad, -h / 2 - pad, w + pad * 2, h + pad + footing, 6);
  ctx.fillStyle = cream; ctx.fill(); ctx.shadowColor = "transparent"; ctx.shadowOffsetY = 0;
  ctx.drawImage(image, -w / 2, -h / 2, w, h);
  ctx.strokeStyle = "#d6c7b6"; ctx.lineWidth = 1; ctx.strokeRect(-w / 2, -h / 2, w, h);
  heart(ctx, 0, h / 2 + 17, 17, theme);
  tape(ctx, 0, -h / 2 - 21, Math.min(155, Math.max(65, w * .55)), theme);
  ctx.restore();
}
function wordmark(ctx: CanvasRenderingContext2D, theme: Theme, year: number) {
  catStamp(ctx, 81, 76, 39, theme);
  label(ctx, "KittyBooth", 110, 73, 27, ink, 800, true, "left");
  label(ctx, String(year), W - 63, 76, 24, theme.accent, 800, false, "right");
}
const captions = ["Một khoảnh khắc đáng nhớ", "Những ngày mình muốn giữ", "Gom chút niềm vui", "Thật vui vì có ngày này"];

function drawCover(ctx: CanvasRenderingContext2D, photos: readonly HTMLCanvasElement[], theme: Theme,
  year: number, intro: boolean, p: number) {
  wordmark(ctx, theme, year);
  const open = ease(p * 2.5);
  label(ctx, intro ? "Nhật ký" : "Cất lại", W / 2, 176, 74, ink, 800, true);
  label(ctx, intro ? "kỷ niệm" : "những ngày vui", W / 2, 247, intro ? 82 : 60, theme.accent, 800, true);
  sparkle(ctx, 86, 224, 18, theme.accent); sparkle(ctx, 628, 181, 12, theme.accent);
  const a = photos[intro ? 0 : photos.length - 1]!;
  if (photos.length === 1) {
    photoMat(ctx, a, W / 2, 689 + (1 - open) * 30, 540, 654, -.045 * (1 - open * .5), theme, .96 + .04 * open);
  } else {
    const b = photos[intro ? 1 : 0]!;
    photoMat(ctx, b, 220 - (1 - open) * 38, 682, 274, 610, -.115, theme, .94 + .06 * open);
    photoMat(ctx, a, 485 + (1 - open) * 38, 705 - open * 15, 338, 670, .085, theme, .94 + .06 * open);
  }
  label(ctx, intro ? `${photos.length} khoảnh khắc của mình` : "Hẹn mình ở những ngày sau.", W / 2, 1110, 30, ink, 800, true);
  label(ctx, intro ? "Một chút xíu của những ngày thật đẹp." : "Mỗi tấm ảnh, một câu chuyện nhỏ.", W / 2, 1160, 19, theme.accent, 600);
  catStamp(ctx, W / 2, 1210, 39, theme);
}

function drawPage(ctx: CanvasRenderingContext2D, photos: readonly HTMLCanvasElement[], time: number, year: number) {
  const scene = memoryScene(time, photos.length);
  const index = scene.kind === "photo" ? scene.index : scene.kind === "intro" ? 0 : photos.length - 1;
  const theme = themes[index % themes.length]!;
  paper(ctx, theme, index);
  if (scene.kind !== "photo") {
    drawCover(ctx, photos, theme, year, scene.kind === "intro", scene.progress);
    return;
  }
  wordmark(ctx, theme, year);
  const photo = photos[index]!, p = scene.progress;
  // A slow camera drift after the page settles. The original frame is always contained.
  const wide = photo.width / photo.height > 1.12;
  const drift = smooth(p);
  const angle = (index % 2 === 0 ? -1 : 1) * (.034 - drift * .019);
  const photoY = wide ? 593 : 644;
  const maxH = wide ? 720 : 930;
  const maxW = wide ? 600 : 588;
  photoMat(ctx, photo, W / 2 + (index % 2 ? 8 : -8) * (1 - drift), photoY - 8 * drift, maxW, maxH, angle, theme, .96 + .035 * drift);
  // One marginal note; keep the actual photos as the focal content.
  if (wide) {
    label(ctx, captions[index % captions.length]!, W / 2, 1012, 34, ink, 800, true);
    sparkle(ctx, 100, 990, 11, theme.accent); heart(ctx, 622, 1007, 22, theme);
  }
  label(ctx, `${String(index + 1).padStart(2, "0")}  /  ${String(photos.length).padStart(2, "0")}`,
    W / 2, 1193, 24, theme.accent, 800);
  sparkle(ctx, 61, 145, 11, theme.accent);
  sparkle(ctx, 657, 1160, 13, theme.accent);
}

export function drawMemoryFrame(ctx: CanvasRenderingContext2D, photos: readonly HTMLCanvasElement[], time: number, year: number) {
  const transition = memoryPageTransition(time, photos.length);
  if (!transition) { drawPage(ctx, photos, time, year); return; }
  const p = smooth(transition.progress), edge = W * (1 - p);
  // Slide adjacent album pages as a continuous shot, with a moving paper-edge shadow.
  ctx.save(); ctx.translate(-W * p, 0); drawPage(ctx, photos, transition.previousTime, year); ctx.restore();
  ctx.save(); ctx.translate(edge, 0); drawPage(ctx, photos, time, year); ctx.restore();
  const shadow = ctx.createLinearGradient(edge - 20, 0, edge + 5, 0);
  shadow.addColorStop(0, "#30241e00"); shadow.addColorStop(.75, "#30241e28"); shadow.addColorStop(1, "#30241e00");
  ctx.fillStyle = shadow; ctx.fillRect(edge - 20, 0, 25, H);
}
