import { CtaBand, PageHero, Section } from "@/components/site/ui";
import { useT } from "@/lib/i18n";

export function meta() { return [{ title: "Quality & Documentation — Yekuneni" }]; }

export default function Quality() {
  const { t } = useT();
  return (
    <>
      <PageHero eyebrow={t("quality.eyebrow")} title={t("quality.title")} sub={t("quality.sub")} seed={0} image="/images/stock/uscg-container-inspection.jpg" crumbs={[{ label: t("nav.home"), to: "/" }, { label: t("nav.quality") }]} />
      <Section>
        <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-2">
          {[t("quality.c1"), t("quality.c2"), t("quality.c3"), t("quality.c4")].map((h, i) => (
            <div key={i} className="reveal bg-obsidian p-6 md:p-8"><p className="meta !text-copper">0{i + 1}</p><h2 className="mt-3 text-xl font-bold md:text-2xl">{h}</h2><p className="mt-2.5 text-sm text-ivory/70 md:text-base">{t("quality.cardDesc")}</p></div>
          ))}
        </div>
      </Section>
      <Section tone="forest">
        <h2 className="mb-2.5 text-2xl font-extrabold md:text-3xl">{t("quality.docTitle")}</h2>
        <p className="mb-6 text-sm text-ivory/70 md:mb-8 md:text-base">{t("quality.docSub")}</p>
        <ul className="divide-y divide-line border-y border-line">
          {[t("quality.d1"), t("quality.d2"), t("quality.d3"), t("quality.d4"), t("quality.d5")].map((x, idx) => (
            <li key={idx} className="reveal flex flex-wrap items-center justify-between gap-2 py-4 text-sm md:text-base"><span>{x}</span><span className="meta shrink-0">{t("contact.pending")}</span></li>
          ))}
        </ul>
      </Section>
      <Section>
        <h2 className="mb-4 text-2xl font-extrabold md:text-3xl">{t("quality.c3")}</h2>
        <div className="grid min-h-32 place-items-center rounded-lg border border-dashed border-line p-6 text-center text-sm text-sage md:p-8 md:text-base">{t("quality.cardDesc")}</div>
      </Section>
      <CtaBand title={t("ctaband.title")} cta={t("cta.quote")} />
    </>
  );
}
