// Self-hosted fonts (copied / subsetted by scripts/prepare.mjs). All SIL Open Font License.
//
// The type system, in one sentence: Cormorant Garamond for everything that should feel
// engraved and ceremonial (names, headings, the dua), EB Garamond for reading, and a quiet
// tracked Jost for small labels and buttons, the contemporary note.
import localFont from "next/font/local";

// Display: names (italic), event names, section titles, the dua.
export const display = localFont({
  src: [
    { path: "../fonts/cormorant-500.woff2", weight: "500", style: "normal" },
    { path: "../fonts/cormorant-600.woff2", weight: "600", style: "normal" },
    { path: "../fonts/cormorant-500-italic.woff2", weight: "500", style: "italic" },
  ],
  variable: "--font-display",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

// Body: a classic book face that stays readable for older relatives.
export const body = localFont({
  src: [
    { path: "../fonts/ebgaramond-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/ebgaramond-400-italic.woff2", weight: "400", style: "italic" },
    { path: "../fonts/ebgaramond-500.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-body",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

// Labels and buttons: small, spaced capitals.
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
