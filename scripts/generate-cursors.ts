import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const OUT_DIR = resolve(process.cwd(), "public/cursors");
mkdirSync(OUT_DIR, { recursive: true });

const CURSORS: Record<string, string> = {
  // Default cursor: Crisp cream pointer arrow (tip at 4,3) + cute mini KittyBooth cat face badge attached at bottom-right
  "kitty-default": `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">
    <g filter="drop-shadow(0 2px 2px rgba(47,38,35,0.22))">
      <!-- Crisp pointer arrow -->
      <path d="M8 6L8 42L17.5 33L24 46L30.5 42.5L24 29.5L36 28.5L8 6Z" fill="#FFF7EB" stroke="#402C28" stroke-width="3.2" stroke-linejoin="round"/>
      <!-- Attached mini KittyBooth calico cat face badge -->
      <g transform="translate(26 28)">
        <path d="M5 9L4 2.5L11 6.5C13.5 5.6 18.5 5.6 21 6.5L28 2.5L27 9C29.5 11.5 31 15 30 19.5C28.5 26 22 29 16 29C10 29 3.5 26 2 19.5C1 15 2.5 11.5 5 9Z" fill="#FFF7EB" stroke="#402C28" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M5.5 4.5L10.5 7.5C8.5 10 6.5 11.5 4.8 12.5L5.5 4.5Z" fill="#F1B388"/>
        <circle cx="11.5" cy="17" r="2" fill="#3B2A26"/>
        <circle cx="20.5" cy="17" r="2" fill="#3B2A26"/>
        <ellipse cx="7.8" cy="20.5" rx="2.4" ry="1.4" fill="#F28EA0" opacity="0.8"/>
        <ellipse cx="24.2" cy="20.5" rx="2.4" ry="1.4" fill="#F28EA0" opacity="0.8"/>
        <ellipse cx="16" cy="19.5" rx="1.6" ry="1.2" fill="#EE6C7F"/>
      </g>
    </g>
  </svg>`,

  // Pointer / Hover cursor: Round, plump natural cat paw tilted slightly left (-22deg)
  "kitty-pointer": `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">
    <g transform="rotate(-22 32 32)" filter="drop-shadow(0 2px 2px rgba(47,38,35,0.24))">
      <path d="M14 26C11 19 15 11 22 11C25 11 27.5 12.5 29 14.5C30.5 11 34 8.5 38 9C44 9.5 48 14.5 46.5 20.5C52 21.5 55.5 27 54 33.5C52.5 40 48.5 49 41 53.5C34 57.5 22 57 16 50C10.5 43.5 10.5 33 14 26Z" fill="#FFF7EB" stroke="#402C28" stroke-width="3.2" stroke-linejoin="round"/>
      <ellipse cx="22.5" cy="20" rx="4.2" ry="5.5" transform="rotate(-16 22.5 20)" fill="#F39BA8"/>
      <ellipse cx="35.5" cy="18.5" rx="4.4" ry="5.8" transform="rotate(6 35.5 18.5)" fill="#F39BA8"/>
      <ellipse cx="45.5" cy="28" rx="4.2" ry="5.4" transform="rotate(26 45.5 28)" fill="#F39BA8"/>
      <path d="M21 38C21 31.5 34.5 30.5 39 36C43 41 38.5 49 30.5 49C23 49 20 43.5 21 38Z" fill="#EE6C7F"/>
    </g>
  </svg>`,

  // Text cursor: Crisp vertical I-beam with tiny cat ears on top
  "kitty-text": `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">
    <g filter="drop-shadow(0 1px 1.5px rgba(47,38,35,0.22))">
      <path d="M23 15L26 8L30 13H34L38 8L41 15" stroke="#402C28" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="#FFF7EB"/>
      <path d="M32 15V49" stroke="#402C28" stroke-width="3.8" stroke-linecap="round"/>
      <path d="M24 49H40" stroke="#402C28" stroke-width="3.6" stroke-linecap="round"/>
      <circle cx="32" cy="15" r="2.2" fill="#EE6C7F"/>
    </g>
  </svg>`,

  // Wait cursor: Pointer arrow + mini happy cat face + golden star
  "kitty-wait": `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">
    <g filter="drop-shadow(0 2px 2px rgba(47,38,35,0.22))">
      <path d="M8 6L8 42L17.5 33L24 46L30.5 42.5L24 29.5L36 28.5L8 6Z" fill="#FFF7EB" stroke="#402C28" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M46 34L48.8 41.2L56 44L48.8 46.8L46 54L43.2 46.8L36 44L43.2 41.2Z" fill="#F6C959" stroke="#402C28" stroke-width="2" stroke-linejoin="round"/>
    </g>
  </svg>`,
};

async function run() {
  for (const [name, svg] of Object.entries(CURSORS)) {
    const buf = Buffer.from(svg);
    await sharp(buf).resize(32, 32).png().toFile(resolve(OUT_DIR, `${name}.png`));
    await sharp(buf).resize(64, 64).png().toFile(resolve(OUT_DIR, `${name}-2x.png`));
  }
  console.log("Generated Retina KittyBooth cursors in public/cursors/");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
