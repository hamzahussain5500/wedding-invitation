// Original line-art illustrations: Mughal arches, jharoka window, monogram, and
// marigold / rose / motia (jasmine) florals. Pure SVG, drawn with currentColor so
// each can take the gold or an event's accent colour. Decorative: hidden from screen readers.
import { useId, type CSSProperties } from "react";

import { archPath, cuspedArchPath, petal, scallopRing, swagPath, swagPoints } from "./paths";

type ArtProps = { className?: string; style?: CSSProperties };

const deco = { "aria-hidden": true, focusable: false } as const;

/* ----------------------------------------------------------------------------
 * Flowers (as <g> so they can be composed)
 * -------------------------------------------------------------------------- */
export function MarigoldG({ x, y, r, rotate = 0 }: { x: number; y: number; r: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <path d={scallopRing(0, 0, r, 18, 0, 0.8)} />
      <path d={scallopRing(0, 0, r * 0.72, 14, 0.2, 0.8)} />
      <path d={scallopRing(0, 0, r * 0.46, 10, 0.1, 0.85)} />
      <circle r={r * 0.16} fill="currentColor" stroke="none" opacity={0.85} />
    </g>
  );
}

export function RoseG({ x, y, s = 1, rotate = 0 }: { x: number; y: number; s?: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      {/* inner spiral */}
      <path d="M1 -3 a3 3 0 1 1 -4 4 a6 6 0 0 1 7 -8 a9 9 0 0 1 6 11 a12 12 0 0 1 -14 6" />
      {/* cupped petals */}
      <path d="M-15 -1 C-17 -14 -6 -20 0 -16 C6 -21 17 -14 15 -1" />
      <path d="M-18 2 C-20 14 -8 20 0 19 C8 20 20 14 18 2" />
      <path d="M-15 -1 C-20 3 -20 7 -18 2" />
      <path d="M15 -1 C20 3 20 7 18 2" />
      <path d="M-9 12 C-4 16 4 16 9 12" />
    </g>
  );
}

export function MotiaG({ x, y, s = 1, rotate = 0 }: { x: number; y: number; s?: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} d={petal(9, 5.5)} transform={`rotate(${a})`} />
      ))}
      <circle r={1.4} fill="currentColor" stroke="none" />
    </g>
  );
}

export function BudG({ x, y, rotate = 0, s = 1 }: { x: number; y: number; rotate?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      <path d={petal(8, 4.5)} />
    </g>
  );
}

export function LeafG({ x, y, rotate = 0, s = 1 }: { x: number; y: number; rotate?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      <path d="M0 0 C8 -7 22 -7 30 0 C22 7 8 7 0 0 Z" />
      <path d="M2 0 H26" opacity={0.6} />
    </g>
  );
}

/* ----------------------------------------------------------------------------
 * Compositions
 * -------------------------------------------------------------------------- */

/** A floral spray: stem with leaves, a rose, a marigold and motia buds. `flip` mirrors it. */
export function FloralSpray({ className, style, flip = false }: ArtProps & { flip?: boolean }) {
  return (
    <svg viewBox="0 0 160 110" className={className} style={style} {...deco}>
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth={1.3}
        strokeLinecap="round"
        strokeLinejoin="round"
        transform={flip ? "translate(160 0) scale(-1 1)" : undefined}
      >
        <path d="M6 104 C40 96 62 78 78 56 C92 36 112 26 138 24" />
        <path d="M52 86 C60 96 74 100 88 98" />
        <path d="M96 38 C100 22 110 12 124 8" />
        <LeafG x={30} y={98} rotate={-35} s={0.9} />
        <LeafG x={60} y={80} rotate={-80} s={0.8} />
        <LeafG x={84} y={50} rotate={10} s={0.8} />
        <LeafG x={108} y={30} rotate={-60} s={0.7} />
        <RoseG x={140} y={26} s={1.05} rotate={10} />
        <MarigoldG x={92} y={98} r={12} />
        <MotiaG x={124} y={8} s={0.8} rotate={20} />
        <BudG x={46} y={92} rotate={-70} />
        <BudG x={70} y={64} rotate={-20} />
        <BudG x={112} y={16} rotate={30} s={0.8} />
      </g>
    </svg>
  );
}

