// The 1200×630 link-preview image (WhatsApp, Facebook, X…), in the invitation's own look:
// deep emerald inside one fine champagne frame, the large faint eight-point star behind the
// couple's names (stacked in Bodoni Moda 500, an upright "&" between short hairlines), the star
// hairline and the month in spaced capitals. Everything important sits in the centre, so it
// still reads when an app crops the preview to a square.
// Generated once at build time from content.js and served as a static PNG (well under
// WhatsApp's ~300 KB limit). It shows no event details, because every guest shares it.
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { jasmineCornerSvg } from "@/components/Jasmine";
import { getCouple, getDateLine } from "@/lib/content.server";

export const dynamic = "force-static";

const GOLD = "#B39260";
const CHAMPAGNE = "#DCC79F";
const IVORY = "#F5F0E6";

const svgUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

/** Hairlines fading out on both sides of the small eight-point star (the site's motif). */
const rule = svgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="20" viewBox="0 0 240 20">
    <defs>
      <linearGradient id="l" gradientUnits="userSpaceOnUse" x1="0" x2="103" y1="0" y2="0"><stop offset="0" stop-color="${CHAMPAGNE}" stop-opacity="0"/><stop offset="1" stop-color="${CHAMPAGNE}"/></linearGradient>
      <linearGradient id="r" gradientUnits="userSpaceOnUse" x1="137" x2="240" y1="0" y2="0"><stop offset="0" stop-color="${CHAMPAGNE}"/><stop offset="1" stop-color="${CHAMPAGNE}" stop-opacity="0"/></linearGradient>
    </defs>
    <path d="M0 10H103" stroke="url(#l)" stroke-width="1.2"/><path d="M137 10H240" stroke="url(#r)" stroke-width="1.2"/>
    <path transform="translate(108 -2)" fill="none" stroke="${CHAMPAGNE}" stroke-width="1.3" d="M12 3.5 14.49 6H18v3.51L20.5 12 18 14.49V18h-3.51L12 20.5 9.51 18H6v-3.51L3.5 12 6 9.51V6h3.51Z"/>
  </svg>`,
);

/** The large, faint star in two rings that sits behind the names (as on the cover). */
const bigMotif = svgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 200 200">
    <g fill="none" stroke="${CHAMPAGNE}" stroke-width="0.45">
      <circle cx="100" cy="100" r="96"/><circle cx="100" cy="100" r="88"/>
      <rect x="40" y="40" width="120" height="120"/><rect x="40" y="40" width="120" height="120" transform="rotate(45 100 100)"/>
      <circle cx="100" cy="100" r="56"/>
    </g>
  </svg>`,
);

/** A short hairline beside the "&", strongest next to it and fading outwards. */
const ampLine = (side: "l" | "r") =>
  svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="4" viewBox="0 0 60 4"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="${side === "l" ? 0 : 60}" x2="${side === "l" ? 60 : 0}" y1="0" y2="0"><stop offset="0" stop-color="${GOLD}" stop-opacity="0"/><stop offset="1" stop-color="${GOLD}"/></linearGradient></defs><path d="M0 2H60" stroke="url(#g)" stroke-width="1.4"/></svg>`,
  );

/** The jasmine sprig from the cover's corners. */
const jasmine = svgUri(jasmineCornerSvg({ line: CHAMPAGNE, leaf: CHAMPAGNE, bloom: "#FBF7EE", eye: GOLD }));

export async function GET() {
  const couple = getCouple();
  const dateLine = getDateLine().en.toUpperCase();
  const fontDir = join(process.cwd(), "node_modules/@fontsource");
  const [bodoni, jost] = await Promise.all([
    readFile(join(fontDir, "bodoni-moda/files/bodoni-moda-latin-500-normal.woff")),
    readFile(join(fontDir, "jost/files/jost-latin-500-normal.woff")),
  ]);

  // Names stacked; shrink gently for long names so they never touch the frame.
  const longest = Math.max(couple.groom.en.length, couple.bride.en.length, 1);
  const nameSize = Math.max(56, Math.min(88, Math.round(1450 / longest)));
  const caps = { fontFamily: "Jost", fontSize: 20, letterSpacing: 8, paddingLeft: 8, color: CHAMPAGNE } as const;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#14302A",
          backgroundImage: "radial-gradient(ellipse at 50% 0%, #2a5449 0%, #183a32 45%, #11291f 100%)",
        }}
      >
        {/* one fine frame, and the faint star behind the names */}
        <div style={{ position: "absolute", top: 22, left: 22, right: 22, bottom: 22, display: "flex", border: `1px solid ${CHAMPAGNE}`, opacity: 0.32 }} />
        <img src={bigMotif} width={600} height={600} alt="" style={{ position: "absolute", top: 15, left: 300, opacity: 0.16 }} />
        {/* jasmine sprigs in two corners, as on the cover */}
        <img src={jasmine} width={230} height={230} alt="" style={{ position: "absolute", top: 28, left: 28, opacity: 0.92 }} />
        <img src={jasmine} width={230} height={230} alt="" style={{ position: "absolute", bottom: 28, right: 28, opacity: 0.92, transform: "rotate(180deg)" }} />

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          <div style={{ display: "flex", ...caps }}>THE WEDDING OF</div>
          <div style={{ display: "flex", marginTop: 26, fontFamily: "Bodoni", fontSize: nameSize, lineHeight: 1.05, color: IVORY }}>{couple.groom.en}</div>
          <div style={{ display: "flex", alignItems: "center", margin: "10px 0 6px" }}>
            <img src={ampLine("l")} width={60} height={4} alt="" />
            <div style={{ display: "flex", margin: "0 22px", fontFamily: "Bodoni", fontSize: 44, lineHeight: 1.1, color: GOLD }}>&amp;</div>
            <img src={ampLine("r")} width={60} height={4} alt="" />
          </div>
          <div style={{ display: "flex", fontFamily: "Bodoni", fontSize: nameSize, lineHeight: 1.05, color: IVORY }}>{couple.bride.en}</div>
          <img src={rule} width={240} height={20} alt="" style={{ marginTop: 34 }} />
          <div style={{ display: "flex", marginTop: 20, ...caps }}>{dateLine}</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Bodoni", data: bodoni, weight: 500, style: "normal" },
        { name: "Jost", data: jost, weight: 500, style: "normal" },
      ],
      headers: { "Cache-Control": "public, max-age=86400" },
    },
  );
}
