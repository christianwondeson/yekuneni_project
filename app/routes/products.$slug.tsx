import { useActionQuery } from "@agent-native/core/client/hooks";
import { Link, useParams } from "react-router";

import { Photo } from "@/components/site/Photo";
import { ProductCard } from "@/components/site/ProductCard";
import { ProductScene3D } from "@/components/site/ProductScene3D";
import { Eyebrow, Section, StateBox } from "@/components/site/ui";
import { useT } from "@/lib/i18n";

export function meta() {
  return [{ title: "Product — Yekuneni" }];
}

export default function ProductDetail() {
  const { slug = "" } = useParams();
  const { t } = useT();
  const { data: p, isLoading, isError } = useActionQuery("get-product", { slug });
  const { data: related } = useActionQuery("list-products", { category: (p as any)?.categorySlug }, { enabled: !!p } as any);

  if (isLoading) return <div className="wrap pb-24 pt-40"><div className="h-[520px] animate-pulse rounded-lg bg-surface" /></div>;
  if (isError || !p) return <div className="wrap pb-20 pt-44"><StateBox title="Product not found" /></div>;
  const prod: any = p;
  const fields: [string, string | null][] = [
    ["Product reference", prod.reference], ["Category", prod.categoryName], ["Product type", prod.productType],
    ["Origin", prod.origin], ["Brand / manufacturer", prod.manufacturer], ["Packaging", prod.packaging],
  ];

  return (
    <>
      <div className="wrap pt-32">
        <nav aria-label="Breadcrumb" className="meta flex flex-wrap gap-2">
          <Link to="/" className="hover:text-copper">Home</Link>/<Link to="/products" className="hover:text-copper">{t("nav.products")}</Link>/
          <Link to={`/categories/${prod.categorySlug}`} className="hover:text-copper">{prod.categoryName}</Link>/<span className="text-ivory">{prod.name}</span>
        </nav>
      </div>
      <Section className="!pt-10 md:!pt-12">
        <div className="grid gap-12 lg:grid-cols-5">
          <div className="hero-in lg:col-span-3">
            <ProductScene3D name={prod.name} />
            {prod.imageUrl ? <Photo src={prod.imageUrl} seed={1} alt={prod.name} className="mt-4 h-56 w-full rounded-md" /> : null}
          </div>
          <div className="hero-in lg:col-span-2" style={{ "--d": "150ms" } as any}>
            <Eyebrow>Export product / {prod.categoryName}</Eyebrow>
            <h1 className="text-[clamp(2rem,4vw,3.2rem)] font-extrabold leading-tight">{prod.name}</h1>
            <p className="mt-5 text-lg text-ivory/80">{prod.description}</p>
            {prod.isPlaceholder ? <p className="meta mt-4 normal-case tracking-normal">Placeholder entry — replace with verified product data.</p> : null}
            <dl className="mt-8 divide-y divide-line border-y border-line">
              {fields.map(([l, v]) => (
                <div key={l} className="flex justify-between gap-6 py-3.5 text-sm"><dt className="text-sage">{l}</dt><dd className={v ? "text-right font-semibold" : "text-right text-sage/70"}>{v || "Not yet provided"}</dd></div>
              ))}
            </dl>
            <div className="mt-8">
              <h2 className="text-xl font-bold">Interested in this product?</h2>
              <p className="mt-2 text-ivory/75">Tell us what your business requires and reference this product in your enquiry.</p>
              <Link to={`/contact?product=${encodeURIComponent(prod.name)}&category=${encodeURIComponent(prod.categoryName)}`} className="mt-5 inline-flex min-h-12 items-center justify-center rounded-md bg-copper px-6 font-bold text-obsidian transition-colors hover:bg-ivory">{t("cta.requestInfo")}</Link>
            </div>
          </div>
        </div>
      </Section>
      <Section tone="forest" className="!py-16">
        <h2 className="mb-8 text-2xl font-bold">Product specifications</h2>
        {prod.specs?.length ? (
          <table className="w-full max-w-3xl text-left"><tbody className="divide-y divide-line border-y border-line">
            {prod.specs.map((s: any) => <tr key={s.id}><th scope="row" className="w-1/3 py-4 font-medium text-sage">{s.label}</th><td className="py-4">{s.value}</td></tr>)}
          </tbody></table>
        ) : (
          <div className="max-w-3xl">
            <p className="font-display text-2xl">Specifications have not been provided yet.</p>
            <p className="mt-2 text-ivory/70">Request product information and our team will share confirmed details.</p>
          </div>
        )}
      </Section>
      <Section>
        <h2 className="reveal mb-10 text-2xl font-bold">Related products</h2>
        <div className="grid gap-6 md:grid-cols-4">
          {(related ?? []).filter((r: any) => r.id !== prod.id).slice(0, 4).map((r: any, i: number) => <ProductCard key={r.id} p={r} index={i + 2} />)}
        </div>
        {!(related ?? []).filter((r: any) => r.id !== prod.id).length ? <Link to="/products" className="text-copper">{t("cta.viewAll")} →</Link> : null}
      </Section>
    </>
  );
}