/** A hanging garland of marigolds and motia, like the ladis at a mehndi or baraat. */
export function Garland({ className, style }: ArtProps) {
  const W = 360;
  const pts = swagPoints(10, W - 10, 8, 18, 12);
  return (
    <svg viewBox={`0 0 ${W} 70`} className={className} style={style} preserveAspectRatio="xMidYMin meet" {...deco}>
      <g fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round">
        <path d={swagPath(10, W - 10, 8, 18)} opacity={0.7} />
        {pts.map(([x, y], i) =>
          i % 2 === 0 ? <MarigoldG key={i} x={x} y={y} r={7} rotate={i * 13} /> : <MotiaG key={i} x={x} y={y} s={0.75} rotate={i * 20} />,
        )}
        {[0, 3, 6, 9, 12].map((i) => {
          const [x, y] = pts[i];
          const len = i === 6 ? 34 : 22;
          return (
            <g key={`s${i}`}>
              <path d={`M${x} ${y + 7} V${y + len}`} opacity={0.6} />
              <BudG x={x} y={y + len + 8} rotate={180} s={0.9} />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

/** Small centred divider: lines with a marigold in the middle. */
export function Divider({ className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 240 30" className={className} style={style} {...deco}>
      <g fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round">
        <path d="M8 15 H92" />
        <path d="M148 15 H232" />
        <MotiaG x={100} y={15} s={0.55} />
        <MotiaG x={140} y={15} s={0.55} />
        <MarigoldG x={120} y={15} r={9} />
        <circle cx={6} cy={15} r={1.6} fill="currentColor" />
        <circle cx={234} cy={15} r={1.6} fill="currentColor" />
      </g>
    </svg>
  );
}

/* ----------------------------------------------------------------------------
 * Architecture
 * -------------------------------------------------------------------------- */

/** Large double arch (pointed outer, cusped inner) with a finial, used to frame the monogram. */
export function ArchFrame({ className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 240 300" className={className} style={style} {...deco}>
      <g fill="none" stroke="currentColor" strokeLinejoin="round">
        <path d={archPath(10, 28, 220, 268, 120)} strokeWidth={2} />
        <path d={cuspedArchPath(24, 46, 192, 250, 104, 5)} strokeWidth={1.2} />
        <path d={archPath(34, 62, 172, 234, 92)} strokeWidth={0.8} opacity={0.55} strokeDasharray="1 4" strokeLinecap="round" />
        {/* finial */}
        <path d="M120 28 V14" strokeWidth={1.4} />
        <circle cx={120} cy={10} r={4} strokeWidth={1.4} />
        <path d="M114 22 Q120 16 126 22" strokeWidth={1.2} />
        {/* base */}
        <path d="M0 296 H240" strokeWidth={2} />
      </g>
    </svg>
  );
}

/** Jharoka (overhanging balcony window) with a jali lattice: one per event card. */
export function Jharoka({ className, style }: ArtProps) {
  const clipId = `jharoka-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const lattice: string[] = [];
  for (let i = -6; i <= 6; i++) {
    lattice.push(`M${30 + i * 8} 34 L${30 + i * 8 + 40} 74`);
    lattice.push(`M${30 + i * 8} 34 L${30 + i * 8 - 40} 74`);
  }
  return (
    <svg viewBox="0 0 60 96" className={className} style={style} {...deco}>
      <defs>
        <clipPath id={clipId}>
          <path d={cuspedArchPath(14, 22, 32, 52, 22, 3)} />
        </clipPath>
      </defs>
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* chhatri dome */}
        <path d="M10 22 Q30 -2 50 22 Z" strokeWidth={1.4} />
        <path d="M30 6 V1" strokeWidth={1.4} />
        <path d="M6 22 H54" strokeWidth={1.6} />
        {/* window */}
        <path d={archPath(10, 22, 40, 54, 26)} strokeWidth={1.4} />
        <path d={cuspedArchPath(14, 22, 32, 52, 22, 3)} strokeWidth={1} />
        <g clipPath={`url(#${clipId})`} strokeWidth={0.6} opacity={0.7}>
          {lattice.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
        {/* balcony & brackets */}
        <path d="M4 76 H56" strokeWidth={1.8} />
        <path d="M8 80 H52" strokeWidth={1} />
        <path d="M14 80 Q14 92 22 92 M46 80 Q46 92 38 92 M30 80 V94" strokeWidth={1.2} />
      </g>
    </svg>
  );
}

/** The couple's monogram in a rosette medallion. */
export function Monogram({ initials, className, style }: ArtProps & { initials: [string, string] }) {
  const petals = Array.from({ length: 24 }, (_, i) => i * 15);
  return (
    <svg viewBox="0 0 200 200" className={className} style={style} role="img" aria-label={`${initials[0]} & ${initials[1]}`}>
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {petals.map((a) => (
          <path key={a} d={petal(14, 8)} transform={`rotate(${a} 100 100) translate(100 16)`} strokeWidth={1} />
        ))}
        <path d={scallopRing(100, 100, 80, 36, 0, 0.7)} strokeWidth={1.1} />
        <circle cx={100} cy={100} r={72} strokeWidth={1.8} />
        <circle cx={100} cy={100} r={66} strokeWidth={0.7} strokeDasharray="1 3.2" />
      </g>
      <g fill="currentColor" style={{ fontFamily: "var(--font-display), Georgia, serif" }} textAnchor="middle">
        <text x={70} y={118} fontSize={56} fontWeight={600}>
          {initials[0]}
        </text>
        <text x={100} y={112} fontSize={26} fontStyle="italic">
          &amp;
        </text>
        <text x={130} y={118} fontSize={56} fontWeight={600}>
          {initials[1]}
        </text>
      </g>
    </svg>
  );
}

/** One leaf of the opening-screen doors: carved panel with a jali and a brass ring. */
export function DoorLeaf({ side, className }: { side: "left" | "right"; className?: string }) {
  const flip = side === "right" ? "translate(100 0) scale(-1 1)" : undefined;
  return (
    <svg viewBox="0 0 100 300" preserveAspectRatio="none" className={className} {...deco}>
      <g transform={flip} fill="none" stroke="currentColor" strokeLinejoin="round">
        <rect x={8} y={8} width={84} height={284} strokeWidth={1.4} />
        <rect x={14} y={14} width={72} height={272} strokeWidth={0.7} opacity={0.7} />
        {/* upper panel with lattice */}
        <path d={archPath(22, 50, 56, 100, 30)} strokeWidth={1.2} />
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M22 ${86 + i * 7} L78 ${86 + i * 7}`} strokeWidth={0.5} opacity={0.6} />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <path key={`v${i}`} d={`M${29 + i * 7} 70 V150`} strokeWidth={0.5} opacity={0.6} />
        ))}
        {/* lower panels */}
        <rect x={22} y={172} width={56} height={46} strokeWidth={1} />
        <rect x={22} y={230} width={56} height={46} strokeWidth={1} />
        <MarigoldG x={50} y={195} r={13} />
        <MarigoldG x={50} y={253} r={13} />
        {/* brass ring near the centre edge */}
        <circle cx={88} cy={160} r={6} strokeWidth={1.4} />
        <circle cx={88} cy={152} r={1.6} fill="currentColor" />
      </g>
    </svg>
  );
}
