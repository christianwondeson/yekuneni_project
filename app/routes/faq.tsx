import { CtaBand, Eyebrow, Faq, PageHero, Section } from "@/components/site/ui";
import { useT } from "@/lib/i18n";

export function meta() { return [{ title: "FAQ — Yekuneni" }]; }

export default function FaqPage() {
  const { t } = useT();
  const groups: [string, { q: string; a: string }[]][] = [
    [
      t("faq.g1"),
      [
        { q: t("faq.q1"), a: t("faq.a1") },
        { q: t("faq.q2"), a: t("faq.a2") },
        { q: t("faq.q3"), a: t("faq.a3") },
      ],
    ],
    [
      t("faq.g2"),
      [
        { q: t("faq.q4"), a: t("faq.a4") },
        { q: t("faq.q5"), a: t("faq.a5") },
        { q: t("faq.q6"), a: t("faq.a6") },
      ],
    ],
    [
      t("faq.g3"),
      [
        { q: t("faq.q7"), a: t("faq.a7") },
        { q: t("faq.q8"), a: t("faq.a8") },
      ],
    ],
    [t("faq.g4"), [{ q: t("faq.q9"), a: t("faq.a9") }]],
  ];
  return (
    <>
      <PageHero eyebrow={t("faq.eyebrow")} title={t("faq.title")} sub={t("faq.sub")} seed={2} image="/images/categories/spices.jpg" crumbs={[{ label: t("nav.home"), to: "/" }, { label: t("nav.faq") }]} />
      <Section>
        <div className="space-y-10 md:space-y-12">
          {groups.map(([g, items], gi) => (
            <div key={gi} className="grid gap-4 md:grid-cols-12 md:gap-8">
              <div className="md:col-span-3"><Eyebrow>{g}</Eyebrow></div>
              <div className="md:col-span-9"><Faq items={items} /></div>
            </div>
          ))}
        </div>
      </Section>
      <CtaBand title={t("ctaband.title")} cta={t("cta.quote")} />
    </>
  );
}
