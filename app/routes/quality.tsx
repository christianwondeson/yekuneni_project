import { CtaBand, PageHero, Section } from "@/components/site/ui";

export function meta() { return [{ title: "Quality & Documentation — Yekuneni" }]; }

export default function Quality() {
  return (
    <>
      <PageHero eyebrow="Quality and documentation" title="Clarity in Every Product Detail." sub="Explore how product information, requirements and relevant documentation are communicated during the import process." seed={0} image="/images/stock/uscg-container-inspection.jpg" crumbs={[{ label: "Home", to: "/" }, { label: "Quality & Documentation" }]} />
      <Section>
        <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-2">
          {["Product information and specifications", "Requirement verification", "Product documentation", "Communication and transparency"].map((h, i) => (
            <div key={h} className="reveal bg-obsidian p-10"><p className="meta !text-copper">0{i + 1}</p><h2 className="mt-5 text-2xl font-bold">{h}</h2><p className="mt-3 text-ivory/70">Editable — describe the company's confirmed practice here.</p></div>
          ))}
        </div>
      </Section>
      <Section tone="forest">
        <h2 className="mb-3 text-3xl font-extrabold">Documentation</h2>
        <p className="mb-10 text-ivory/70">Possible information categories — not proof that every document is provided.</p>
        <ul className="divide-y divide-line border-y border-line">
          {["Product specification sheets", "Manufacturer information", "Applicable compliance documents", "Shipping documentation", "Other relevant documents"].map((x) => (
            <li key={x} className="reveal flex items-center justify-between py-5 text-lg"><span>{x}</span><span className="meta">To be confirmed</span></li>
          ))}
        </ul>
      </Section>
      <Section>
        <h2 className="mb-6 text-3xl font-extrabold">Certifications</h2>
        <div className="grid min-h-40 place-items-center rounded-lg border border-dashed border-line p-10 text-center text-sage">Reserved for real certification logos and documents supplied by the company. No seals or badges are shown until verified.</div>
      </Section>
      <CtaBand title="Need specific product or documentation information?" cta="Contact Our Team" />
    </>
  );
}
