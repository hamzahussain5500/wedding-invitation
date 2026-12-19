// Jasmine (motia), the flower of the gajra: the invitation's one floral touch, drawn as fine
// line art in code (no pictures). Three pieces, all decorative:
//   <JasmineCorner>   a sprig that grows along two edges (cover and closing corners);
//   <JasmineGarland>  a small sprig lying along a card's top edge, beside its number badge;
//   <JasmineShower>   a few blossoms that drift down the cover once as it opens.
// Stems draw themselves in (pathLength 1 + CSS dash); leaves and flowers then open in turn.
import type { CSSProperties } from "react";

const PETAL = "M0 0C2.7-2.3 3.5-6.6 1.2-9.6C-.7-7.6-2.5-3.7 0 0Z";
const LEAF = "M0 0C4-3.8 10.5-4.6 17 0C10.5 4.6 4 3.8 0 0Z";
const BUD = "M0 0C1.9-2.7 1.9-6.6 0-9.4C-1.9-6.6-1.9-2.7 0 0Z";

type Pt = [x: number, y: number, rotate: number, scale?: number];

/** Each piece gets a delay so it opens after the stem beneath it is drawn. */
const delay = (i: number, base: number, step: number) => ({ "--d": `${(base + i * step).toFixed(2)}s` }) as CSSProperties;

function Flower({ p, i, base = 1.1, step = 0.16 }: { p: Pt; i: number; base?: number; step?: number }) {
  const [x, y, r, s = 1] = p;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <g className="jas__flower" style={delay(i, base, step)}>
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} d={PETAL} transform={`rotate(${a})`} />
        ))}
        <circle r="1.25" className="jas__eye" />
      </g>
    </g>
  );
}

function Leaf({ p, i, base = 0.7, step = 0.08 }: { p: Pt; i: number; base?: number; step?: number }) {
  const [x, y, r, s = 1] = p;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path className="jas__leaf" d={LEAF} style={delay(i, base, step)} />
    </g>
  );
}

function Bud({ p, i, base = 1, step = 0.12 }: { p: Pt; i: number; base?: number; step?: number }) {
  const [x, y, r, s = 1] = p;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path className="jas__bud" d={BUD} style={delay(i, base, step)} />
    </g>
  );
}

/**
 * A sprig for a top-left corner (rotate the element 180° for the bottom-right). Two arms: one
 * along the top edge, one down the side. arms="side" keeps only the side arm and the corner
 * cluster, for a corner where something else sits along the edge (the cover's button).
 */
export function JasmineCorner({ className, arms = "both" }: { className?: string; arms?: "both" | "side" }) {
  const { stems, leaves, flowers, buds } = cornerParts(arms);
  return (
    <svg className={`jas ${className ?? ""}`} viewBox="0 0 140 140" aria-hidden="true" focusable="false">
      {stems.map((d, i) => (
        <path key={i} className="jas__stem" d={d} pathLength={1} style={delay(i, 0.2, 0.15)} />
      ))}
      {leaves.map((p, i) => (
        <Leaf key={i} p={p} i={i} />
      ))}
      {buds.map((p, i) => (
        <Bud key={i} p={p} i={i} />
      ))}
      {flowers.map((p, i) => (
        <Flower key={i} p={p} i={i} />
      ))}
    </svg>
  );
}

/**
 * The corner sprig as a plain SVG string (no classes or animation), for the link-preview image.
 * Colours (hex): line, leaf fill (drawn at 18%), blossom, flower eye.
 */
export function jasmineCornerSvg(c: { line: string; leaf: string; bloom: string; eye: string }): string {
  const { stems, leaves, flowers, buds } = cornerParts("both");
  const at = ([x, y, r, s = 1]: Pt) => `translate(${x} ${y}) rotate(${r}) scale(${s})`;
  const petals = [0, 72, 144, 216, 288].map((a) => `<path d="${PETAL}" transform="rotate(${a})"/>`).join("");
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140">`,
    `<g fill="none" stroke="${c.line}" stroke-width="0.9" stroke-linecap="round">${stems.map((d) => `<path d="${d}"/>`).join("")}</g>`,
    ...leaves.map((p) => `<path d="${LEAF}" transform="${at(p)}" fill="${c.leaf}" fill-opacity="0.18" stroke="${c.line}" stroke-width="0.75"/>`),
    ...buds.map((p) => `<path d="${BUD}" transform="${at(p)}" fill="${c.bloom}" stroke="${c.line}" stroke-width="0.5"/>`),
    ...flowers.map((p) => `<g transform="${at(p)}"><g fill="${c.bloom}" stroke="${c.line}" stroke-width="0.45">${petals}</g><circle r="1.25" fill="${c.eye}"/></g>`),
    `</svg>`,
  ].join("");
}

