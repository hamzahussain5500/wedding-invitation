// The 1200×630 link-preview image (WhatsApp, Facebook, X…), in the invitation's own look:
// deep maroon inside a fine double gold frame, the marigold garland across the top, the faint
// gold mandala behind the couple's names (stacked in Pinyon Script capitals, in dark gold foil), the marigold divider
// and the month in spaced capitals. Everything important sits in the centre, so it still reads
// when an app crops the preview to a square.
// Generated once at build time from content.js and served as a static PNG (well under
// WhatsApp's ~300 KB limit). It shows no event details, because every guest shares it.
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { mandalaSvg, marigoldSvg, toranSvg } from "@/components/Shahi";
import { getCouple, getDateLine } from "@/lib/content.server";

export const dynamic = "force-static";

const GOLD = "#C9A14A";
const GOLD_LIGHT = "#ECD08A";
const IVORY = "#FBF3E2";

const svgUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

const toran = svgUri(toranSvg(820)); // drawn 820 px wide, shown at 1200 (bigger flowers)
const mandala = svgUri(mandalaSvg(GOLD_LIGHT));
const flower = svgUri(marigoldSvg(22));

/** A gold line fading outwards, for either side of the "&" and the divider. */
const line = (side: "l" | "r", w: number) =>
  svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="4" viewBox="0 0 ${w} 4"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="${side === "l" ? 0 : w}" x2="${side === "l" ? w : 0}" y1="0" y2="0"><stop offset="0" stop-color="${GOLD}" stop-opacity="0"/><stop offset="1" stop-color="${GOLD}"/></linearGradient></defs><path d="M0 2H${w}" stroke="url(#g)" stroke-width="1.4"/></svg>`,
  );

export async function GET() {
  const couple = getCouple();
  const dateLine = getDateLine().en.toUpperCase();
  const fontDir = join(process.cwd(), "node_modules/@fontsource");
  const [marcellus, pinyon, jost] = await Promise.all([
    readFile(join(fontDir, "marcellus/files/marcellus-latin-400-normal.woff")),
    readFile(join(fontDir, "pinyon-script/files/pinyon-script-latin-400-normal.woff")),
    readFile(join(fontDir, "jost/files/jost-latin-500-normal.woff")),
  ]);

  // Names stacked; shrink gently for long names so they never touch the frame.
  const longest = Math.max(couple.groom.en.length, couple.bride.en.length, 1);
  const nameSize = Math.max(52, Math.min(80, Math.round(1050 / longest)));
  // dark, luxurious gold foil, as on the cover
  const foil = {
    fontFamily: "Pinyon",
    fontWeight: 400,
    fontSize: nameSize,
    lineHeight: 1.15,
    color: "transparent",
    backgroundImage: "linear-gradient(180deg, #f8e29c 0%, #e8bf66 24%, #c48e30 46%, #a46f1e 57%, #c99539 71%, #edcb78 89%, #f6de96 100%)",
    backgroundClip: "text",
    textTransform: "uppercase",
    letterSpacing: -2,
    transform: "skewX(15deg)",
    padding: "0 40px", // keeps the script's swashes inside the gold
  } as const;
  const caps = { fontFamily: "Jost", fontSize: 19, letterSpacing: 8, paddingLeft: 8, color: GOLD_LIGHT } as const;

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
          backgroundColor: "#5E1020",
          backgroundImage: "radial-gradient(ellipse at 50% 45%, #8c2439 0%, #6a1426 45%, #3a0812 100%)",
        }}
      >
        {/* fine double gold frame */}
        <div style={{ position: "absolute", top: 20, left: 20, right: 20, bottom: 20, display: "flex", border: `1.5px solid ${GOLD}`, opacity: 0.8 }} />
        <div style={{ position: "absolute", top: 27, left: 27, right: 27, bottom: 27, display: "flex", border: `1px solid ${GOLD}`, opacity: 0.4 }} />
        {/* the mandala behind the names, and the garland across the top */}
        <img src={mandala} width={560} height={560} alt="" style={{ position: "absolute", top: 70, left: 320, opacity: 0.14 }} />
        <img src={toran} width={1200} height={164} alt="" style={{ position: "absolute", top: 0, left: 0 }} />

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", marginTop: 96 }}>
          <div style={{ display: "flex", ...caps }}>THE WEDDING OF</div>
          <div style={{ display: "flex", marginTop: 22, ...foil }}>{couple.groom.en}</div>
          <div style={{ display: "flex", alignItems: "center", margin: "6px 0 4px" }}>
            <img src={line("l", 70)} width={70} height={4} alt="" />
            <div style={{ display: "flex", margin: "0 20px", fontFamily: "Marcellus", fontSize: 42, lineHeight: 1.1, color: GOLD }}>&amp;</div>
            <img src={line("r", 70)} width={70} height={4} alt="" />
          </div>
          <div style={{ display: "flex", ...foil }}>{couple.bride.en}</div>
          <div style={{ display: "flex", alignItems: "center", marginTop: 30 }}>
            <img src={line("l", 100)} width={100} height={4} alt="" />
            <img src={flower} width={22} height={22} alt="" style={{ margin: "0 12px" }} />
            <img src={line("r", 100)} width={100} height={4} alt="" />
          </div>
          <div style={{ display: "flex", marginTop: 18, ...caps, color: IVORY }}>{dateLine}</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Marcellus", data: marcellus, weight: 400, style: "normal" },
        { name: "Pinyon", data: pinyon, weight: 400, style: "normal" },
        { name: "Jost", data: jost, weight: 500, style: "normal" },
      ],
      headers: { "Cache-Control": "public, max-age=86400" },
    },
  );
}
