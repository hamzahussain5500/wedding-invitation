// Self-hosted fonts (copied / subsetted by scripts/prepare.mjs). All SIL Open Font License.
//
// The type system, in one sentence: Marcellus, a regal serif cut like a carved inscription
// (solid strokes, no italic), for the display moments (names, event names, the big date numerals,
// the dua), and Jost, a clean geometric sans, for everything people read: lines, labels, buttons.
import localFont from "next/font/local";

// Display: names, event names, numerals, the dua. Deliberately no italic.
export const display = localFont({
  src: [{ path: "../fonts/marcellus-400.woff2", weight: "400", style: "normal" }],
  variable: "--font-display",
  display: "swap",
  // (no names starting with a digit here, e.g. "Trajan 3": next/font writes them unquoted,
  // which makes the whole font-family invalid)
  fallback: ["Georgia", "serif"],
});

// The couple's names only: Cinzel Decorative 700, regal capitals with fine flourishes (fancy,
// but upright and easy to read; no script or calligraphy).
export const names = localFont({
  src: [{ path: "../fonts/cinzel-decorative-700.woff2", weight: "700", style: "normal" }],
  variable: "--font-names",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

// Reading text, labels and buttons.
export const sans = localFont({
  src: [
    { path: "../fonts/jost-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/jost-500.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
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
