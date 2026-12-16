import { useT } from "@/lib/i18n";
import { YekuneniMark } from "./Wordmark";

/** CSS-3D prototype of the future Three.js hero. Static (no drift) on mobile / reduced motion. */
export function HeroScene() {
  const { t } = useT();
  const W = 34, H = 22, D = 20; // em units
  const rib = "repeating-linear-gradient(90deg, hsl(var(--line)/.55) 0 1px, transparent 1px 1.1em)";
  const face = (style: React.CSSProperties, extra = "") => (
    <div className={`face border border-copper/40 ${extra}`} style={{ ...style }} />
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="mask-hero absolute inset-0">
        <img src="/images/categories/pulses-and-cereals.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 55% 60% at 72% 38%, hsl(var(--copper) / .14), transparent 70%)" }} />
        <div className="absolute right-[8%] top-[18%] size-56 opacity-[0.09] animate-[floatSlow_9s_ease-in-out_infinite] sm:size-72 md:right-[10%] md:size-96">
          <YekuneniMark className="h-full w-full" />
        </div>
        <div className="absolute right-[6%] top-[16%] h-[55%] w-px bg-gradient-to-b from-copper/80 to-transparent" />
        <div className="scene absolute right-[2%] top-[22%] h-[60%] w-[58%] lg:right-[4%]" style={{ fontSize: "clamp(7px, 1.05vw, 15px)" }}>
          <div className="scene-drift absolute left-1/2 top-1/2" style={{ width: 0, height: 0 }}>
            <div className="box3d absolute" style={{ width: `${W}em`, height: `${H}em`, left: `-${W / 2}em`, top: `-${H / 2}em` }}>
              {face({ width: `${W}em`, height: `${H}em`, transform: `translateZ(${D / 2}em)`, backgroundImage: rib, background: undefined }, "bg-forest/10")}
              {face({ width: `${W}em`, height: `${H}em`, transform: `rotateY(180deg) translateZ(${D / 2}em)` }, "bg-obsidian/30")}
              {face({ width: `${D}em`, height: `${H}em`, left: `${(W - D) / 2}em`, transform: `rotateY(90deg) translateZ(${W / 2}em)`, backgroundImage: rib }, "bg-surface/60")}
              {face({ width: `${D}em`, height: `${H}em`, left: `${(W - D) / 2}em`, transform: `rotateY(-90deg) translateZ(${W / 2}em)`, backgroundImage: rib }, "bg-forest/40")}
              {face({ width: `${W}em`, height: `${D}em`, top: `${(H - D) / 2}em`, transform: `rotateX(90deg) translateZ(${H / 2}em)` }, "bg-ivory/[0.05]")}
              {face({ width: `${W}em`, height: `${D}em`, top: `${(H - D) / 2}em`, transform: `rotateX(-90deg) translateZ(${H / 2}em)` }, "bg-obsidian/60")}
              <div className="face" style={{ width: `${W * 0.6}em`, height: `${H * 0.7}em`, left: `${W * 0.2}em`, top: `${H * 0.15}em`, transform: "translateZ(0)", border: "1px solid hsl(var(--copper)/.25)" }} />
            </div>
          </div>
        </div>
        <svg viewBox="0 0 600 300" className="absolute bottom-[6%] right-[2%] h-[28%] w-[70%] opacity-80 md:bottom-[8%] md:right-[3%] md:h-[30%] md:w-[52%] md:opacity-100" fill="none">
          <path className="route-line" d="M30 230 C 160 60, 360 40, 560 190" stroke="hsl(29 47% 54%)" strokeWidth="1.2" />
          <path className="route-line" style={{ animationDelay: "2.8s" }} d="M90 270 C 220 150, 400 130, 560 190" stroke="hsl(125 7% 67%)" strokeOpacity=".6" strokeWidth="1" />
          <circle cx="560" cy="190" r="4" fill="hsl(29 47% 54%)" />
          <circle cx="30" cy="230" r="2.5" fill="hsl(44 31% 93%)" />
          <circle cx="90" cy="270" r="2.5" fill="hsl(44 31% 93%)" />
        </svg>
        <p className="meta absolute bottom-6 right-6 hidden md:block">{t("hero.concept")}</p>
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/70 to-transparent md:via-obsidian/40" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-obsidian to-transparent" />
    </div>
  );
}
