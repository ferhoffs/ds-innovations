import { LOGO_PATHS, LOGO_VIEWBOX } from "@/lib/logo";

export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox={LOGO_VIEWBOX} className={className} fill="currentColor" aria-hidden="true">
      {Object.entries(LOGO_PATHS).map(([k, d]) => <path key={k} d={d} />)}
    </svg>
  );
}
