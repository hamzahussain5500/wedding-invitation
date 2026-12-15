// The invitation's one recurring device: a hairline eight-point star (two squares, one turned
// 45°). Used small inside hairline rules and on the "seam" badges where sections meet, and once,
// large and faint, behind the couple's names. All decorative.

/** The small star (24 × 24 grid): just the star's outline, which stays crisp at 15px. */
export function Motif({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="miter" aria-hidden="true" focusable="false">
      <path d="M12 3.5 14.49 6H18v3.51L20.5 12 18 14.49V18h-3.51L12 20.5 9.51 18H6v-3.51L3.5 12 6 9.51V6h3.51Z" />
    </svg>
  );
}

/** A fine hairline with the star at its centre. */
export function Rule({ className }: { className?: string }) {
  return (
    <span className={className ? `rule ${className}` : "rule"} aria-hidden="true">
      <Motif />
    </span>
  );
}

/** A small round badge carrying the star, set on the line where two sections meet. */
export function Seam({ className }: { className?: string }) {
  return (
    <span className={className ? `seam ${className}` : "seam"} aria-hidden="true">
      <Motif />
    </span>
  );
}

/**
 * The cover's large, faint version: the same star inside two rings, which draws itself in once
 * as the invitation opens (each line has pathLength 1, so the CSS can animate the dash).
 */
export function CoverMotif() {
  return (
    // (all <path>s: older Safari ignores pathLength on <circle> and <rect>)
    <svg className="cover__motif" viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="0.6" aria-hidden="true" focusable="false">
      <path d="M100 4a96 96 0 1 0 0 192a96 96 0 1 0 0-192Z" pathLength={1} />
      <path d="M100 12a88 88 0 1 0 0 176a88 88 0 1 0 0-176Z" pathLength={1} />
      <path d="M40 40H160V160H40Z" pathLength={1} />
      <path d="M100 15.15 184.85 100 100 184.85 15.15 100Z" pathLength={1} />
      <path d="M100 44a56 56 0 1 0 0 112a56 56 0 1 0 0-112Z" pathLength={1} />
    </svg>
  );
}
