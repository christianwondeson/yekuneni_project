import { useActionQuery } from "@agent-native/core/client/hooks";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";

import { Photo } from "@/components/site/Photo";
import { ProductCard } from "@/components/site/ProductCard";
import { CtaBand, PageHero, Section, StateBox } from "@/components/site/ui";
import { Link } from "react-router";
import { useT } from "@/lib/i18n";

export function meta() {
  return [{ title: "Products — Yekuneni" }];
}

export default function Products() {
  const { t } = useT();
  const [sp, setSp] = useSearchParams();
  const category = sp.get("category") ?? "";
  const [text, setText] = useState(sp.get("q") ?? "");
  const [q, setQ] = useState(text);
  const [sort, setSort] = useState<"default" | "name">("default");
  useEffect(() => { const id = setTimeout(() => setQ(text), 250); return () => clearTimeout(id); }, [text]);

  const { data: cats } = useActionQuery("list-categories", {});
  const { data, isLoading, isError, refetch } = useActionQuery("list-products", { q: q || undefined, category: category || undefined, sort });
  const activeCat = (cats ?? []).find((c: any) => c.slug === category);
  const setCat = (slug: string) => { const n = new URLSearchParams(sp); slug ? n.set("category", slug) : n.delete("category"); setSp(n, { replace: true }); };
  const clear = () => { setText(""); setQ(""); setSort("default"); setSp({}, { replace: true }); };
  const field = "min-h-11 rounded-md border border-line bg-surface px-3 text-sm outline-none transition-colors focus:border-copper";

  return (
    <>
      <PageHero
        eyebrow={t("page.catalog.eyebrow")} title={t("page.catalog.title")} sub={t("page.catalog.sub")} seed={1}
        image={activeCat?.imageUrl ?? "/images/categories/ethiopian-coffee.jpg"}
        crumbs={[{ label: "Home", to: "/" }, { label: t("nav.products") }]}
      />
      <Section className="!pb-10 !pt-14">
        <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-4">
          {[{ slug: "", name: "VIEW ALL", imageUrl: "/images/categories/spices.jpg" }, ...(cats ?? [])].map((c: any, i: number) => {
            const on = category === c.slug;
            return (
              <button key={c.slug || "all"} type="button" onClick={() => setCat(c.slug)} aria-pressed={on}
                className={`group relative h-28 w-56 shrink-0 overflow-hidden rounded-lg border text-left transition-colors duration-200 ${on ? "border-copper" : "border-line hover:border-ivory/40"}`}>
                <Photo seed={i} src={c.imageUrl} className="absolute inset-0 opacity-60" />
                <span className="absolute inset-0 bg-gradient-to-t from-scrim/90 to-transparent" />
                <span className="meta absolute bottom-3 left-3 !text-on-scrim">{c.name}</span>
                <span className={`absolute inset-x-0 bottom-0 h-0.5 bg-copper transition-transform duration-300 ${on ? "scale-x-100" : "scale-x-0"}`} />
              </button>
            );
          })}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3 border-y border-line py-4" role="search">
          <label className="sr-only" htmlFor="q">{t("common.search")}</label>
          <input id="q" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("common.search")} className={`${field} min-w-[240px] flex-1`} />
          <label className="sr-only" htmlFor="cat">{t("common.allCats")}</label>
          <select id="cat" value={category} onChange={(e) => setCat(e.target.value)} className={field}>
            <option value="">{t("common.allCats")}</option>
            {(cats ?? []).map((c: any) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
          <label className="flex items-center gap-2 text-sm text-sage"><input type="checkbox" checked={sort === "name"} onChange={(e) => setSort(e.target.checked ? "name" : "default")} className="size-4 accent-[hsl(29_47%_54%)]" />{t("common.sort")}</label>
          <button type="button" onClick={clear} className="min-h-11 px-3 text-sm font-semibold text-copper hover:underline">{t("common.clear")}</button>
        </div>
      </Section>
      <Section className="!pt-4" tone="base">
        <div aria-live="polite">
          {isLoading ? (
            <div className="grid gap-6 md:grid-cols-3" role="status" aria-label={t("common.loading")}>
              {[0, 1, 2].map((i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-lg bg-surface" />)}
            </div>
          ) : isError ? (
            <StateBox title={t("form.error")} action="Retry" onAction={() => refetch()} />
          ) : !data?.length ? (
            <StateBox title={t("common.noResults")} action={t("common.clear")} onAction={clear} />
          ) : (
            <div className="grid gap-6 md:grid-cols-12">
              {data.map((p: any, i: number) => (
                <div key={p.id} className={i % 5 === 0 ? "md:col-span-6" : "md:col-span-3"}>
                  <ProductCard p={p} index={i} ratio={i % 5 === 0 ? "aspect-[4/3]" : "aspect-[4/5]"} />
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="reveal mt-24 grid items-center gap-8 border-t border-line pt-14 md:grid-cols-12">
          <h2 className="font-display text-4xl md:col-span-5">{t("catalog.need")}</h2>
          <p className="text-ivory/75 md:col-span-4">{t("catalog.needSub")}</p>
          <div className="md:col-span-3 md:flex md:justify-end">
            <Link to="/contact" className="inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-md bg-copper px-6 py-3.5 text-center font-bold text-obsidian transition-colors hover:bg-ivory">{t("cta.requestInfo")}</Link>
          </div>
        </div>
      </Section>
      <CtaBand title={t("catalog.final")} cta={t("catalog.finalCta")} seed={4} />
    </>
  );
}
