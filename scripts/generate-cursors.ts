import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const OUT_DIR = resolve(process.cwd(), "public/cursors");
mkdirSync(OUT_DIR, { recursive: true });

const CURSORS: Record<string, string> = {
  "kitty-default": `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">
    <g filter="drop-shadow(0 2px 2px rgba(47,38,35,0.22))">
      <path d="M12 10C15 6 22 8 24 14L27 11C31 8 38 11 38 17L41 16C46 15 51 20 49 26C54 30 53 39 47 44C41 51 27 54 19 48C12 43 10 34 11 26C9 21 8 14 12 10Z" fill="#FFF7EB" stroke="#402C28" stroke-width="3.2" stroke-linejoin="round"/>
      <ellipse cx="19" cy="18" rx="4.2" ry="5.4" transform="rotate(-18 19 18)" fill="#F39BA8"/>
      <ellipse cx="30" cy="17" rx="4.2" ry="5.4" transform="rotate(4 30 17)" fill="#F39BA8"/>
      <ellipse cx="40" cy="23" rx="4.2" ry="5.2" transform="rotate(24 40 23)" fill="#F39BA8"/>
      <path d="M20 33C20 27 32 26 36 31C40 36 36 44 29 44C22 44 19 39 20 33Z" fill="#F39BA8"/>
    </g>
  </svg>`,

  "kitty-pointer": `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">
    <g filter="drop-shadow(0 2px 2px rgba(47,38,35,0.24))">
      <path d="M22 8C26 7 30 10 30 15V22C33 20 38 21 39 25C43 24 47 26 48 31C51 32 53 36 51 42C48 51 37 56 26 54C16 52 12 43 13 33C13 28 16 25 18 23V15C18 11 19 8.5 22 8Z" fill="#FFF7EB" stroke="#402C28" stroke-width="3.2" stroke-linejoin="round"/>
      <ellipse cx="24" cy="15" rx="3.8" ry="4.8" fill="#EE6C7F"/>
      <ellipse cx="34" cy="26" rx="3.4" ry="4.2" transform="rotate(10 34 26)" fill="#F39BA8"/>
      <ellipse cx="42" cy="31" rx="3.2" ry="4" transform="rotate(18 42 31)" fill="#F39BA8"/>
      <path d="M22 38C22 33 34 32 38 37C41 42 36 48 29 48C23 48 21 43 22 38Z" fill="#EE6C7F"/>
      <path d="M11 8L12.6 12.4L17 14L12.6 15.6L11 20L9.4 15.6L5 14L9.4 12.4Z" fill="#F6C959" stroke="#402C28" stroke-width="1.6" stroke-linejoin="round"/>
    </g>
  </svg>`,

  "kitty-text": `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">
    <g filter="drop-shadow(0 1px 1.5px rgba(47,38,35,0.22))">
      <path d="M23 15L26 8L30 13H34L38 8L41 15" stroke="#402C28" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="#FFF7EB"/>
      <path d="M32 15V49" stroke="#402C28" stroke-width="3.8" stroke-linecap="round"/>
      <path d="M24 49H40" stroke="#402C28" stroke-width="3.6" stroke-linecap="round"/>
      <circle cx="32" cy="15" r="2.2" fill="#EE6C7F"/>
    </g>
  </svg>`,

  "kitty-wait": `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">
    <g filter="drop-shadow(0 2px 2px rgba(47,38,35,0.22))">
      <path d="M12 12C15 8 22 10 24 16L27 13C31 10 38 13 38 19L41 18C46 17 50 22 48 28C52 32 51 40 45 45C39 51 27 53 19 48C13 43 11 35 12 27C10 22 9 16 12 12Z" fill="#FFF7EB" stroke="#402C28" stroke-width="3.2" stroke-linejoin="round"/>
      <ellipse cx="19" cy="20" rx="4" ry="5" transform="rotate(-16 19 20)" fill="#F39BA8"/>
      <ellipse cx="30" cy="19" rx="4" ry="5" transform="rotate(4 30 19)" fill="#F39BA8"/>
      <path d="M21 34C21 29 32 28 36 33C39 38 35 44 29 44C23 44 20 39 21 34Z" fill="#F39BA8"/>
      <path d="M49 38L51.5 44.5L58 47L51.5 49.5L49 56L46.5 49.5L40 47L46.5 44.5Z" fill="#F6C959" stroke="#402C28" stroke-width="2" stroke-linejoin="round"/>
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