function cornerParts(arms: "both" | "side") {
  const top = arms === "both";
  const stems = [
    "M12 3C6 33 9 63 21 91C25 100 29 108 34 117",
    "M8 50C18 54 25 61 29 71",
    ...(top ? ["M3 14C30 5 64 6 102 20C113 25 121 31 128 40", "M57 8C61 18 69 25 82 29", "M93 17C97 10 103 6 110 5"] : ["M8 14C13 16 17 18 21 20"]),
  ];
  const leaves: Pt[] = [
    [10, 26, 115, 0.9], [8, 40, -110, 0.85], [11, 66, 70], [16, 80, -105, 0.85], [26, 100, 60, 0.8],
    ...(top ? ([[26, 8, -28, 0.9], [40, 6, 160, 0.85], [70, 9, -12], [86, 14, 190, 0.85], [114, 29, 40, 0.8]] as Pt[]) : []),
  ];
  const flowers: Pt[] = [
    [22, 20, 10, 1.15], [34, 117, -20, 1], [29, 71, 40, 0.85],
    ...(top ? ([[128, 40, 30, 1], [82, 29, 15, 0.85]] as Pt[]) : []),
  ];
  const buds: Pt[] = [
    [21, 91, 160, 0.75],
    ...(top ? ([[110, 5, 70, 0.9], [102, 20, 60, 0.75], [40, 14, -20, 0.7]] as Pt[]) : []),
  ];
  return { stems, leaves, flowers, buds };
}

/** A small sprig lying along an edge, growing outwards from x = 0 (mirror it for the other side). */
export function JasmineGarland({ className }: { className?: string }) {
  const leaves: Pt[] = [
    [14, 10, -30, 0.7], [27, 11, 30, 0.7], [44, 10, -25, 0.65], [56, 10, 28, 0.6],
  ];
  return (
    <svg className={`jas jas--garland ${className ?? ""}`} viewBox="0 0 84 20" aria-hidden="true" focusable="false">
      <path className="jas__stem" d="M0 10C20 9 44 11.5 70 9.5" pathLength={1} style={delay(0, 0.1, 0)} />
      {leaves.map((p, i) => (
        <Leaf key={i} p={p} i={i} base={0.45} step={0.08} />
      ))}
      <Flower p={[38, 6.5, 12, 0.62]} i={0} base={0.8} />
      <Bud p={[70, 9.5, 95, 0.7]} i={0} base={0.9} />
    </svg>
  );
}

/** A handful of blossoms drifting down the cover once, then gone. */
export function JasmineShower() {
  // left (%), size (px), start delay (s), fall duration (s), sway (px), spin (deg)
  const petals: [number, number, number, number, number, number][] = [
    [12, 15, 0.6, 9.5, 18, 160],
    [27, 11, 2.4, 11, -14, -200],
    [44, 13, 1.2, 10, 12, 220],
    [61, 10, 3.4, 12, -10, -150],
    [76, 14, 0.2, 9, 16, 190],
    [88, 11, 2, 10.5, -12, -230],
    [35, 9, 4.6, 12.5, 10, 140],
  ];
  return (
    <div className="shower" aria-hidden="true">
      {petals.map(([left, size, d, dur, sway, spin], i) => (
        <span
          key={i}
          className="shower__bloom"
          style={{ left: `${left}%`, width: size, height: size, "--d": `${d}s`, "--dur": `${dur}s`, "--sway": `${sway}px`, "--spin": `${spin}deg` } as CSSProperties}
        >
          <svg viewBox="-11 -11 22 22">
            {[0, 72, 144, 216, 288].map((a) => (
              <path key={a} d={PETAL} transform={`rotate(${a})`} />
            ))}
            <circle r="1.4" className="jas__eye" />
          </svg>
        </span>
      ))}
    </div>
  );
}
