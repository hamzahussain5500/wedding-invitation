// "Shahi" ornaments: the traditional look, every piece drawn in code (no pictures, so nothing can
// sit crooked or look blurry). All decorative (aria-hidden).
//   <MarigoldDefs>  the marigold (genda) and drop shapes, defined once per page and reused;
//   <Toran>         a marigold garland across the top, its hanging strings swaying gently;
//   <ArchFrame>     a Mughal jharokha arch framing the cover, drawn in fine double gold;
//   <Mandala>       a gold line mandala turning very slowly behind the names;
//   <Sparkles>      a few gold glints that twinkle;
//   <PetalShower>   rose and marigold petals falling down the whole invitation;
//   <CardCrown>     the arched top of an event card, with the event's name in the other language;
//   <Paisley>       a small gold boteh for card corners;
//   <Thread>        a short garland string joining one card to the next.
import type { CSSProperties, ReactNode } from "react";

/* ---------- shared shapes ---------- */

/** Ten outer petals, eight inner, a bright heart: reads as a marigold even at 10px. */
function marigold(id: string, c: [outer: string, ring: string, inner: string, heart: string]) {
  const ring = (n: number, r: number, size: number, fill: string) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return <circle key={`${r}-${i}`} cx={(Math.cos(a) * r).toFixed(2)} cy={(Math.sin(a) * r).toFixed(2)} r={size} fill={fill} />;
    });
  return (
    <symbol id={id} viewBox="-7 -7 14 14" overflow="visible">
      <circle r="6.2" fill={c[0]} />
      {ring(11, 4.5, 2.4, c[1])}
      {ring(8, 2.6, 1.9, c[2])}
      <circle r="1.5" fill={c[3]} />
    </symbol>
  );
}

export function MarigoldDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        {marigold("mg-o", ["#c2510a", "#e8770f", "#f39a1c", "#ffc24a"])}
        {marigold("mg-y", ["#cf8a06", "#eea813", "#f8c22c", "#ffe07a"])}
        {marigold("mg-r", ["#8e1330", "#b3203f", "#cf3b55", "#f0b54a"])}
        <symbol id="mg-leaf" viewBox="0 -4 14 8" overflow="visible">
          <path d="M0 0C3-3.4 9-4 14 0C9 4 3 3.4 0 0Z" fill="#4d7a35" />
        </symbol>
        {/* a gold bead and a little drop, the end of each hanging string */}
        <symbol id="mg-drop" viewBox="-5 0 10 22" overflow="visible">
          <circle cy="3" r="2.6" fill="#e2bd62" />
          <path d="M0 7C3.6 11 4.2 15 0 21C-4.2 15-3.6 11 0 7Z" fill="#8e1330" stroke="#e2bd62" strokeWidth="0.9" />
        </symbol>
      </defs>
    </svg>
  );
}

const FLOWERS = ["mg-o", "mg-y", "mg-o", "mg-r"];

/* ---------- the toran: swags of marigolds with hanging strings ---------- */

/**
 * A fixed-size strip (1560 × 112 px), centred, so it never stretches: on a phone you see three
 * swags, on a laptop the whole width. Strings hang every 130 px, either side of the centre.
 */
