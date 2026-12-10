// Self-hosted, subsetted fonts (built by scripts/prepare.mjs). All SIL Open Font License.
import localFont from "next/font/local";

// Engraved Roman capitals for headings and event names (Mughal-era grandeur).
export const display = localFont({
  src: [
    { path: "../fonts/cinzel-600.woff2", weight: "600" },
    { path: "../fonts/cinzel-700.woff2", weight: "700" },
  ],
  variable: "--font-display",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

// Calligraphic script for the couple's names, greetings and the dua.
export const script = localFont({
  src: "../fonts/pinyon-script.woff2",
  weight: "400",
  variable: "--font-script",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

// Warm, very readable book serif for body text (older relatives first).
export const body = localFont({
  src: [
    { path: "../fonts/lora-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/lora-400-italic.woff2", weight: "400", style: "italic" },
    { path: "../fonts/lora-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-body",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

// Urdu body (Noto Nastaliq): fetched only when Urdu text is on screen.
export const urdu = localFont({
  src: "../fonts/urdu-nastaliq.woff2",
  weight: "400",
  variable: "--font-urdu",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  fallback: ["Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", "Noto Naskh Arabic", "serif"],
});

// Urdu display (Gulzar, a calligraphic Nastaliq) for names and headings.
export const urduDisplay = localFont({
  src: "../fonts/urdu-gulzar.woff2",
  weight: "400",
  variable: "--font-urdu-display",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  fallback: ["Noto Nastaliq Urdu", "serif"],
});

// Arabic Bismillah only (about 20 KB).
export const bismillah = localFont({
  src: "../fonts/bismillah-amiri.woff2",
  weight: "400",
  variable: "--font-bismillah",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  fallback: ["Amiri", "Noto Naskh Arabic", "serif"],
});
