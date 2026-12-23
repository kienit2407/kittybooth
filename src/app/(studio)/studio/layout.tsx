import {
  Amatic_SC,
  Bangers,
  Be_Vietnam_Pro,
  Bungee,
  Chakra_Petch,
  Charm,
  Coiny,
  Dancing_Script,
  Fraunces,
  JetBrains_Mono,
  Mali,
  Pacifico,
  Pangolin,
  Patrick_Hand,
  Pattaya,
  Playfair_Display,
  Quicksand,
  Sriracha,
  VT323,
} from "next/font/google";
import type { ReactNode } from "react";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  variable: "--font-be-vietnam-pro",
  display: "swap",
});

const quicksand = Quicksand({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  variable: "--font-quicksand",
  display: "swap",
});

const mali = Mali({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  variable: "--font-mali",
  display: "swap",
});

const coiny = Coiny({
  subsets: ["latin", "vietnamese"],
  weight: "400",
  variable: "--font-coiny",
  display: "swap",
});

const sriracha = Sriracha({
  subsets: ["latin", "vietnamese"],
  weight: "400",
  variable: "--font-sriracha",
  display: "swap",
});

const dancingScript = Dancing_Script({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  variable: "--font-dancing-script",
  display: "swap",
});

const pacifico = Pacifico({
  subsets: ["latin", "vietnamese"],
  weight: "400",
  variable: "--font-pacifico",
  display: "swap",
});

const charm = Charm({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "700"],
  variable: "--font-charm",
  display: "swap",
});

const pattaya = Pattaya({
  subsets: ["latin", "vietnamese"],
  weight: "400",
  variable: "--font-pattaya",
  display: "swap",
});

const patrickHand = Patrick_Hand({
  subsets: ["latin", "vietnamese"],
  weight: "400",
  variable: "--font-patrick-hand",
  display: "swap",
});

const pangolin = Pangolin({
  subsets: ["latin", "vietnamese"],
  weight: "400",
  variable: "--font-pangolin",
  display: "swap",
});

const amaticSc = Amatic_SC({
  subsets: ["latin", "vietnamese"],
  weight: ["700"],
  variable: "--font-amatic-sc",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  variable: "--font-playfair-display",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

const vt323 = VT323({
  subsets: ["latin", "vietnamese"],
  weight: "400",
  variable: "--font-vt323",
  display: "swap",
});

const bangers = Bangers({
  subsets: ["latin", "vietnamese"],
  weight: "400",
  variable: "--font-bangers",
  display: "swap",
});

const bungee = Bungee({
  subsets: ["latin", "vietnamese"],
  weight: "400",
  variable: "--font-bungee",
  display: "swap",
});

const chakraPetch = Chakra_Petch({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  variable: "--font-chakra-petch",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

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
