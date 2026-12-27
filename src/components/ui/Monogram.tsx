/**
 * BJ monogram — one continuous path on a 12 × 12 grid.
 * Two true bowls make the B; the J descends beside them and hooks into the shared baseline.
 */
export const MONOGRAM_PATH = 'M11 0 V9 A3 3 0 0 1 8 12 H1 V0 H4 A3 3 0 0 1 4 6 H1 H5 A3 3 0 0 1 5 12';

export function Monogram({ size = 40, weight = 1.5, title, className }: { size?: number; weight?: number; title?: string; className?: string }) {
  return (
    <svg className={className} width={(size * 12) / 14} height={size} viewBox="0 -1 12 14" fill="none"
      role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <path d={MONOGRAM_PATH} stroke="currentColor" strokeWidth={weight} strokeLinecap="butt" strokeLinejoin="miter" />
    </svg>
  );
}
