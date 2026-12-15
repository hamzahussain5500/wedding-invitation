// The 1200×630 link-preview image (WhatsApp, Facebook, X…), in the invitation's own look:
// deep emerald inside a fine double champagne frame, the couple's names stacked in Bodoni Moda,
// the diamond hairline and the month in spaced capitals. Everything important sits in the
// centre, so it still reads when an app crops the preview to a square.
// Generated once at build time from content.js and served as a static PNG (well under
// WhatsApp's ~300 KB limit). It shows no event details, because every guest shares it.
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { getCouple, getDateLine } from "@/lib/content.server";

export const dynamic = "force-static";

const GOLD = "#B39260";
const CHAMPAGNE = "#DCC79F";
const IVORY = "#F5F0E6";

const svgUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

/** Hairlines fading out on both sides of a small diamond (the site's one ornament). */
const rule = svgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="20" viewBox="0 0 240 20">
    <defs>
      <linearGradient id="l" gradientUnits="userSpaceOnUse" x1="0" x2="108" y1="0" y2="0"><stop offset="0" stop-color="${CHAMPAGNE}" stop-opacity="0"/><stop offset="1" stop-color="${CHAMPAGNE}"/></linearGradient>
      <linearGradient id="r" gradientUnits="userSpaceOnUse" x1="132" x2="240" y1="0" y2="0"><stop offset="0" stop-color="${CHAMPAGNE}"/><stop offset="1" stop-color="${CHAMPAGNE}" stop-opacity="0"/></linearGradient>
    </defs>
    <path d="M0 10H108" stroke="url(#l)" stroke-width="1.2"/><path d="M132 10H240" stroke="url(#r)" stroke-width="1.2"/>
    <rect x="115" y="5" width="10" height="10" fill="none" stroke="${CHAMPAGNE}" stroke-width="1.2" transform="rotate(45 120 10)"/>
  </svg>`,
);

export async function GET() {
  const couple = getCouple();
  const dateLine = getDateLine().en.toUpperCase();
  const fontDir = join(process.cwd(), "node_modules/@fontsource");
  const [bodoni, bodoniItalic, jost] = await Promise.all([
    readFile(join(fontDir, "bodoni-moda/files/bodoni-moda-latin-400-normal.woff")),
    readFile(join(fontDir, "bodoni-moda/files/bodoni-moda-latin-400-italic.woff")),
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
        {/* fine double frame, like the edge of a printed card */}
        <div style={{ position: "absolute", top: 22, left: 22, right: 22, bottom: 22, display: "flex", border: `1px solid ${CHAMPAGNE}`, opacity: 0.45 }} />
        <div style={{ position: "absolute", top: 28, left: 28, right: 28, bottom: 28, display: "flex", border: `1px solid ${CHAMPAGNE}`, opacity: 0.18 }} />

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          <div style={{ display: "flex", ...caps }}>THE WEDDING OF</div>
          <div style={{ display: "flex", marginTop: 26, fontFamily: "Bodoni", fontSize: nameSize, lineHeight: 1.05, color: IVORY }}>{couple.groom.en}</div>
          <div style={{ display: "flex", margin: "8px 0 4px", fontFamily: "Bodoni", fontStyle: "italic", fontSize: 46, lineHeight: 1.1, color: GOLD }}>&amp;</div>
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
        { name: "Bodoni", data: bodoni, weight: 400, style: "normal" },
        { name: "Bodoni", data: bodoniItalic, weight: 400, style: "italic" },
        { name: "Jost", data: jost, weight: 500, style: "normal" },
      ],
      headers: { "Cache-Control": "public, max-age=86400" },
    },
  );
}
