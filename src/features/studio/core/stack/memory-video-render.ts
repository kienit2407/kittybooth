import { MEMORY_VIDEO_HEIGHT as H, MEMORY_VIDEO_WIDTH as W, memoryScene } from "./memory-video-timeline";

const themes = [
  { paper: "#fceadc", accent: "#d4526c", ribbon: "#f4bdca" },
  { paper: "#fff2cb", accent: "#a47823", ribbon: "#f1cd70" },
  { paper: "#e4f0df", accent: "#487b65", ribbon: "#a5d0bc" },
  { paper: "#e7efff", accent: "#5d7eb2", ribbon: "#b5cef4" },
  { paper: "#efe7fb", accent: "#8663a7", ribbon: "#d3b5ef" },
];
const ink = "#362823";
const soft = "#fcfaf2";
const ease = (t: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
type Theme = typeof themes[number];

function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function label(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, size: number, color = ink, weight = 700) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}
function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, -size); ctx.quadraticCurveTo(size * .2, -size * .15, size, 0);
  ctx.quadraticCurveTo(size * .2, size * .15, 0, size); ctx.quadraticCurveTo(-size * .2, size * .15, -size, 0);
  ctx.quadraticCurveTo(-size * .2, -size * .15, 0, -size); ctx.fill(); ctx.restore();
}
function catStamp(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, theme: Theme) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size / 48, size / 48);
  ctx.fillStyle = soft; ctx.strokeStyle = theme.accent; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-20, -3); ctx.lineTo(-17, -22); ctx.lineTo(-5, -14);
  ctx.quadraticCurveTo(0, -17, 5, -14); ctx.lineTo(17, -22); ctx.lineTo(20, -3);
  ctx.bezierCurveTo(27, 15, 11, 23, 0, 23); ctx.bezierCurveTo(-11, 23, -27, 15, -20, -3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ink; for (const eye of [-7, 7]) { ctx.beginPath(); ctx.ellipse(eye, 1, 2.5, 3.1, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = theme.accent; ctx.beginPath(); ctx.arc(0, 7, 2.2, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
function paper(ctx: CanvasRenderingContext2D, theme: Theme, ms: number) {
  ctx.fillStyle = theme.paper; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = .32; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.4;
  for (let x = 18; x < W; x += 34) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 18; y < H; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = theme.accent; ctx.globalAlpha = .35; ctx.lineWidth = 2;
  rounded(ctx, 20, 20, W - 40, H - 40, 32); ctx.stroke(); ctx.globalAlpha = 1;
  sparkle(ctx, 65, 250, 12 + Math.sin(ms / 420) * 2, theme.accent);
  sparkle(ctx, 653, 956, 16, theme.accent);
  sparkle(ctx, 650, 250, 7, theme.ribbon);
  sparkle(ctx, 70, 940, 9, theme.ribbon);
}
function photoMat(ctx: CanvasRenderingContext2D, image: HTMLCanvasElement, x: number, y: number,
  maxW: number, maxH: number, angle: number, theme: Theme, opacity = 1) {
  const scale = Math.min(maxW / image.width, maxH / image.height);
  const w = image.width * scale, h = image.height * scale;
  const pad = 17, bottom = 41;
  ctx.save(); ctx.globalAlpha = opacity; ctx.translate(x, y); ctx.rotate(angle);
  ctx.shadowColor = "#4f352b38"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 13;
  rounded(ctx, -w / 2 - pad, -h / 2 - pad, w + pad * 2, h + pad + bottom, 10);
  ctx.fillStyle = soft; ctx.fill(); ctx.shadowColor = "transparent";
  ctx.drawImage(image, -w / 2, -h / 2, w, h);
  ctx.strokeStyle = "#cbbda9"; ctx.lineWidth = 1; ctx.strokeRect(-w / 2, -h / 2, w, h);
  // Translucent washi tape is printed outside the shot, never clips it.
  ctx.save(); ctx.rotate(-.035); ctx.fillStyle = theme.ribbon; ctx.globalAlpha = opacity * .86;
  ctx.fillRect(-Math.min(110, w / 3), -h / 2 - 30, Math.min(220, w * 2 / 3), 25);
  ctx.restore(); ctx.restore();
}

function masthead(ctx: CanvasRenderingContext2D, theme: Theme, year: number) {
  catStamp(ctx, W / 2, 79, 42, theme);
  label(ctx, "KittyBooth", W / 2, 129, 31, theme.accent, 900);
  label(ctx, `Nhật ký kỷ niệm ${year}`, W / 2, 164, 21, ink, 600);
}
export function drawMemoryFrame(ctx: CanvasRenderingContext2D, photos: readonly HTMLCanvasElement[], time: number, year: number) {
  const scene = memoryScene(time, photos.length);
  const index = scene.kind === "photo" ? scene.index : scene.kind === "intro" ? 0 : photos.length - 1;
  const theme = themes[index % themes.length]!;
  paper(ctx, theme, time); masthead(ctx, theme, year);
  if (scene.kind === "photo") {
    const p = scene.progress;
    // A tiny settle and turn of the card, like a print placed on a scrapbook.
    const entry = ease(p * 5), leave = ease(Math.max(0, (p - .85) / .15));
    const angle = ((index % 2 ? 1 : -1) * .045) * (1 - entry * .65);
    photoMat(ctx, photos[index]!, W / 2 + (1 - entry) * 28 - leave * 24,
      628 + (1 - entry) * 24, 588, 825, angle, theme, 1 - leave * .12);
    label(ctx, `Khoảnh khắc ${String(index + 1).padStart(2, "0")}`, W / 2, 1120, 34, ink, 800);
    label(ctx, `${index + 1} / ${photos.length} tấm ảnh`, W / 2, 1166, 23, theme.accent);
    rounded(ctx, 220, 1210, 280, 8, 4); ctx.fillStyle = theme.ribbon; ctx.fill();
    rounded(ctx, 220, 1210, 280 * Math.max(.02, (time / scene.duration)), 8, 4); ctx.fillStyle = theme.accent; ctx.fill();
  } else {
    const p = ease(scene.progress * 1.8);
    const cover = photos[index]!;
    if (photos.length > 1) {
      const other = photos[scene.kind === "intro" ? 1 : 0]!;
      photoMat(ctx, other, 245, 586, 300, 570, -.19, theme, .92);
    }
    photoMat(ctx, cover, photos.length > 1 ? 395 : W / 2, 596 + (1 - p) * 45, 510, 650, .055, theme);
    label(ctx, scene.kind === "intro" ? "Những ngày thật đẹp" : "Cất giữ điều đáng nhớ", W / 2, 1040, 40, ink, 900);
    label(ctx, scene.kind === "intro" ? `${photos.length} khoảnh khắc của mình` : "Hẹn những ngày vui tiếp theo!", W / 2, 1101, 26, theme.accent);
    catStamp(ctx, W / 2, 1183, 52, theme);
  }
}
