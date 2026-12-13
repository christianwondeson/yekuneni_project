import { Link } from "react-router";
import { useState } from "react";

import { useT } from "@/lib/i18n";
import { Photo } from "./Photo";

export function Section({ children, className = "", tone = "base", id }: { children: React.ReactNode; className?: string; tone?: "base" | "forest"; id?: string }) {
  return (
    <section id={id} className={`${tone === "forest" ? "bg-forest" : "bg-obsidian"} py-20 md:py-32 ${className}`}>
      <div className="wrap">{children}</div>
    </section>
  );
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="eyebrow mb-5 flex items-center gap-3"><span className="h-px w-8 bg-copper" />{children}</p>;
}

export function PageHero({ eyebrow, title, sub, crumbs, seed = 0, image }: { eyebrow: string; title: string; sub: string; crumbs?: { label: string; to?: string }[]; seed?: number; image?: string | null }) {
  return (
    <section className="relative isolate overflow-hidden bg-obsidian pb-16 pt-36 md:pb-24 md:pt-48">
      <Photo seed={seed} src={image} className="mask-hero absolute inset-0 -z-10 opacity-45" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-obsidian via-obsidian/80 to-obsidian/20" />
      <div className="wrap">
        {crumbs ? (
          <nav aria-label="Breadcrumb" className="meta hero-in mb-8 flex flex-wrap gap-2">
            {crumbs.map((c, i) => (
              <span key={i} className="flex gap-2">
                {c.to ? <Link to={c.to} className="hover:text-copper">{c.label}</Link> : <span className="text-ivory">{c.label}</span>}
                {i < crumbs.length - 1 ? <span aria-hidden>/</span> : null}
              </span>
            ))}
          </nav>
        ) : null}
        <p className="eyebrow hero-in mb-5" style={{ "--d": "100ms" } as any}>{eyebrow}</p>
        <h1 className="hero-in max-w-4xl text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold leading-[1.04] tracking-tight" style={{ "--d": "200ms" } as any}>{title}</h1>
        <p className="hero-in mt-6 max-w-xl text-lg text-ivory/80" style={{ "--d": "350ms" } as any}>{sub}</p>
      </div>
    </section>
  );
}

export function CtaBand({ title, sub, cta, to = "/contact", seed = 2, image = "/images/categories/ethiopian-coffee.jpg" }: { title: string; sub?: string; cta: string; to?: string; seed?: number; image?: string | null }) {
  return (
    <section className="relative isolate overflow-hidden border-y border-line bg-forest py-24 md:py-32">
      <Photo seed={seed} src={image} className="absolute inset-0 -z-10 opacity-35" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-obsidian/80 to-forest/60" />
      <div className="wrap reveal">
        <div className="mb-8 h-px w-16 bg-copper" />
        <h2 className="max-w-3xl text-[clamp(2rem,4.4vw,3rem)] font-extrabold leading-tight">{title}</h2>
        {sub ? <p className="mt-5 max-w-xl text-lg text-ivory/80">{sub}</p> : null}
        <Link to={to} className="mt-10 inline-flex min-h-12 items-center gap-3 rounded-md bg-copper px-7 py-3.5 font-bold text-obsidian transition-colors duration-200 hover:bg-ivory">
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
                className={`flex min-h-14 w-full items-center justify-between gap-6 py-5 text-left text-lg font-semibold transition-colors duration-200 ${on ? "text-copper" : "hover:text-copper"}`}
              >
                {it.q}
                <span aria-hidden className={`relative size-4 shrink-0`}>
                  <span className="absolute left-0 top-1/2 h-px w-4 bg-current" />
                  <span className={`absolute left-1/2 top-0 h-4 w-px bg-current transition-transform duration-300 ${on ? "scale-y-0" : ""}`} />
                </span>
              </button>
            </h3>
            <div id={`faq-${i}`} role="region" aria-labelledby={`faq-btn-${i}`} className={`grid transition-all duration-300 ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
              <div className="overflow-hidden"><p className="max-w-2xl pb-6 text-ivory/80">{it.a}</p></div>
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
    <div className="grid place-items-center border border-dashed border-line px-6 py-20 text-center">
      <div>
        <div className="mx-auto mb-6 h-px w-12 bg-copper" />
        <p className="font-display text-3xl">{title}</p>
        {action ? <button type="button" onClick={onAction} className="mt-6 rounded-md border border-copper px-5 py-3 text-sm font-semibold text-copper transition-colors hover:bg-copper hover:text-obsidian">{action}</button> : null}
      </div>
    </div>
  );
}

export function useTranslated() { return useT(); }
