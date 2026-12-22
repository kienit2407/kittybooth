const DEFAULT_PALETTE = {
  bgTop: "#ffd6df",
  bgBottom: "#ff9eb3",
  accent: "#ee6c7f",
  ink: "#352824",
};

const PALETTES = [
  DEFAULT_PALETTE,
  { bgTop: "#fff0c2", bgBottom: "#f7cb57", accent: "#d6a330", ink: "#352824" },
  { bgTop: "#d7f2e5", bgBottom: "#8fd1b5", accent: "#39785e", ink: "#231916" },
  { bgTop: "#dcebff", bgBottom: "#93bcf0", accent: "#416eae", ink: "#231916" },
  { bgTop: "#ebe3ff", bgBottom: "#bba7ef", accent: "#6b54ad", ink: "#231916" },
];

const cachedCanvases = new Map<number, HTMLCanvasElement>();

export function getSamplePreviewCanvas(slotIndex: number): HTMLCanvasElement {
  const existing = cachedCanvases.get(slotIndex);
  if (existing) return existing;

  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 600;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const palette = PALETTES[slotIndex % PALETTES.length] ?? DEFAULT_PALETTE;
    const grad = ctx.createLinearGradient(0, 0, 0, 600);
    grad.addColorStop(0, palette.bgTop);
    grad.addColorStop(1, palette.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 480, 600);

    // Soft pastel polka dots
    ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
    for (let row = 0; row < 6; row += 1) {
      for (let col = 0; col < 5; col += 1) {
        ctx.beginPath();
        ctx.arc(48 + col * 96 + (row % 2) * 32, 56 + row * 96, 16, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Cute silhouette portrait placeholder centered in frame
    ctx.fillStyle = "#fffefa";
    ctx.beginPath();
    ctx.arc(240, 260, 88, 0, Math.PI * 2);
    ctx.fill();

    // Cat ears on sample avatar
    ctx.beginPath();
    ctx.moveTo(175, 210);
    ctx.lineTo(160, 140);
    ctx.lineTo(222, 182);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(305, 210);
    ctx.lineTo(320, 140);
    ctx.lineTo(258, 182);
    ctx.closePath();
    ctx.fill();

    // Shoulders
    ctx.beginPath();
    ctx.ellipse(240, 455, 138, 105, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    // Eyes & smile
    ctx.fillStyle = palette.ink;
    ctx.beginPath();
    ctx.arc(208, 258, 9, 0, Math.PI * 2);
    ctx.arc(272, 258, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(240, 276, 16, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Slot badge label
    ctx.fillStyle = "rgba(35, 25, 22, 0.72)";
    ctx.fillRect(148, 500, 184, 52);
    ctx.fillStyle = "#fffdfa";
    ctx.font = "800 28px Nunito, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`Mẫu #${slotIndex + 1}`, 240, 527);
  }

  cachedCanvases.set(slotIndex, canvas);
  return canvas;
}
