// The 1200×630 link-preview image (WhatsApp, Facebook, X…), in the invitation's own look:
// a full moon glowing on maroon velvet inside a fine gold frame, the couple's names in
// Cormorant italic and the date in spaced capitals. Everything important sits in the centre,
// so it still reads when an app crops the preview to a square.
// Generated once at build time from content.js and served as a static PNG (well under
// WhatsApp's ~300 KB limit). The moon is src/og/moon.png.
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { getCouple, getDateLine } from "@/lib/content.server";

export const dynamic = "force-static";

const GOLD = "#C9A24A";
const GOLD_SOFT = "#E6CC8E";
const IVORY = "#F3E3BF";

const svgUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

/** Hairlines fading out on both sides of an eight-pointed star (the site's divider). */
const flourish = svgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="30" viewBox="0 0 320 28">
    <defs>
      <linearGradient id="l" gradientUnits="userSpaceOnUse" x1="8" x2="126" y1="0" y2="0"><stop offset="0" stop-color="${GOLD}" stop-opacity="0"/><stop offset="1" stop-color="${GOLD}"/></linearGradient>
      <linearGradient id="r" gradientUnits="userSpaceOnUse" x1="194" x2="312" y1="0" y2="0"><stop offset="0" stop-color="${GOLD}"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></linearGradient>
    </defs>
    <path d="M8 14H126" stroke="url(#l)" stroke-width="1"/><path d="M194 14H312" stroke="url(#r)" stroke-width="1"/>
    <g fill="none" stroke="${GOLD}" stroke-width="1" stroke-linejoin="round">
      <path d="M128 14C136 8 144 8 148 14C144 20 136 20 128 14Z"/><path d="M192 14C184 8 176 8 172 14C176 20 184 20 192 14Z"/>
      <rect x="153" y="7" width="14" height="14"/><rect x="153" y="7" width="14" height="14" transform="rotate(45 160 14)"/>
    </g>
    <circle cx="160" cy="14" r="2" fill="${GOLD}"/>
  </svg>`,
);

/** A small cusped-arch corner ornament for the frame. */
const corner = (rotate: number) =>
  svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="70" height="70" viewBox="0 0 70 70"><g transform="rotate(${rotate} 35 35)" fill="none" stroke="${GOLD}" stroke-width="1.2"><path d="M4 66V30C4 15 15 4 30 4H66"/><path d="M12 66V34C12 21 21 12 34 12H66" opacity="0.5"/><circle cx="22" cy="22" r="3" fill="${GOLD}" stroke="none"/></g></svg>`,
  );

export async function GET() {
  const couple = getCouple();
  const dateLine = getDateLine().en.toUpperCase();
  const fontDir = join(process.cwd(), "node_modules/@fontsource");
  const [cormorantItalic, jost, moon] = await Promise.all([
    readFile(join(fontDir, "cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff")),
    readFile(join(fontDir, "jost/files/jost-latin-500-normal.woff")),
    readFile(join(process.cwd(), "src/og/moon.png")),
  ]);
  const moonUri = `data:image/png;base64,${moon.toString("base64")}`;

  // Names on one line; shrink gently for long names so they never touch the frame.
  const names = `${couple.groom.en} & ${couple.bride.en}`;
  const nameSize = Math.max(54, Math.min(92, Math.round(2050 / Math.max(names.length, 1))));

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
          backgroundColor: "#2a0a0e",
          backgroundImage: "radial-gradient(ellipse at 50% 34%, #6a1d27 0%, #43111a 42%, #22070b 100%)",
        }}
      >
        {/* fine double gold frame */}
        <div style={{ position: "absolute", top: 24, left: 24, right: 24, bottom: 24, display: "flex", border: `1px solid ${GOLD}`, opacity: 0.75 }} />
        <div style={{ position: "absolute", top: 32, left: 32, right: 32, bottom: 32, display: "flex", border: `1px solid ${GOLD}`, opacity: 0.35 }} />
        <img src={corner(0)} width={70} height={70} alt="" style={{ position: "absolute", top: 40, left: 40 }} />
        <img src={corner(90)} width={70} height={70} alt="" style={{ position: "absolute", top: 40, right: 40 }} />
        <img src={corner(270)} width={70} height={70} alt="" style={{ position: "absolute", bottom: 40, left: 40 }} />
        <img src={corner(180)} width={70} height={70} alt="" style={{ position: "absolute", bottom: 40, right: 40 }} />

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          {/* the moon, with its glow */}
          <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", width: 300, height: 190 }}>
            <div
              style={{
                position: "absolute",
                top: -55,
                left: 0,
                width: 300,
                height: 300,
                display: "flex",
                backgroundImage: "radial-gradient(circle, rgba(255,222,160,0.30) 0%, rgba(255,210,140,0.10) 38%, rgba(255,210,140,0) 66%)",
              }}
            />
            <img src={moonUri} width={150} height={148} alt="" />
          </div>
          <div style={{ display: "flex", marginTop: 14, fontFamily: "Jost", fontSize: 19, letterSpacing: 7, color: GOLD_SOFT }}>
            THE WEDDING CELEBRATIONS OF
          </div>
          <div style={{ display: "flex", marginTop: 6, fontFamily: "Cormorant", fontStyle: "italic", fontSize: nameSize, lineHeight: 1.15, color: IVORY }}>
            {names}
          </div>
          <img src={flourish} width={420} height={30} alt="" style={{ marginTop: 10 }} />
          <div style={{ display: "flex", marginTop: 14, fontFamily: "Jost", fontSize: 21, letterSpacing: 8, color: "#EADCC0" }}>{dateLine}</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Cormorant", data: cormorantItalic, weight: 500, style: "italic" },
        { name: "Jost", data: jost, weight: 500, style: "normal" },
      ],
      headers: { "Cache-Control": "public, max-age=86400" },
    },
  );
}
