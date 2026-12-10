// The 1200×630 link-preview image (WhatsApp, Facebook, X…): monogram in a Mughal arch,
// with florals and the couple's names. Generated once at build time from content.js
// and served as a static PNG (kept well under WhatsApp's ~300 KB limit).
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { archPath, cuspedArchPath, petal, scallopRing } from "@/components/art/paths";
import { getCouple, getDateLine, getUi } from "@/lib/content.server";

export const dynamic = "force-static";

const GOLD = "#B48A3C";
const GOLD_INK = "#77560F";
const MAROON = "#74172A";
const IVORY = "#FBF7EE";

const svgUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

function tileStrip(width: number): string {
  const tiles = Array.from({ length: Math.ceil(width / 28) + 1 }, (_, i) => {
    const x = i * 28;
    return `<g transform="translate(${x} 1)"><rect x="8.5" y="8.5" width="11" height="11"/><rect x="8.5" y="8.5" width="11" height="11" transform="rotate(45 14 14)"/><circle cx="14" cy="14" r="1.8" fill="${GOLD}"/></g>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="30" viewBox="0 0 ${width} 30"><g fill="none" stroke="${GOLD}" stroke-width="1">${tiles}</g><path d="M0 .5H${width}M0 29.5H${width}" stroke="${GOLD}"/></svg>`;
}

function archArt(): string {
  const petals = Array.from({ length: 24 }, (_, i) => `<path d="${petal(14, 8)}" transform="rotate(${i * 15} 120 180) translate(120 96)"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="600" viewBox="0 0 240 300">
    <path d="${archPath(10, 28, 220, 268, 120)}" fill="#FFFDF8" stroke="${GOLD}" stroke-width="2"/>
    <g fill="none" stroke="${GOLD}" stroke-linejoin="round">
      <path d="${cuspedArchPath(24, 46, 192, 250, 104, 5)}" stroke-width="1.2"/>
      <path d="M120 28 V14" stroke-width="1.4"/><circle cx="120" cy="10" r="4" stroke-width="1.4"/>
      <path d="M0 296 H240" stroke-width="2"/>
      <g stroke="${GOLD_INK}" stroke-width="1">${petals}</g>
      <path d="${scallopRing(120, 180, 80, 36, 0, 0.7)}" stroke="${GOLD_INK}" stroke-width="1.1"/>
      <circle cx="120" cy="180" r="72" stroke="${GOLD_INK}" stroke-width="1.8"/>
    </g>
  </svg>`;
}

function marigold(r: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${r * 2 + 8}" height="${r * 2 + 8}" viewBox="${-r - 4} ${-r - 4} ${r * 2 + 8} ${r * 2 + 8}"><g fill="none" stroke="${GOLD}" stroke-width="1.6"><path d="${scallopRing(0, 0, r, 18, 0, 0.8)}"/><path d="${scallopRing(0, 0, r * 0.72, 14, 0.2, 0.8)}"/><path d="${scallopRing(0, 0, r * 0.46, 10, 0.1, 0.85)}"/></g><circle r="${r * 0.16}" fill="${GOLD}"/></svg>`;
}

export async function GET() {
  const couple = getCouple();
  const dateLine = getDateLine();
  const title = getUi().genericTitle.en;
  const cormorant = await readFile(
    join(process.cwd(), "node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff"),
  );
  const cormorantItalic = await readFile(
    join(process.cwd(), "node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff"),
  );

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: IVORY, fontFamily: "Cormorant" }}>
        <img src={svgUri(tileStrip(1200))} width={1200} height={30} alt="" />
        <div style={{ flex: 1, display: "flex", alignItems: "center", padding: "0 70px" }}>
          {/* arch + monogram */}
          <div style={{ position: "relative", display: "flex", width: 380, height: 475 }}>
            <img src={svgUri(archArt())} width={380} height={475} alt="" />
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 238,
                width: 380,
                display: "flex",
                justifyContent: "center",
                alignItems: "baseline",
                color: GOLD_INK,
                fontSize: 92,
              }}
            >
              <span>{couple.initials[0]}</span>
              <span style={{ fontSize: 44, fontStyle: "italic", margin: "0 8px" }}>&amp;</span>
              <span>{couple.initials[1]}</span>
            </div>
          </div>
          {/* text */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", marginLeft: 50, textAlign: "center" }}>
            <div style={{ fontSize: 30, letterSpacing: 6, color: GOLD_INK, textTransform: "uppercase" }}>{title}</div>
            <div style={{ width: 300, height: 2, background: GOLD, margin: "22px 0 18px", opacity: 0.6 }} />
            <div style={{ fontSize: 74, color: "#2A2118", lineHeight: 1.1 }}>{couple.groom.en}</div>
            <div style={{ fontSize: 50, fontStyle: "italic", color: GOLD_INK, margin: "4px 0" }}>&amp;</div>
            <div style={{ fontSize: 74, color: "#2A2118", lineHeight: 1.1 }}>{couple.bride.en}</div>
            <div style={{ width: 300, height: 2, background: GOLD, margin: "22px 0 18px", opacity: 0.6 }} />
            <div style={{ fontSize: 34, color: MAROON, letterSpacing: 2 }}>{dateLine.en}</div>
            <div style={{ display: "flex", marginTop: 24, gap: 26 }}>
              <img src={svgUri(marigold(20))} width={48} height={48} alt="" />
              <img src={svgUri(marigold(26))} width={60} height={60} alt="" />
              <img src={svgUri(marigold(20))} width={48} height={48} alt="" />
            </div>
          </div>
        </div>
        <img src={svgUri(tileStrip(1200))} width={1200} height={30} alt="" />
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Cormorant", data: cormorant, weight: 600, style: "normal" },
        { name: "Cormorant", data: cormorantItalic, weight: 500, style: "italic" },
      ],
      headers: { "Cache-Control": "public, max-age=86400" },
    },
  );
}
