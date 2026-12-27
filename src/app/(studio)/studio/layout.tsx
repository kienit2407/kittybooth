import "@/features/studio/components/capture/booth.css";
import "@/features/studio/views/desktop/desktop-capture.css";
import localFont from "next/font/local";
import type { ReactNode } from "react";

const beVietnamPro = localFont({
  src: [
    { path: "../../fonts/be-vietnam-pro-600.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/be-vietnam-pro-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-be-vietnam-pro",
  display: "swap", preload: false,
});
const quicksand = localFont({
  src: [
    { path: "../../fonts/quicksand-600.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/quicksand-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-quicksand",
  display: "swap", preload: false,
});
const mali = localFont({
  src: [
    { path: "../../fonts/mali-600.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/mali-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-mali",
  display: "swap", preload: false,
});
const coiny = localFont({ src: "../../fonts/coiny-400.woff2", weight: "400", variable: "--font-coiny", display: "swap", preload: false });
const sriracha = localFont({ src: "../../fonts/sriracha-400.woff2", weight: "400", variable: "--font-sriracha", display: "swap", preload: false });
const dancingScript = localFont({
  src: [
    { path: "../../fonts/dancing-script-600.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/dancing-script-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-dancing-script",
  display: "swap", preload: false,
});
const pacifico = localFont({ src: "../../fonts/pacifico-400.woff2", weight: "400", variable: "--font-pacifico", display: "swap", preload: false });
const charm = localFont({
  src: [
    { path: "../../fonts/charm-400.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/charm-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-charm",
  display: "swap", preload: false,
});
const pattaya = localFont({ src: "../../fonts/pattaya-400.woff2", weight: "400", variable: "--font-pattaya", display: "swap", preload: false });
const patrickHand = localFont({ src: "../../fonts/patrick-hand-400.woff2", weight: "400", variable: "--font-patrick-hand", display: "swap", preload: false });
const pangolin = localFont({ src: "../../fonts/pangolin-400.woff2", weight: "400", variable: "--font-pangolin", display: "swap", preload: false });
const amaticSc = localFont({ src: "../../fonts/amatic-sc-700.woff2", weight: "700", variable: "--font-amatic-sc", display: "swap", preload: false });
const playfairDisplay = localFont({
  src: [
    { path: "../../fonts/playfair-display-600.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/playfair-display-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-playfair-display",
  display: "swap", preload: false,
});
const fraunces = localFont({
  src: [
    { path: "../../fonts/fraunces-600.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/fraunces-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-fraunces",
  display: "swap", preload: false,
});
const vt323 = localFont({ src: "../../fonts/vt323-400.woff2", weight: "400", variable: "--font-vt323", display: "swap", preload: false });
const bangers = localFont({ src: "../../fonts/bangers-400.woff2", weight: "400", variable: "--font-bangers", display: "swap", preload: false });
const bungee = localFont({ src: "../../fonts/bungee-400.woff2", weight: "400", variable: "--font-bungee", display: "swap", preload: false });
const chakraPetch = localFont({
  src: [
    { path: "../../fonts/chakra-petch-600.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/chakra-petch-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-chakra-petch",
  display: "swap", preload: false,
});
const jetbrainsMono = localFont({
  src: [
    { path: "../../fonts/jetbrains-mono-600.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/jetbrains-mono-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-jetbrains-mono",
  display: "swap", preload: false,
});
const itim = localFont({ src: "../../fonts/itim-400.woff2", weight: "400", variable: "--font-itim", display: "swap", preload: false });
const comfortaa = localFont({
  src: [
    { path: "../../fonts/comfortaa-600.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/comfortaa-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-comfortaa",
  display: "swap", preload: false,
});
const lobster = localFont({ src: "../../fonts/lobster-400.woff2", weight: "400", variable: "--font-lobster", display: "swap", preload: false });
const greatVibes = localFont({ src: "../../fonts/great-vibes-400.woff2", weight: "400", variable: "--font-great-vibes", display: "swap", preload: false });
const mitr = localFont({
  src: [
    { path: "../../fonts/mitr-500.woff2", weight: "500", style: "normal" },
    { path: "../../fonts/mitr-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-mitr",
  display: "swap", preload: false,
});
const paytoneOne = localFont({ src: "../../fonts/paytone-one-400.woff2", weight: "400", variable: "--font-paytone-one", display: "swap", preload: false });
const oswald = localFont({
  src: [
    { path: "../../fonts/oswald-600.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/oswald-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-oswald",
  display: "swap", preload: false,
});
const lora = localFont({
  src: [
    { path: "../../fonts/lora-600.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/lora-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-lora",
  display: "swap", preload: false,
});
const merriweather = localFont({ src: "../../fonts/merriweather-700.woff2", weight: "700", variable: "--font-merriweather", display: "swap", preload: false });
const spaceGrotesk = localFont({
  src: [
    { path: "../../fonts/space-grotesk-600.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/space-grotesk-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-space-grotesk",
  display: "swap", preload: false,
});
const readexPro = localFont({
  src: [
    { path: "../../fonts/readex-pro-600.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/readex-pro-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-readex-pro",
  display: "swap", preload: false,
});
const bungeeShade = localFont({ src: "../../fonts/bungee-shade-400.woff2", weight: "400", variable: "--font-bungee-shade", display: "swap", preload: false });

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
