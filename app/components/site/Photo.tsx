import { cn } from "@/lib/utils";

const SHAPES = [
  <g key="0"><ellipse cx="50" cy="78" rx="26" ry="5" fill="#000" opacity=".5"/><rect x="26" y="34" width="48" height="44" rx="3" fill="#1b2a22" stroke="#33443a"/><path d="M26 34h48l-8-8H34z" fill="#243a2e"/></g>,
  <g key="1"><ellipse cx="50" cy="80" rx="30" ry="5" fill="#000" opacity=".5"/><rect x="20" y="52" width="60" height="28" rx="2" fill="#1b2a22" stroke="#33443a"/><rect x="30" y="38" width="40" height="14" rx="2" fill="#243a2e" stroke="#33443a"/></g>,
  <g key="2"><ellipse cx="50" cy="80" rx="24" ry="5" fill="#000" opacity=".5"/><path d="M30 80V40a20 20 0 0 1 40 0v40z" fill="#1b2a22" stroke="#33443a"/><path d="M30 56h40" stroke="#c18a55" opacity=".5"/></g>,
  <g key="3"><ellipse cx="50" cy="80" rx="28" ry="5" fill="#000" opacity=".5"/><rect x="22" y="58" width="56" height="22" rx="2" fill="#243a2e" stroke="#33443a"/><rect x="30" y="44" width="40" height="14" rx="2" fill="#1b2a22" stroke="#33443a"/><rect x="38" y="30" width="24" height="14" rx="2" fill="#243a2e" stroke="#33443a"/></g>,
  <g key="4"><ellipse cx="50" cy="80" rx="22" ry="5" fill="#000" opacity=".5"/><path d="M34 80l6-44h20l6 44z" fill="#1b2a22" stroke="#33443a"/><rect x="38" y="28" width="24" height="8" rx="1" fill="#243a2e" stroke="#33443a"/></g>,
];

export function Photo({
  src,
  alt = "",
  seed = 0,
  label,
  className,
  imgClassName,
}: {
  src?: string | null | undefined;
  alt?: string | undefined;
  seed?: number | undefined;
  label?: string | undefined;
  className?: string | undefined;
  imgClassName?: string | undefined;
}) {
  if (src) {
    return (
      <div className={cn("relative overflow-hidden bg-forest", className)}>
        <img src={src} alt={alt} loading="lazy" decoding="async" className={cn("pimg h-full w-full object-cover", imgClassName)} />
      </div>
    );
  }
  const angle = [18, 52, 78, 30, 64][seed % 5]!;
  return (
    <div
      role="img"
      aria-label={alt || "Replaceable photograph placeholder"}
      className={cn("relative overflow-hidden bg-forest", className)}
      style={{
        backgroundImage: `radial-gradient(ellipse 70% 55% at ${angle}% 8%, hsl(148 30% 24% / .85), transparent 70%), linear-gradient(180deg, hsl(155 32% 11%), hsl(160 22% 6%))`,
      }}
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className="pimg absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id={`beam${seed}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f3f0e8" stopOpacity=".16" />
            <stop offset="1" stopColor="#f3f0e8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`M${angle - 4} 0h8L${angle + 30} 82H${angle - 30}z`} fill={`url(#beam${seed})`} />
        {SHAPES[seed % SHAPES.length]}
      </svg>
      <div className="absolute inset-0 opacity-[0.07] mix-blend-overlay" style={{ backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence baseFrequency='.9' numOctaves='2'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")" }} />
      {label ? <span className="meta absolute bottom-3 left-3 rounded-sm bg-scrim/70 px-2 py-1 !text-on-scrim">{label}</span> : null}
    </div>
  );
}
