import { CtaBand, Eyebrow, Faq, PageHero, Section } from "@/components/site/ui";
import { useT } from "@/lib/i18n";

export function meta() { return [{ title: "FAQ — Yekuneni" }]; }

const ed = "Editable answer — to be confirmed by the company.";
const GROUPS: [string, string[]][] = [
  ["General", ["What does Yekuneni do?", "Where is the company based?", "How can I contact the company?"]],
  ["Products", ["What products are available?", "How can I request product specifications?", "Can I enquire about a product that is not listed?"]],
  ["Import enquiries", ["How can I request a quotation?", "What information should I provide?", "Can the company discuss specific product requirements?"]],
  ["Documentation", ["What product documentation may be available?", "How can I request additional product information?"]],
  ["Business relationships", ["Can distributors and businesses contact the company?", "How can international suppliers introduce their products?"]],
];

export default function FaqPage() {
  const { t } = useT();
  const groups: [string, string[]][] = [
    [t("faq.g1"), [t("faq.q1"), t("faq.q2"), t("faq.q3")]],
    [t("faq.g2"), [t("faq.q4"), t("faq.q5"), t("faq.q6")]],
    [t("faq.g3"), [t("faq.q7"), t("faq.q8")]],
    [t("faq.g4"), [t("faq.q9")]],
  ];
  return (
    <>
      <PageHero eyebrow={t("faq.eyebrow")} title={t("faq.title")} sub={t("faq.sub")} seed={2} image="/images/categories/spices.jpg" crumbs={[{ label: t("nav.home"), to: "/" }, { label: t("nav.faq") }]} />
      <Section>
        <div className="space-y-10 md:space-y-12">
          {groups.map(([g, qs], gi) => (
            <div key={gi} className="grid gap-4 md:grid-cols-12 md:gap-8">
              <div className="md:col-span-3"><Eyebrow>{g}</Eyebrow></div>
              <div className="md:col-span-9"><Faq items={qs.map((q) => ({ q, a: t("faq.ans") }))} /></div>
            </div>
          ))}
        </div>
      </Section>
      <CtaBand title={t("ctaband.title")} cta={t("cta.quote")} />
    </>
  );
}
