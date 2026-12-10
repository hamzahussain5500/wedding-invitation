// Geometry helpers that generate the original SVG artwork (arches, flowers, rosettes)
// as path strings. Everything is drawn in code: no image files, no licences needed.

const r2 = (n: number) => Math.round(n * 100) / 100;

type Pt = [number, number];

function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  ];
}

/**
 * Pointed Mughal arch (outline), x from `x` to `x + w`, apex at `y`, springing at `y + spring`,
 * straight sides down to `y + h`.
 */
export function archPath(x: number, y: number, w: number, h: number, spring: number): string {
  const s = y + spring;
  const cx = x + w / 2;
  return [
    `M${r2(x)} ${r2(y + h)}`,
    `V${r2(s)}`,
    `C${r2(x)} ${r2(s - spring * 0.55)} ${r2(cx - w * 0.2)} ${r2(y + spring * 0.25)} ${r2(cx)} ${r2(y)}`,
    `C${r2(cx + w * 0.2)} ${r2(y + spring * 0.25)} ${r2(x + w)} ${r2(s - spring * 0.55)} ${r2(x + w)} ${r2(s)}`,
    `V${r2(y + h)}`,
  ].join(" ");
}

/**
 * Cusped (multifoil) Mughal arch: the arch curve is broken into small outward-bulging lobes,
 * as in Lahore Fort and Badshahi Mosque arches.
 */
export function cuspedArchPath(x: number, y: number, w: number, h: number, spring: number, lobesPerSide = 4): string {
  const s = y + spring;
  const cx = x + w / 2;
  const left: [Pt, Pt, Pt, Pt] = [
    [x, s],
    [x, s - spring * 0.55],
    [cx - w * 0.2, y + spring * 0.25],
    [cx, y],
  ];
  const right: [Pt, Pt, Pt, Pt] = [
    [cx, y],
    [cx + w * 0.2, y + spring * 0.25],
    [x + w, s - spring * 0.55],
    [x + w, s],
  ];
  const pts: Pt[] = [];
  for (let i = 0; i <= lobesPerSide; i++) pts.push(cubic(...left, i / lobesPerSide));
  for (let i = 1; i <= lobesPerSide; i++) pts.push(cubic(...right, i / lobesPerSide));
  const parts = [`M${r2(x)} ${r2(y + h)}`, `V${r2(s)}`];
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const rad = Math.hypot(bx - ax, by - ay) * 0.62;
    parts.push(`A${r2(rad)} ${r2(rad)} 0 0 1 ${r2(bx)} ${r2(by)}`);
  }
  parts.push(`V${r2(y + h)}`);
  return parts.join(" ");
}

/** A ring of scalloped petals (marigold layers, rosettes). */
export function scallopRing(cx: number, cy: number, r: number, count: number, rotate = 0, bulge = 0.75): string {
  const pts: Pt[] = [];
  for (let i = 0; i < count; i++) {
    const a = rotate + (i / count) * Math.PI * 2;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  const step = 2 * r * Math.sin(Math.PI / count);
  const rad = step * bulge;
  const parts = [`M${r2(pts[0][0])} ${r2(pts[0][1])}`];
  for (let i = 1; i <= count; i++) {
    const [bx, by] = pts[i % count];
    parts.push(`A${r2(rad)} ${r2(rad)} 0 0 1 ${r2(bx)} ${r2(by)}`);
  }
  return parts.join(" ") + " Z";
}

/** One pointed petal (motia / jasmine, rosettes) pointing up from (0,0), length `len`. */
export function petal(len: number, width: number): string {
  const w = width / 2;
  return `M0 0 C${r2(w)} ${r2(-len * 0.3)} ${r2(w * 0.8)} ${r2(-len * 0.75)} 0 ${r2(-len)} C${r2(-w * 0.8)} ${r2(-len * 0.75)} ${r2(-w)} ${r2(-len * 0.3)} 0 0 Z`;
}

/** Points along a hanging swag (for the garland). */
export function swagPoints(x1: number, x2: number, y: number, sag: number, count: number): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    pts.push([x1 + (x2 - x1) * t, y + sag * 4 * t * (1 - t)]);
  }
  return pts;
}

export function swagPath(x1: number, x2: number, y: number, sag: number): string {
  return `M${r2(x1)} ${r2(y)} Q${r2((x1 + x2) / 2)} ${r2(y + sag * 2)} ${r2(x2)} ${r2(y)}`;
}