export function Toran({ className }: { className?: string }) {
  const W = 1560;
  const gap = 130;
  const xs = Array.from({ length: 12 }, (_, k) => 65 + k * gap);
  const swag = (x0: number) =>
    Array.from({ length: 9 }, (_, i) => {
      const t = (i + 0.5) / 9;
      const x = x0 + t * gap;
      const y = 7 + 24 * (1 - (2 * t - 1) ** 2);
      return <use key={i} href={`#${FLOWERS[(i + x0) % 4]}`} x={x - 5.4} y={y - 5.4} width="10.8" height="10.8" />;
    });
  return (
    <div className={`toran ${className ?? ""}`} aria-hidden="true">
      <svg width={W} height="112" viewBox={`0 0 ${W} 112`} focusable="false">
        <path d={`M0 4H${W}`} stroke="#e2bd62" strokeWidth="1.4" />
        {xs.slice(0, -1).map((x) => (
          <g key={`s${x}`}>{swag(x)}</g>
        ))}
        {xs.map((x, k) => {
          const n = Math.abs(k - 5.5) % 2 === 0.5 ? 3 : 5; // short strings either side of the centre, then alternating
          return (
            <g key={x} className="toran__string" style={{ "--d": `${(k % 4) * -0.9}s` } as CSSProperties}>
              <path d={`M${x} 4V${10 + n * 11}`} stroke="#e2bd62" strokeWidth="0.8" />
              <use href="#mg-leaf" x={x - 13} y={6} width="12" height="7" transform={`rotate(-20 ${x} 9)`} />
              <use href="#mg-leaf" x={x + 1} y={6} width="12" height="7" transform={`rotate(200 ${x + 7} 9.5)`} />
              {Array.from({ length: n }, (_, i) => (
                <use key={i} href={`#${FLOWERS[(i + k) % 4]}`} x={x - 6.3} y={8 + i * 11} width="12.6" height="12.6" />
              ))}
              <use href="#mg-drop" x={x - 5} y={10 + n * 11} width="10" height="22" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ---------- the jharokha arch around the cover ---------- */

export function ArchFrame({ className }: { className?: string }) {
  // crown: 360 × 132 user units, stretched to the frame's width (strokes stay hairline)
  const outer = "M0 132V96C0 58 60 42 110 34C148 28 170 18 180 6C190 18 212 28 250 34C300 42 360 58 360 96V132";
  const inner = "M8 132V98C8 63 66 49 113 41C149 35 170 26 180 15C190 26 211 35 247 41C294 49 352 63 352 98V132";
  return (
    <div className={`arch ${className ?? ""}`} aria-hidden="true">
      <svg className="arch__crown" viewBox="0 0 360 132" preserveAspectRatio="none" focusable="false">
        <path className="arch__line" d={outer} pathLength={1} />
        <path className="arch__line arch__line--inner" d={inner} pathLength={1} />
      </svg>
      <span className="arch__finial" />
      <span className="arch__sides" />
    </div>
  );
}

/* ---------- mandala ---------- */

export function Mandala({ className }: { className?: string }) {
  const petals = (n: number, d: string) =>
    Array.from({ length: n }, (_, i) => <path key={i} d={d} transform={`rotate(${(360 / n) * i})`} />);
  return (
    <svg className={`mandala ${className ?? ""}`} viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="0.55">
        <circle r="97" />
        <circle r="92" strokeDasharray="1.2 2.6" />
        {petals(24, "M0-90C6-82 6-74 0-66C-6-74-6-82 0-90Z")}
        <circle r="64" />
        {petals(16, "M0-62C9-52 9-40 0-32C-9-40-9-52 0-62Z")}
        {petals(16, "M0-58C3-52 3-46 0-40C-3-46-3-52 0-58Z")}
        <circle r="30" />
        {petals(8, "M0-28C7-22 7-14 0-8C-7-14-7-22 0-28Z")}
        <circle r="4" />
      </g>
    </svg>
  );
}

/* ---------- twinkling glints ---------- */

const GLINT = "M0-6L1.3-1.3 6 0 1.3 1.3 0 6-1.3 1.3-6 0-1.3-1.3Z";

/** Positions in % of the box: [left, top, size px, delay s, duration s] */
export function Sparkles({ spots }: { spots: [number, number, number, number, number][] }) {
  return (
    <div className="sparkles" aria-hidden="true">
      {spots.map(([l, t, s, d, dur], i) => (
        <svg
          key={i}
          className="sparkle"
          viewBox="-6 -6 12 12"
          style={{ left: `${l}%`, top: `${t}%`, width: s, height: s, "--d": `${d}s`, "--dur": `${dur}s` } as CSSProperties}
          focusable="false"
        >
          <path d={GLINT} />
        </svg>
      ))}
    </div>
  );
}

/* ---------- petals ---------- */

const PETAL_PATH = "M0-7C5-5 5 4 0 7C-5 4-5-5 0-7Z";
const PETAL_COLOURS = ["#b3123a", "#d6336c", "#ef8a12", "#c9183f", "#f2a93b", "#e05578"];

const PETAL_COUNT = 40;

/**
 * Rose and marigold petals falling down the whole invitation: from the top of the cover,
 * past the celebrations, out through the bottom of the closing. Each petal falls the full
 * page height at an even pace (the page sets --fall to suit its height) while swaying side
 * to side; the petals are spread evenly along the fall, so every screen has a few.
 * Positions come from a fixed sequence (not random), so server and browser agree.
 */
export function PetalShower() {
  const petals = Array.from({ length: PETAL_COUNT }, (_, i) => {
    const left = 3 + ((i * 61.8034) % 94); // golden-ratio steps: evenly scattered across
    const size = 9 + ((i * 5) % 6); // 9–14 px
    const phase = i / PETAL_COUNT; // how far along the fall it starts
    const swayTime = 3.6 + ((i * 7) % 5) * 0.55; // 3.6–5.8 s per side-to-side swing
    const sway = (i % 2 ? -1 : 1) * (10 + ((i * 3) % 4) * 4); // 10–22 px
    const spin = (i % 2 ? -1 : 1) * (70 + ((i * 11) % 5) * 25); // degrees per swing
    return { left, size, phase, swayTime, sway, spin };
  });
  return (
    <div className="petals" aria-hidden="true">
      {petals.map(({ left, size, phase, swayTime, sway, spin }, i) => (
        <span key={i} className="petal" style={{ left: `${left.toFixed(2)}%`, "--p": phase } as CSSProperties}>
          <svg
            viewBox="-6 -8 12 16"
            style={{ width: size, height: size * 1.35, "--sd": `${swayTime}s`, "--sway": `${sway}px`, "--spin": `${spin}deg` } as CSSProperties}
            focusable="false"
          >
            <path d={PETAL_PATH} fill={PETAL_COLOURS[i % PETAL_COLOURS.length]} />
            <path d="M0-6C1.2-2 1.2 2 0 6" fill="none" stroke="rgb(255 255 255 / 0.35)" strokeWidth="0.6" />
          </svg>
        </span>
      ))}
    </div>
  );
}

/* ---------- event cards ---------- */

/** The arched top of a card: a cream arch outlined in gold, holding a coloured arch panel. */
export function CardCrown({ children }: { children: ReactNode }) {
  const silhouette = "M0 84V60C0 42 52 36 96 30C124 26 142 16 150 2C158 16 176 26 204 30C248 36 300 42 300 60V84";
  const panel = "M13 84V64C13 50 60 44 100 39C126 35 143 27 150 15C157 27 174 35 200 39C240 44 287 50 287 64V84Z";
  return (
    <div className="crown" aria-hidden="true">
      <svg viewBox="0 0 300 84" preserveAspectRatio="none" focusable="false">
        <path className="crown__fill" d={`${silhouette}Z`} />
        <path className="crown__panel" d={panel} />
        <path className="crown__line" d={silhouette} />
        <path className="crown__line crown__line--inner" d="M7 84V62C7 46 56 40 98 34C125 30 143 21 150 9C157 21 175 30 202 34C244 40 293 46 293 62V84" />
      </svg>
      <span className="crown__finial" />
      <span className="crown__label">{children}</span>
    </div>
  );
}

export function Paisley({ className }: { className?: string }) {
  return (
    <svg className={`paisley ${className ?? ""}`} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round">
        <path d="M33 5C24 5 11 11 8 23C6 31 11 37 19 37C28 37 34 30 32 21C30.5 14 23 13 20.5 18.5C18.5 23 22.5 26 25 23.5" />
        <path d="M28 9.5C21 11 14 16 12.5 24C11.5 30 15 33.5 19.5 33.5" />
        <circle cx="33" cy="5" r="1.3" fill="currentColor" stroke="none" />
        <path d="M14 28.5l-2.5 1.5M16.5 31.5l-2 2.2M13 24l-2.8.6" />
      </g>
    </svg>
  );
}

/* ---------- plain SVG strings for the link-preview image (no CSS, no animation) ---------- */

const MG_COLOURS: Record<string, [string, string, string, string]> = {
  "mg-o": ["#c2510a", "#e8770f", "#f39a1c", "#ffc24a"],
  "mg-y": ["#cf8a06", "#eea813", "#f8c22c", "#ffe07a"],
  "mg-r": ["#8e1330", "#b3203f", "#cf3b55", "#f0b54a"],
};

function marigoldString(id: string): string {
  const c = MG_COLOURS[id];
  const ring = (n: number, r: number, size: number, fill: string) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return `<circle cx="${(Math.cos(a) * r).toFixed(2)}" cy="${(Math.sin(a) * r).toFixed(2)}" r="${size}" fill="${fill}"/>`;
    }).join("");
  return `<symbol id="${id}" viewBox="-7 -7 14 14" overflow="visible"><circle r="6.2" fill="${c[0]}"/>${ring(11, 4.5, 2.4, c[1])}${ring(8, 2.6, 1.9, c[2])}<circle r="1.5" fill="${c[3]}"/></symbol>`;
}

/** The garland as one SVG string, `width` px wide (centred on the same pattern as <Toran>). */
export function toranSvg(width: number): string {
  const gap = 130;
  const offset = (1560 - width) / 2;
  const xs = Array.from({ length: 12 }, (_, k) => 65 + k * gap - offset);
  const use = (id: string, x: number, y: number, s: number) => `<use href="#${id}" x="${(x - s / 2).toFixed(1)}" y="${(y - s / 2).toFixed(1)}" width="${s}" height="${s}"/>`;
  const parts: string[] = [];
  xs.slice(0, -1).forEach((x0, k) => {
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9;
      parts.push(use(FLOWERS[(i + 65 + k * gap) % 4], x0 + t * gap, 7 + 24 * (1 - (2 * t - 1) ** 2), 10.8));
    }
  });
  xs.forEach((x, k) => {
    const n = Math.abs(k - 5.5) % 2 === 0.5 ? 3 : 5; // short strings either side of the centre, then alternating
    parts.push(`<path d="M${x} 4V${10 + n * 11}" stroke="#e2bd62" stroke-width="0.8"/>`);
    for (let i = 0; i < n; i++) parts.push(use(FLOWERS[(i + k) % 4], x, 14.3 + i * 11, 12.6));
    const y = 10 + n * 11;
    parts.push(`<circle cx="${x}" cy="${y + 3}" r="2.6" fill="#e2bd62"/><path d="M${x} ${y + 7}C${x + 3.6} ${y + 11} ${x + 4.2} ${y + 15} ${x} ${y + 21}C${x - 4.2} ${y + 15} ${x - 3.6} ${y + 11} ${x} ${y + 7}Z" fill="#8e1330" stroke="#e2bd62" stroke-width="0.9"/>`);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="112" viewBox="0 0 ${width} 112"><defs>${Object.keys(MG_COLOURS).map(marigoldString).join("")}</defs><path d="M0 4H${width}" stroke="#e2bd62" stroke-width="1.4"/>${parts.join("")}</svg>`;
}

/** The mandala as an SVG string in one colour. */
export function mandalaSvg(colour: string): string {
  const petals = (n: number, d: string) => Array.from({ length: n }, (_, i) => `<path d="${d}" transform="rotate(${(360 / n) * i})"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="-100 -100 200 200"><g fill="none" stroke="${colour}" stroke-width="0.55"><circle r="97"/><circle r="92" stroke-dasharray="1.2 2.6"/>${petals(24, "M0-90C6-82 6-74 0-66C-6-74-6-82 0-90Z")}<circle r="64"/>${petals(16, "M0-62C9-52 9-40 0-32C-9-40-9-52 0-62Z")}${petals(16, "M0-58C3-52 3-46 0-40C-3-46-3-52 0-58Z")}<circle r="30"/>${petals(8, "M0-28C7-22 7-14 0-8C-7-14-7-22 0-28Z")}<circle r="4"/></g></svg>`;
}

/** A single marigold as an SVG string (for the preview image's divider). */
export function marigoldSvg(size: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-7 -7 14 14"><defs>${marigoldString("mg-o")}</defs><use href="#mg-o" x="-7" y="-7" width="14" height="14"/></svg>`;
}

/** A short gold string with two marigolds, hanging from one card down to the next card's arch. */
export function Thread() {
  return (
    <svg className="thread" viewBox="0 0 16 44" aria-hidden="true" focusable="false">
      <path d="M8 0V44" stroke="#c9a14a" strokeWidth="0.8" />
      <use href="#mg-o" x="1.5" y="9" width="13" height="13" />
      <use href="#mg-y" x="2.5" y="24" width="11" height="11" />
    </svg>
  );
}
