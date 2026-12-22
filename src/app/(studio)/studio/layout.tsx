import {
  Bangers,
  Dancing_Script,
  Pacifico,
  Patrick_Hand,
  Playfair_Display,
  Quicksand,
  VT323,
} from "next/font/google";
import type { ReactNode } from "react";

const quicksand = Quicksand({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  variable: "--font-quicksand",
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

const patrickHand = Patrick_Hand({
  subsets: ["latin", "vietnamese"],
  weight: "400",
  variable: "--font-patrick-hand",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  variable: "--font-playfair-display",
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

const STUDIO_EDITOR_FONT_CLASSES = [
  quicksand.variable,
  dancingScript.variable,
  pacifico.variable,
  patrickHand.variable,
  playfairDisplay.variable,
  vt323.variable,
  bangers.variable,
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
