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
  const sizes = ["md:col-span-7 aspect-[16/10]", "md:col-span-5 aspect-[4/5] md:mt-24", "md:col-span-5 aspect-[4/5]", "md:col-span-7 aspect-[16/10] md:mt-16"];
  const caps = [
    ["01", t("cap.1")],
    ["02", t("cap.2")],
    ["03", t("cap.3")],
    ["04", t("cap.4")],
    ["05", t("cap.5")],
  ];
  const why = [
    [t("why.1t"), t("why.1d")],
    [t("why.2t"), t("why.2d")],
    [t("why.3t"), t("why.3d")],
    [t("why.4t"), t("why.4d")],
  ];

  return (
    <>
      <section className="relative isolate flex min-h-[90vh] items-center overflow-hidden bg-obsidian pt-28">
        <HeroScene />
        <div className="wrap relative">
          <p className="eyebrow hero-in mb-6 max-w-lg" style={{ "--d": "700ms" } as any}>{t("hero.eyebrow")}</p>
          <h1 className="max-w-3xl text-[clamp(2.6rem,6.6vw,5.5rem)] font-extrabold leading-[1.02] tracking-tight">
            <span className="hero-in block" style={{ "--d": "900ms" } as any}>{t("hero.title")}</span>
          </h1>
          <p className="hero-in mt-8 max-w-xl text-lg text-ivory/85 md:text-xl" style={{ "--d": "1300ms" } as any}>{t("hero.sub")}</p>
          <div className="hero-in mt-10 flex flex-wrap gap-4" style={{ "--d": "1600ms" } as any}>
            <Link to="/products" className="inline-flex min-h-12 items-center rounded-md bg-copper px-7 font-bold text-obsidian transition-colors hover:bg-ivory">{t("cta.explore")}</Link>
            <Link to="/process" className="inline-flex min-h-12 items-center rounded-md border border-ivory/30 px-7 font-semibold transition-colors hover:border-copper hover:text-copper">{t("cta.approach")}</Link>
          </div>
        </div>
      </section>

      <Section>
        <div className="grid items-center gap-14 md:grid-cols-12">
          <div className="reveal md:col-span-5">
            <Eyebrow>{t("intro.eyebrow")}</Eyebrow>
            <h2 className="text-[clamp(1.9rem,3.6vw,3rem)] font-extrabold leading-tight">{t("intro.title")}</h2>
            <p className="mt-6 max-w-md text-lg text-ivory/75">{t("intro.body")}</p>
            <Link to="/about" className="mt-8 inline-flex items-center gap-2 border-b border-copper pb-1 font-semibold text-copper">{t("intro.link")} →</Link>
          </div>
          <div className="mask-reveal-x md:col-span-7">
            <Photo seed={3} src="/images/stock/cargo-containers.jpg" alt="Shipping containers stacked in a yard" className="aspect-[5/4] rounded-lg" />
          </div>
        </div>
      </Section>

      <Section tone="forest">
        <div className="reveal mb-14 max-w-2xl">
          <Eyebrow>{t("disc.eyebrow")}</Eyebrow>
          <h2 className="font-display text-[clamp(2.2rem,4.6vw,3.6rem)] leading-tight">{t("disc.title")}</h2>
          <p className="mt-5 text-lg text-ivory/75">{t("disc.sub")}</p>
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
        <Link to="/products" className="mt-12 inline-flex min-h-12 items-center rounded-md border border-copper px-6 font-semibold text-copper transition-colors hover:bg-copper hover:text-obsidian">{t("cta.viewAll")} →</Link>
      </Section>

      <Section>
        <div className="reveal mb-14 max-w-2xl">
          <Eyebrow>{t("feat.eyebrow")}</Eyebrow>
          <h2 className="text-[clamp(1.9rem,3.8vw,3rem)] font-extrabold leading-tight">{t("feat.title")}</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {(featured ?? []).slice(0, 6).map((p: any, i: number) => (
            <div key={p.id} className={i % 3 === 1 ? "md:mt-16" : i % 3 === 2 ? "md:mt-8" : ""}>
              <ProductCard p={p} index={i} ratio={i % 3 === 1 ? "aspect-[4/5]" : "aspect-[4/5]"} />
            </div>
          ))}
        </div>
      </Section>

      <Section tone="forest">
        <h2 className="reveal max-w-3xl text-[clamp(1.9rem,3.8vw,3rem)] font-extrabold leading-tight">{t("cap.title")}</h2>
        <p className="meta mt-4">{t("cap.sub")}</p>
        <div className="relative mt-16 grid gap-10 md:grid-cols-5">
          <div className="line-reveal-x absolute left-0 right-0 top-[7px] hidden h-px bg-copper/60 md:block" />
          {caps.map(([n, label]) => (
            <div key={n} className="stage relative">
              <span className="relative block size-[15px] rounded-full border-2 border-copper bg-forest" />
              <p className="meta mt-5 !text-copper">{n}</p>
              <p className="mt-2 text-lg font-semibold">{label}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <Eyebrow>{t("why.title")}</Eyebrow>
        <div className="divide-y divide-line border-y border-line">
          {why.map(([h, d], i) => (
            <div key={h} className="reveal grid items-baseline gap-4 py-8 md:grid-cols-12">
              <span className="meta md:col-span-1">0{i + 1}</span>
              <h3 className="font-display text-[clamp(1.8rem,3.4vw,2.8rem)] leading-tight md:col-span-6">{h}</h3>
              <p className="max-w-md text-ivory/75 md:col-span-5">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="forest">
        <div className="grid items-center gap-12 md:grid-cols-12">
          <div className="reveal md:col-span-4">
            <h2 className="text-[clamp(1.9rem,3.6vw,3rem)] font-extrabold leading-tight">{t("global.title")}</h2>
            <p className="meta mt-6 normal-case tracking-normal">{t("global.note")}</p>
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
