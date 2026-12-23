import {
  Amatic_SC,
  Bangers,
  Be_Vietnam_Pro,
  Bungee,
  Bungee_Shade,
  Chakra_Petch,
  Charm,
  Coiny,
  Comfortaa,
  Dancing_Script,
  Fraunces,
  Great_Vibes,
  Itim,
  JetBrains_Mono,
  Lobster,
  Lora,
  Mali,
  Merriweather,
  Mitr,
  Oswald,
  Pacifico,
  Pangolin,
  Patrick_Hand,
  Pattaya,
  Paytone_One,
  Playfair_Display,
  Quicksand,
  Readex_Pro,
  Space_Grotesk,
  Sriracha,
  VT323,
} from "next/font/google";
import type { ReactNode } from "react";

const beVietnamPro = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], weight: ["600", "700"], variable: "--font-be-vietnam-pro", display: "swap" });
const quicksand = Quicksand({ subsets: ["latin", "vietnamese"], weight: ["600", "700"], variable: "--font-quicksand", display: "swap" });
const mali = Mali({ subsets: ["latin", "vietnamese"], weight: ["600", "700"], variable: "--font-mali", display: "swap" });
const coiny = Coiny({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-coiny", display: "swap" });
const sriracha = Sriracha({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-sriracha", display: "swap" });
const dancingScript = Dancing_Script({ subsets: ["latin", "vietnamese"], weight: ["600", "700"], variable: "--font-dancing-script", display: "swap" });
const pacifico = Pacifico({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-pacifico", display: "swap" });
const charm = Charm({ subsets: ["latin", "vietnamese"], weight: ["400", "700"], variable: "--font-charm", display: "swap" });
const pattaya = Pattaya({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-pattaya", display: "swap" });
const patrickHand = Patrick_Hand({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-patrick-hand", display: "swap" });
const pangolin = Pangolin({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-pangolin", display: "swap" });
const amaticSc = Amatic_SC({ subsets: ["latin", "vietnamese"], weight: ["700"], variable: "--font-amatic-sc", display: "swap" });
const playfairDisplay = Playfair_Display({ subsets: ["latin", "vietnamese"], weight: ["600", "700"], variable: "--font-playfair-display", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin", "vietnamese"], weight: ["600", "700"], variable: "--font-fraunces", display: "swap" });
const vt323 = VT323({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-vt323", display: "swap" });
const bangers = Bangers({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-bangers", display: "swap" });
const bungee = Bungee({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-bungee", display: "swap" });
const chakraPetch = Chakra_Petch({ subsets: ["latin", "vietnamese"], weight: ["600", "700"], variable: "--font-chakra-petch", display: "swap" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin", "vietnamese"], weight: ["600", "700"], variable: "--font-jetbrains-mono", display: "swap" });

const itim = Itim({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-itim", display: "swap" });
const comfortaa = Comfortaa({ subsets: ["latin", "vietnamese"], weight: ["600", "700"], variable: "--font-comfortaa", display: "swap" });
const lobster = Lobster({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-lobster", display: "swap" });
const greatVibes = Great_Vibes({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-great-vibes", display: "swap" });
const mitr = Mitr({ subsets: ["latin", "vietnamese"], weight: ["500", "600"], variable: "--font-mitr", display: "swap" });
const paytoneOne = Paytone_One({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-paytone-one", display: "swap" });
const oswald = Oswald({ subsets: ["latin", "vietnamese"], weight: ["600", "700"], variable: "--font-oswald", display: "swap" });
const lora = Lora({ subsets: ["latin", "vietnamese"], weight: ["600", "700"], variable: "--font-lora", display: "swap" });
const merriweather = Merriweather({ subsets: ["latin", "vietnamese"], weight: ["700"], variable: "--font-merriweather", display: "swap" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin", "vietnamese"], weight: ["600", "700"], variable: "--font-space-grotesk", display: "swap" });
const readexPro = Readex_Pro({ subsets: ["latin", "vietnamese"], weight: ["600", "700"], variable: "--font-readex-pro", display: "swap" });
const bungeeShade = Bungee_Shade({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-bungee-shade", display: "swap" });

const STUDIO_EDITOR_FONT_CLASSES = [
  beVietnamPro.variable,
  quicksand.variable,
  mali.variable,
  coiny.variable,
  sriracha.variable,
  dancingScript.variable,
  pacifico.variable,
  charm.variable,
  pattaya.variable,
  patrickHand.variable,
  pangolin.variable,
  amaticSc.variable,
  playfairDisplay.variable,
  fraunces.variable,
  vt323.variable,
  bangers.variable,
  bungee.variable,
  chakraPetch.variable,
  jetbrainsMono.variable,
  itim.variable,
  comfortaa.variable,
  lobster.variable,
  greatVibes.variable,
  mitr.variable,
  paytoneOne.variable,
  oswald.variable,
  lora.variable,
  merriweather.variable,
  spaceGrotesk.variable,
  readexPro.variable,
  bungeeShade.variable,
].join(" ");

export default function StudioRouteLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div id="kb-studio-font-root" className={STUDIO_EDITOR_FONT_CLASSES}>
      {children}
    </div>
  );
}
