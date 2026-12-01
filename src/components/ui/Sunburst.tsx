/** The serrated sunburst ring from the clinic's logo, used as a quiet decorative motif. Inherits currentColor. */
export function Sunburst({ className = 'h-40 w-40', points = 28, inner = 86, filled = false }: { className?: string; points?: number; inner?: number; filled?: boolean }) {
  const d = Array.from({ length: points * 2 }, (_, i) => {
    const r = i % 2 === 0 ? 100 : inner;
    const t = (Math.PI * i) / points;
    return `${i === 0 ? 'M' : 'L'}${(100 + r * Math.sin(t)).toFixed(2)} ${(100 - r * Math.cos(t)).toFixed(2)}`;
  }).join(' ');
  return (
    <svg viewBox="-2 -2 204 204" className={className} aria-hidden="true" focusable="false">
      <path d={`${d} Z`} fill={filled ? 'currentColor' : 'none'} stroke={filled ? 'none' : 'currentColor'} strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

/** A hand-drawn smile used to underline headline words. */
export function SmileStroke({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 26" preserveAspectRatio="none" className={className} aria-hidden="true" focusable="false">
      <path d="M4 5 C 70 24, 220 28, 296 3" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}
