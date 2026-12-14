import { useActionQuery } from "@agent-native/core/client/hooks";
import { Link, useParams } from "react-router";

import { Photo } from "@/components/site/Photo";
import { ProductCard } from "@/components/site/ProductCard";
import { CtaBand, Eyebrow, PageHero, PageLoader, Section, StateBox } from "@/components/site/ui";
import { useT } from "@/lib/i18n";

export function meta() {
  return [{ title: "Category — Yekuneni" }];
}

const GALLERY: Record<string, (string | undefined)[]> = {
  "green-coffee": ["/images/categories/ethiopian-coffee.jpg", "/images/products/washed-green-coffee.jpg", "/images/products/unwashed-green-coffee.jpg"],
  spices: ["/images/categories/spices.jpg", "/images/products/turmeric.jpg", "/images/products/black-cumin-seed.jpg"],
  "beans-and-pulses": ["/images/categories/beans-and-pulses.jpg", "/images/products/red-kidney-beans.jpg", "/images/products/mung-beans.jpg"],
};

const INFO = [
  ["Careful sourcing & selection", "Direct coordination with Ethiopian growers and regional suppliers."],
  ["Cleaning, grading & moisture", "Attention to cleanliness, moisture content, and foreign matter limits."],
  ["Export packaging & delivery", "Suitable export-grade packaging prepared to buyer specifications."],
];

export default function Category() {
  const { slug = "" } = useParams();
  const { t, trCat } = useT();
  const { data: cats, isLoading } = useActionQuery("list-categories", {});
  const { data: prods } = useActionQuery("list-products", { category: slug });
  const rawCat = (cats ?? []).find((c: any) => c.slug === slug);
  if (isLoading) return <div className="pt-20"><PageLoader label={t("common.loading")} /></div>;
  if (!rawCat) return <div className="wrap pb-20 pt-44"><StateBox title="Category not found" action={t("cta.viewAll")} onAction={() => (location.href = "/products")} /></div>;
  const cat = trCat(rawCat);
  const idx = (cats ?? []).indexOf(rawCat);
  const [editorial, closeup, detail] = GALLERY[slug] ?? [];
  const others = (cats ?? []).filter((c: any) => c.slug !== slug).slice(0, 3).map((c: any) => trCat(c));

  return (
    <>
      <PageHero
        eyebrow="Product category" title={cat.name} seed={idx + 1} image={cat.imageUrl}
        sub="Explore products within this category and discover the information relevant to your business."
        crumbs={[{ label: "Home", to: "/" }, { label: t("nav.products"), to: "/products" }, { label: cat.name }]}
      />
      <Section>
        <div className="grid gap-8 md:grid-cols-12">
          <div className="reveal md:col-span-6">
            <Eyebrow>Category introduction</Eyebrow>
            <p className="font-display text-2xl leading-snug md:text-3xl">{cat.description}</p>
          </div>
          <dl className="reveal divide-y divide-line border-y border-line md:col-span-5 md:col-start-8">
            {[
              ["Sourcing & preparation", "Careful selection, cleaning, and grading according to buyer specifications."],
              ["Commercial applications", "Supplied for international importers, wholesalers, distributors, and food processors."],
              ["Export coordination", "Reliable communication, quality inspection, and export-ready packaging."],
            ].map(([l, d]) => (
              <div key={l} className="py-4"><dt className="meta !text-copper">{l}</dt><dd className="mt-1.5 text-sm text-ivory/75 md:text-base">{d}</dd></div>
            ))}
          </dl>
        </div>
      </Section>
      <Section tone="forest" className="!py-16">
        <div className="grid grid-cols-6 gap-4 md:grid-cols-12">
          <div className="mask-reveal col-span-6 md:col-span-7"><Photo seed={idx + 2} src={editorial} alt={`${cat.name} — editorial`} className="aspect-[16/10] rounded-lg"label="Editorial crop" /></div>
          <div className="mask-reveal-x col-span-3 md:col-span-3"><Photo seed={idx + 3} src={closeup} alt={`${cat.name} — close-up`} className="aspect-[4/5] rounded-lg"label="Close-up" /></div>
          <div className="mask-reveal col-span-3 md:col-span-2 md:mt-16"><Photo seed={idx + 4} src={detail} alt={`${cat.name} — detail`} className="aspect-[3/5] rounded-lg"label="Detail" /></div>
        </div>
      </Section>
      {slug === "green-coffee" ? (
        <Section tone="forest">
          <div className="grid gap-12 md:grid-cols-12 md:items-center">
            <div className="reveal md:col-span-6">
              <Eyebrow>Ethiopian Coffee</Eyebrow>
              <h2 className="text-[clamp(1.9rem,3.6vw,2.8rem)] font-extrabold">Washed and Natural green coffee from Yirgacheffe, Sidama, Guji, and Limu.</h2>
              <p className="mt-6 text-ivory/75">
                Ethiopia, the birthplace of coffee, is renowned worldwide for its exceptional coffee quality, distinctive flavors, and rich heritage. Yekuneni Import and Export PLC supplies both Washed and Natural green coffee beans according to international buyers&apos; requirements.
              </p>
            </div>
            <figure className="reveal md:col-span-6">
              <Photo seed={9} src="/images/categories/ethiopian-coffee.jpg" alt="Coffee beans from Ethiopia" className="aspect-[4/3] rounded-lg" />
              <figcaption className="meta mt-3 normal-case tracking-normal">Photo: Wikimedia Commons, CC BY-SA 4.0.</figcaption>
            </figure>
          </div>
        </Section>
      ) : null}
      <Section>
        <h2 className="reveal mb-8 text-[clamp(1.5rem,3vw,2.25rem)] font-extrabold">Products within this category</h2>
        {prods?.length ? (
          <div className="grid gap-6 md:grid-cols-4">{prods.map((p: any, i: number) => <ProductCard key={p.id} p={p} index={i} />)}</div>
        ) : <StateBox title={t("common.noResults")} />}
      </Section>
      <Section tone="forest">
        <Eyebrow>Our quality commitment</Eyebrow>
        <p className="meta mb-8 normal-case tracking-normal">Over 15 years of experience supplying international buyers with consistent quality.</p>
        <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-3">
          {INFO.map(([h, d]) => <div key={h} className="reveal bg-forest p-6"><h3 className="text-lg font-bold">{h}</h3><p className="mt-2.5 text-sm text-ivory/70">{d}</p></div>)}
        </div>
      </Section>
      <CtaBand title={`Interested in ${cat.name}?`} sub="Share your product requirements with our team." cta="Enquire About This Category" to={`/contact?category=${encodeURIComponent(cat.name)}`} />
      <Section>
        <p className="meta mb-8">Related categories</p>
        <div className="grid gap-6 md:grid-cols-3">
          {others.map((c: any, i: number) => (
            <Link key={c.id} to={`/categories/${c.slug}`} className="pcard group relative block aspect-[4/3] overflow-hidden rounded-lg border border-line">
              <Photo seed={i + 5} src={c.imageUrl} className="h-full w-full" />
              <span className="absolute inset-0 bg-gradient-to-t from-scrim/90 to-transparent" />
              <span className="ptitle absolute bottom-5 left-5 text-xl font-bold text-on-scrim">{c.name}</span>
              <span className="parrow absolute bottom-5 right-5 grid size-9 place-items-center rounded-full border border-copper text-copper">↗</span>
            </Link>
          ))}
        </div>
      </Section>
    </>
  );
}
