// Run with npx tsx scripts/render-booth-paper.ts after changing a built-in print size.
import { readFileSync } from "node:fs";
import sharp from "sharp";
import { boothPrints } from "../src/features/studio/core/booth-layout";

const css = readFileSync("src/app/globals.css", "utf8");
function ink(name: string) {
  const color = css.match(new RegExp("--kb-" + name + ": (#[a-fA-F0-9]+);"))?.[1];
  if (!color) throw new Error("Missing token " + name);
  return color;
}

async function render() {
  for (const frame of boothPrints) {
    const {canvasWidth:w,canvasHeight:h} = frame;
    const holes = frame.slots.map(s => {
      const [x,y,width,height] = [s.x*w,s.y*h,s.w*w,s.h*h].map(Math.round);
      return `M${x} ${y}h${width}v${height}h-${width}Z`;
    }).join("");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      <path fill="${ink("surface-card")}" fill-rule="evenodd" d="M0 0H${w}V${h}H0Z${holes}"/>
      <g transform="translate(${w/2} ${h-59})" fill="${ink("strawberry")}">
        <path d="M-180 0q-7-22 1-22l13 8h14l13-8q8 0 1 22c10 28-52 28-42 0"/>
        <path stroke="${ink("paper")}" stroke-width="5" stroke-linecap="round" d="M-167 0v2m15-2v2"/>
        <text x="34" y="17" font-family="Arial Rounded MT Bold, sans-serif" font-weight="bold" font-size="54" text-anchor="middle">KittyBooth</text>
      </g>
    </svg>`;
    await sharp(Buffer.from(svg)).png().toFile("public/" + frame.sourceFilename);
  }
}
void render();
