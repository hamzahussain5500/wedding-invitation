/** The invitation's one ornament: a fine hairline with a small diamond at its centre. Decorative. */
export function Rule({ className }: { className?: string }) {
  return (
    <span className={className ? `rule ${className}` : "rule"} aria-hidden="true">
      <i />
    </span>
  );
}
