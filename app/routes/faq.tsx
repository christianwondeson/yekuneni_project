import { CtaBand, Eyebrow, Faq, PageHero, Section } from "@/components/site/ui";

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
  return (
    <>
      <PageHero eyebrow="FAQ" title="Questions About Our Import Services?" sub="Find useful information about products, requirements and business enquiries." seed={2} image="/images/stock/machining-zhejiang.jpg" crumbs={[{ label: "Home", to: "/" }, { label: "FAQ" }]} />
      <Section>
        <div className="space-y-16">
          {GROUPS.map(([g, qs]) => (
            <div key={g} className="grid gap-8 md:grid-cols-12">
              <div className="md:col-span-3"><Eyebrow>{g}</Eyebrow></div>
              <div className="md:col-span-9"><Faq items={qs.map((q) => ({ q, a: ed }))} /></div>
            </div>
          ))}
        </div>
      </Section>
      <CtaBand title="Still Have a Question?" cta="Contact Our Team" />
    </>
  );
}
