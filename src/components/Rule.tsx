// The divider: fine gold lines, a gold bead either side, and a single marigold at the centre.
// Needs <MarigoldDefs /> somewhere on the page (it draws the flower). Decorative.
export function Rule({ className }: { className?: string }) {
  return (
    <span className={className ? `rule ${className}` : "rule"} aria-hidden="true">
      <i />
      <svg viewBox="-7 -7 14 14" focusable="false">
        <use href="#mg-o" x="-7" y="-7" width="14" height="14" />
      </svg>
      <i />
    </span>
  );
}
