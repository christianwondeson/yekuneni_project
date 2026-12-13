import { useActionQuery } from "@agent-native/core/client/hooks";
import { Link, useParams } from "react-router";

import { Photo } from "@/components/site/Photo";
import { ProductCard } from "@/components/site/ProductCard";
import { CtaBand, Eyebrow, PageHero, Section, StateBox } from "@/components/site/ui";
import { useT } from "@/lib/i18n";

export function meta() {
  return [{ title: "Category — Yekuneni" }];
}

const GALLERY: Record<string, (string | undefined)[]> = {
  "green-coffee": ["/images/categories/ethiopian-coffee.jpg", "/images/products/washed-green-coffee.jpg", "/images/products/unwashed-green-coffee.jpg"],
  spices: ["/images/categories/spices.jpg", "/images/products/black-cumin-seed.jpg", "/images/products/spice-blend.jpg"],
  "oil-seeds": ["/images/categories/oil-seeds.jpg", "/images/products/sesame-seed.jpg", "/images/products/niger-seed.jpg"],
  "pulses-and-cereals": ["/images/categories/pulses-and-cereals.jpg", "/images/products/red-lentils.jpg", "/images/products/chickpeas.jpg"],
};

const INFO = [
  ["Technical products", "Dimensions, specifications, compatibility"],
  ["Materials & consumables", "Composition, grade, packaging, handling requirements"],
  ["Commercial goods", "Variants, order units, labelling"],
];

export default function Category() {
  const { slug = "" } = useParams();
  const { t } = useT();
  const { data: cats, isLoading } = useActionQuery("list-categories", {});
  const { data: prods } = useActionQuery("list-products", { category: slug });
  const cat = (cats ?? []).find((c: any) => c.slug === slug);
  if (isLoading) return <div className="min-h-[60vh] pt-40"><div className="wrap"><div className="h-10 w-64 animate-pulse bg-surface" /></div></div>;
  if (!cat) return <div className="wrap pb-20 pt-44"><StateBox title="Category not found" action={t("cta.viewAll")} onAction={() => (location.href = "/products")} /></div>;
  const idx = (cats ?? []).indexOf(cat);
  const [editorial, closeup, detail] = GALLERY[slug] ?? [];
  const others = (cats ?? []).filter((c: any) => c.slug !== slug).slice(0, 3);

  return (
    <>
      <PageHero
        eyebrow="Product category" title={cat.name} seed={idx + 1} image={cat.imageUrl}
        sub="Explore products within this category and discover the information relevant to your business."
        crumbs={[{ label: "Home", to: "/" }, { label: t("nav.products"), to: "/products" }, { label: cat.name }]}
      />
      <Section>
        <div className="grid gap-12 md:grid-cols-12">
          <div className="reveal md:col-span-6">
            <Eyebrow>Category introduction</Eyebrow>
            <p className="font-display text-3xl leading-snug md:text-4xl">{cat.description}</p>
          </div>
          <dl className="reveal divide-y divide-line border-y border-line md:col-span-5 md:col-start-8">
            {["Product characteristics", "Commercial applications", "Important information for buyers"].map((l) => (
              <div key={l} className="py-5"><dt className="meta !text-copper">{l}</dt><dd className="mt-2 text-ivory/70">Editable — add verified details.</dd></div>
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
              <Eyebrow>Ethiopian Arabica coffee</Eyebrow>
              <h2 className="text-[clamp(1.9rem,3.6vw,2.8rem)] font-extrabold">Washed and Unwashed (Natural) green coffee for global buyers.</h2>
              <p className="mt-6 text-ivory/70">
                Arabica makes up almost all of Ethiopia&apos;s coffee production, with regional origins such as Sidamo, Yirgacheffe, Harrar, and Guji known for export quality. Yekuneni supplies both washed and unwashed (natural) green coffee beans to order.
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
        <h2 className="reveal mb-12 text-[clamp(1.9rem,3.6vw,2.8rem)] font-extrabold">Products within this category</h2>
        {prods?.length ? (
          <div className="grid gap-6 md:grid-cols-4">{prods.map((p: any, i: number) => <ProductCard key={p.id} p={p} index={i} />)}</div>
        ) : <StateBox title={t("common.noResults")} />}
      </Section>
      <Section tone="forest">
        <Eyebrow>Category information</Eyebrow>
        <p className="meta mb-10 normal-case tracking-normal">Fields differ by category. These are adaptable examples, not confirmed product information.</p>
        <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-3">
          {INFO.map(([h, d]) => <div key={h} className="reveal bg-forest p-8"><h3 className="text-xl font-bold">{h}</h3><p className="mt-3 text-ivory/70">{d}</p></div>)}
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
