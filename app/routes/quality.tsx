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
            <div key={i} className="reveal bg-obsidian p-10"><p className="meta !text-copper">0{i + 1}</p><h2 className="mt-5 text-2xl font-bold">{h}</h2><p className="mt-3 text-ivory/70">{t("quality.cardDesc")}</p></div>
          ))}
        </div>
      </Section>
      <Section tone="forest">
        <h2 className="mb-3 text-3xl font-extrabold">{t("quality.docTitle")}</h2>
        <p className="mb-10 text-ivory/70">{t("quality.docSub")}</p>
        <ul className="divide-y divide-line border-y border-line">
          {[t("quality.d1"), t("quality.d2"), t("quality.d3"), t("quality.d4"), t("quality.d5")].map((x, idx) => (
            <li key={idx} className="reveal flex items-center justify-between py-5 text-lg"><span>{x}</span><span className="meta">{t("contact.pending")}</span></li>
          ))}
        </ul>
      </Section>
      <Section>
        <h2 className="mb-6 text-3xl font-extrabold">{t("quality.c3")}</h2>
        <div className="grid min-h-40 place-items-center rounded-lg border border-dashed border-line p-10 text-center text-sage">{t("quality.cardDesc")}</div>
      </Section>
      <CtaBand title={t("ctaband.title")} cta={t("cta.quote")} />
    </>
  );
}
