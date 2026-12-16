import { useActionQuery } from "@agent-native/core/client/hooks";
import { Link } from "react-router";

import { Photo } from "@/components/site/Photo";
import { HeroScene } from "@/components/site/HeroScene";
import { ProductCard } from "@/components/site/ProductCard";
import { CtaBand, Eyebrow, Section } from "@/components/site/ui";
import { useT } from "@/lib/i18n";

export function meta() {
  return [
    { title: "Yekuneni — Ethiopian import company" },
    { name: "description", content: "Connecting global supply to local demand. Discover imported products and request a quote." },
  ];
}

const CAPS = [
  ["01", "Product identification"],
  ["02", "Supplier communication"],
  ["03", "Requirement coordination"],
  ["04", "Documentation coordination"],
  ["05", "Delivery & logistics coordination"],
];
const WHY = [
  ["Product-focused approach", "Every conversation starts with the product and the requirement behind it."],
  ["Transparent communication", "Clear, written answers on what can and cannot be confirmed."],
  ["International supply connections", "Access to sourcing channels, described only once verified."],
  ["Professional business relationships", "Built for repeat business, not one-off transactions."],
];

export default function Home() {
  const { t, trCat } = useT();
  const { data: cats } = useActionQuery("list-categories", {});
  const { data: featured } = useActionQuery("list-products", { featured: true });
  const sizes = ["md:col-span-7 aspect-[16/10]", "md:col-span-5 aspect-[4/3] md:mt-10", "md:col-span-5 aspect-[4/3]", "md:col-span-7 aspect-[16/10] md:mt-8"];
  const caps = [
    {
      n: "01",
      title: t("cap.1"),
      desc: "Direct lot sourcing across Ethiopia's spice, coffee, and pulse regions.",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      ),
    },
    {
      n: "02",
      title: t("cap.2"),
      desc: "Direct coordination with vetted local farmers, cooperatives, and mills.",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
    },
    {
      n: "03",
      title: t("cap.3"),
      desc: "Cleaning, grading, moisture checks, and export packaging to spec.",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
      ),
    },
    {
      n: "04",
      title: t("cap.4"),
      desc: "Phytosanitary, origin, quality certificates, and customs paperwork.",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6" />
          <path d="M8 13h8M8 17h5" />
        </svg>
      ),
    },
    {
      n: "05",
      title: t("cap.5"),
      desc: "Container stuffing, Djibouti port transit, and FOB/CIF dispatch.",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M2 20s2.5-1 5-1 3.5 1 5 1 2.5-1 5-1 5 1 5 1" />
          <path d="M4 17l-1.5-5h19L20 17" />
          <path d="M6 12V7h12v5" />
          <path d="M10 7V4h4v3" />
        </svg>
      ),
    },
  ];
  const why = [
    [t("why.1t"), t("why.1d")],
    [t("why.2t"), t("why.2d")],
    [t("why.3t"), t("why.3d")],
    [t("why.4t"), t("why.4d")],
  ];

  return (
    <>
      <section className="relative isolate flex min-h-[76vh] items-center overflow-hidden bg-obsidian pb-12 pt-20 md:min-h-[82vh] md:pt-24">
        <HeroScene />
        <div className="wrap relative">
          <p className="eyebrow hero-in mb-4 max-w-lg" style={{ "--d": "700ms" } as any}>{t("hero.eyebrow")}</p>
          <h1 className="max-w-3xl text-[clamp(2rem,5vw,3.9rem)] font-extrabold leading-[1.06] tracking-tight">
            <span className="hero-in block" style={{ "--d": "900ms" } as any}>{t("hero.title")}</span>
          </h1>
          <p className="hero-in mt-5 max-w-xl text-base text-ivory/85 md:text-lg" style={{ "--d": "1300ms" } as any}>{t("hero.sub")}</p>
          <div className="hero-in mt-6 flex flex-wrap gap-2.5 sm:mt-7 sm:gap-3" style={{ "--d": "1600ms" } as any}>
            <Link to="/products" className="inline-flex min-h-9 items-center rounded-md bg-copper px-4 py-2 text-xs font-bold text-obsidian transition-colors hover:bg-ivory sm:min-h-10 sm:px-5 sm:py-2.5 sm:text-sm">{t("cta.explore")}</Link>
            <Link to="/process" className="inline-flex min-h-9 items-center rounded-md border border-ivory/30 px-4 py-2 text-xs font-semibold transition-colors hover:border-copper hover:text-copper sm:min-h-10 sm:px-5 sm:py-2.5 sm:text-sm">{t("cta.approach")}</Link>
          </div>
        </div>
      </section>

      <Section>
        <div className="grid items-center gap-10 md:grid-cols-12">
          <div className="reveal md:col-span-5">
            <Eyebrow>{t("intro.eyebrow")}</Eyebrow>
            <h2 className="text-[clamp(1.5rem,3vw,2.35rem)] font-extrabold leading-tight">{t("intro.title")}</h2>
            <p className="mt-4 max-w-md text-sm text-ivory/75 md:text-base">{t("intro.body")}</p>
            <Link to="/about" className="mt-6 inline-flex items-center gap-2 border-b border-copper pb-1 text-sm font-semibold text-copper">{t("intro.link")} →</Link>
          </div>
          <div className="mask-reveal-x md:col-span-7">
            <Photo seed={3} src="/images/stock/cargo-containers.jpg" alt="Shipping containers stacked in a yard" className="aspect-[5/4] rounded-lg" />
          </div>
        </div>
      </Section>

      <Section tone="forest">
        <div className="reveal mb-10 max-w-2xl">
          <Eyebrow>{t("disc.eyebrow")}</Eyebrow>
          <h2 className="font-display text-[clamp(1.75rem,3.6vw,2.75rem)] leading-tight">{t("disc.title")}</h2>
          <p className="mt-3.5 text-sm text-ivory/75 md:text-base">{t("disc.sub")}</p>
        </div>
        <div className="grid gap-6 md:grid-cols-12">
          {(cats ?? []).slice(0, 4).map((rawCat: any, i: number) => {
            const c = trCat(rawCat);
            return (
              <Link key={c.id} to={`/categories/${c.slug}`} className={`pcard group relative block overflow-hidden rounded-lg border border-line ${sizes[i]}`}>
                <div className={i % 2 ? "mask-reveal-x h-full" : "mask-reveal h-full"}>
                  <Photo src={c.imageUrl} seed={i + 1} alt={c.name} className="h-full w-full" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-scrim/90 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 text-on-scrim">
                  <div>
                    <p className="meta !text-copper">0{i + 1}</p>
                    <h3 className="ptitle mt-1 text-2xl font-bold">{c.name}</h3>
                  </div>
                  <span className="parrow grid size-10 place-items-center rounded-full border border-copper text-copper" aria-hidden>↗</span>
                </div>
              </Link>
            );
          })}
        </div>
        <Link to="/products" className="mt-8 inline-flex min-h-9 items-center rounded-md border border-copper px-4 py-2 text-xs font-semibold text-copper transition-colors hover:bg-copper hover:text-obsidian sm:min-h-10 sm:px-5 sm:text-sm">{t("cta.viewAll")} →</Link>
      </Section>

      <Section>
        <div className="reveal mb-10 max-w-2xl">
          <Eyebrow>{t("feat.eyebrow")}</Eyebrow>
          <h2 className="text-[clamp(1.5rem,3.2vw,2.35rem)] font-extrabold leading-tight">{t("feat.title")}</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(featured ?? []).slice(0, 6).map((p: any, i: number) => (
            <ProductCard key={p.id} p={p} index={i} ratio="aspect-[4/3]" />
          ))}
        </div>
      </Section>

      <Section tone="forest">
        <div className="reveal max-w-2xl">
          <Eyebrow>How we work</Eyebrow>
          <h2 className="text-[clamp(1.5rem,3.2vw,2.35rem)] font-extrabold leading-tight">{t("cap.title")}</h2>
          <p className="mt-3 text-sm text-ivory/75 md:text-base">
            From verified Ethiopian farm lots to export-ready container dispatch in five coordinated stages.
          </p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {caps.map((c, idx) => (
            <div
              key={c.n}
              style={{ "--stagger": `${idx * 65}ms` } as React.CSSProperties}
              className="reveal group relative flex flex-col justify-between rounded-lg border border-line bg-obsidian/70 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-copper/75 hover:bg-surface/80"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="grid size-9 place-items-center rounded-md border border-copper/40 bg-forest text-copper transition-colors group-hover:bg-copper group-hover:text-obsidian">
                    {c.icon}
                  </span>
                  <span className="meta !text-copper">{c.n}</span>
                </div>
                <h3 className="mt-4 text-base font-bold leading-snug text-ivory">{c.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-ivory/70">{c.desc}</p>
              </div>
              <div className="mt-4 h-0.5 w-8 bg-copper/40 transition-all duration-300 group-hover:w-full group-hover:bg-copper" />
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <Eyebrow>{t("why.title")}</Eyebrow>
        <div className="divide-y divide-line border-y border-line">
          {why.map(([h, d], i) => (
            <div key={h} className="reveal grid items-baseline gap-3 py-6 md:grid-cols-12">
              <span className="meta md:col-span-1">0{i + 1}</span>
              <h3 className="font-display text-xl leading-tight md:col-span-6 md:text-2xl">{h}</h3>
              <p className="max-w-md text-sm text-ivory/75 md:col-span-5 md:text-base">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="forest">
        <div className="grid items-center gap-10 md:grid-cols-12">
          <div className="reveal md:col-span-4">
            <h2 className="text-[clamp(1.5rem,3vw,2.35rem)] font-extrabold leading-tight">{t("global.title")}</h2>
            <p className="meta mt-4 normal-case tracking-normal">{t("global.note")}</p>
          </div>
          <div className="md:col-span-8">
            <svg viewBox="0 0 800 380" className="w-full rounded-lg border border-line bg-obsidian" role="img" aria-label="Conceptual map of supply routes connecting to Ethiopia">
              {Array.from({ length: 19 * 9 }).map((_, i) => (
                <circle key={i} cx={30 + (i % 19) * 40} cy={30 + Math.floor(i / 19) * 40} r="1.4" fill="hsl(145 14% 23%)" />
              ))}
              {[
                "M120 120 C 260 40, 460 60, 560 230",
                "M690 110 C 650 160, 600 190, 560 230",
                "M180 300 C 300 330, 450 300, 560 230",
              ].map((d, i) => (
                <path key={i} d={d} className="route-line" style={{ animationDelay: `${i * 0.6}s` }} fill="none" stroke="hsl(29 47% 54%)" strokeWidth="1.2" />
              ))}
              {[[120, 120, "ORIGIN A"], [690, 110, "ORIGIN B"], [180, 300, "ORIGIN C"]].map(([x, y, l]) => (
                <g key={l as string}><circle cx={x as number} cy={y as number} r="4" fill="hsl(44 31% 93%)" /><text x={(x as number) + 10} y={(y as number) + 4} fill="hsl(125 7% 67%)" fontSize="11" fontFamily="monospace" letterSpacing="2">{l}</text></g>
              ))}
              <circle cx="560" cy="230" r="14" fill="none" stroke="hsl(29 47% 54%)" opacity=".4" />
              <circle cx="560" cy="230" r="5" fill="hsl(29 47% 54%)" />
              <text x="580" y="226" fill="hsl(44 31% 93%)" fontSize="12" fontFamily="monospace" letterSpacing="2">ETHIOPIA</text>
            </svg>
          </div>
        </div>
      </Section>

      <CtaBand title={t("ctaband.title")} sub={t("ctaband.sub")} cta={t("cta.quote")} />
    </>
  );
}
