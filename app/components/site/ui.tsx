import { Link } from "react-router";
import { useState } from "react";

import { useT } from "@/lib/i18n";
import { Photo } from "./Photo";
import { YekuneniMark } from "./Wordmark";

export function LogoWatermark({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none select-none opacity-[0.045] [.site-light_&]:opacity-[0.055] ${className}`} aria-hidden="true">
      <YekuneniMark className="h-full w-full" />
    </div>
  );
}

export function Section({ children, className = "", tone = "base", id }: { children: React.ReactNode; className?: string; tone?: "base" | "forest"; id?: string }) {
  return (
    <section id={id} className={`${tone === "forest" ? "bg-forest" : "bg-obsidian"} py-12 md:py-20 ${className}`}>
      <div className="wrap">{children}</div>
    </section>
  );
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="eyebrow mb-3">{children}</p>;
}

export function PageHero({ eyebrow, title, sub, crumbs, seed = 0, image }: { eyebrow: string; title: string; sub: string; crumbs?: { label: string; to?: string }[]; seed?: number; image?: string | null }) {
  return (
    <section className="relative isolate overflow-hidden bg-obsidian pb-10 pt-24 md:pb-16 md:pt-32">
      <Photo seed={seed} src={image} className="mask-hero absolute inset-0 -z-10 opacity-45" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-obsidian via-obsidian/80 to-obsidian/20" />
      <div className="wrap">
        {crumbs ? (
          <nav aria-label="Breadcrumb" className="meta hero-in mb-5 flex flex-wrap gap-2">
            {crumbs.map((c, i) => (
              <span key={i} className="flex gap-2">
                {c.to ? <Link to={c.to} className="hover:text-copper">{c.label}</Link> : <span className="text-ivory">{c.label}</span>}
                {i < crumbs.length - 1 ? <span aria-hidden>/</span> : null}
              </span>
            ))}
          </nav>
        ) : null}
        <p className="eyebrow hero-in mb-3.5" style={{ "--d": "100ms" } as any}>{eyebrow}</p>
        <h1 className="hero-in max-w-3xl text-[clamp(1.85rem,4.5vw,3.25rem)] font-extrabold leading-[1.08] tracking-tight" style={{ "--d": "200ms" } as any}>{title}</h1>
        <p className="hero-in mt-4 max-w-xl text-base text-ivory/80 md:text-lg" style={{ "--d": "350ms" } as any}>{sub}</p>
      </div>
    </section>
  );
}

export function CtaBand({ title, sub, cta, to = "/contact", seed = 2, image = "/images/categories/ethiopian-coffee.jpg" }: { title: string; sub?: string; cta: string; to?: string; seed?: number; image?: string | null }) {
  return (
    <section className="relative isolate overflow-hidden border-y border-line bg-forest py-14 md:py-20">
      <Photo seed={seed} src={image} className="absolute inset-0 -z-10 opacity-35" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-obsidian/80 to-forest/60" />
      <LogoWatermark className="absolute -right-10 top-1/2 -z-10 size-64 -translate-y-1/2 animate-[floatSlow_11s_ease-in-out_infinite] md:size-88" />
      <div className="wrap reveal">
        <h2 className="max-w-2xl text-[clamp(1.5rem,3.4vw,2.35rem)] font-extrabold leading-tight">{title}</h2>
        {sub ? <p className="mt-3.5 max-w-xl text-sm text-ivory/80 md:text-base">{sub}</p> : null}
        <Link to={to} className="mt-6 inline-flex min-h-9 items-center gap-2 rounded-md bg-copper px-4 py-2 text-xs font-bold text-obsidian transition-colors duration-200 hover:bg-ivory sm:mt-7 sm:min-h-10 sm:px-5 sm:py-2.5 sm:text-sm">
          {cta} <span aria-hidden>→</span>
        </Link>
      </div>
    </section>
  );
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((it, i) => {
        const on = open === i;
        return (
          <div key={i}>
            <h3>
              <button
                type="button"
                aria-expanded={on}
                aria-controls={`faq-${i}`}
                id={`faq-btn-${i}`}
                onClick={() => setOpen(on ? null : i)}
                className={`flex min-h-10 w-full items-center justify-between gap-4 py-3 text-left text-sm font-semibold transition-colors duration-200 sm:text-base md:text-lg ${on ? "text-copper" : "hover:text-copper"}`}
              >
                {it.q}
                <span aria-hidden className={`relative size-4 shrink-0`}>
                  <span className="absolute left-0 top-1/2 h-px w-4 bg-current" />
                  <span className={`absolute left-1/2 top-0 h-4 w-px bg-current transition-transform duration-300 ${on ? "scale-y-0" : ""}`} />
                </span>
              </button>
            </h3>
            <div id={`faq-${i}`} role="region" aria-labelledby={`faq-btn-${i}`} className={`grid transition-all duration-300 ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
              <div className="overflow-hidden"><p className="max-w-2xl pb-4 text-sm text-ivory/80 md:text-base">{it.a}</p></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function PageLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex min-h-[60vh] w-full flex-col items-center justify-center bg-obsidian px-6 py-24 text-ivory" role="status" aria-label={label}>
      <span className="font-sans text-sm font-extrabold tracking-[0.28em] text-ivory/90">YEKUNENI</span>
      <div className="mt-5 h-px w-36 overflow-hidden bg-line">
        <div className="h-full w-1/2 animate-[pulse_1.2s_ease-in-out_infinite] bg-copper" />
      </div>
    </div>
  );
}

export function StateBox({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <div className="grid place-items-center border border-dashed border-line px-6 py-12 text-center">
      <div>
        <div className="mx-auto mb-4 h-px w-10 bg-copper" />
        <p className="font-display text-xl md:text-2xl">{title}</p>
        {action ? <button type="button" onClick={onAction} className="mt-5 rounded-md border border-copper px-4 py-2 text-xs font-semibold text-copper transition-colors hover:bg-copper hover:text-obsidian md:text-sm">{action}</button> : null}
      </div>
    </div>
  );
}

export function useTranslated() { return useT(); }
