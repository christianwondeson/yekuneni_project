import { Eyebrow, PageHero, Section } from "@/components/site/ui";
import { useT } from "@/lib/i18n";
import { CONTACT } from "@/lib/site";

export function meta() {
  return [{ title: "Terms of Use — Yekuneni" }];
}

const SECTIONS = [
  {
    title: "1. Catalogue & Illustrative Previews",
    body: "Product listings, photographs, and interactive 3D models on this website are provided for informational and visual reference only. Seed size, color, moisture, purity, and packaging vary by harvest lot and are confirmed in writing per enquiry.",
  },
  {
    title: "2. Quotations & Commercial Agreements",
    body: "Submitting an enquiry through the Contact form does not create a binding contract or price commitment. All export sales, Incoterms (such as FOB, CIF, CFR, or EXW), quantities, inspection terms, and delivery schedules are governed exclusively by a signed written commercial agreement.",
  },
  {
    title: "3. Intellectual Property",
    body: "All Yekuneni brand marks, logos, product copy, and site design elements remain the property of Yekuneni Import and Export PLC and may not be reproduced or redistributed for commercial use without prior written permission.",
  },
  {
    title: "4. Acceptable Use",
    body: "You agree not to submit false, misleading, or automated spam enquiries, or attempt to interfere with the operation or security of this website.",
  },
  {
    title: "5. Governing Law & Contact",
    body: `These Terms are governed by the laws of the Federal Democratic Republic of Ethiopia. Questions regarding these Terms may be directed to ${CONTACT.email || "Yekuneniplc@gmail.com"} (${CONTACT.address}).`,
  },
];

export default function Terms() {
  const { t } = useT();
  return (
    <>
      <PageHero
        eyebrow={t("terms.eyebrow")}
        title={t("terms.title")}
        sub={t("terms.sub")}
        seed={2}
        image="/images/categories/spices.jpg"
        crumbs={[{ label: t("nav.home"), to: "/" }, { label: t("footer.terms") }]}
      />
      <Section>
        <div className="max-w-3xl space-y-10">
          <Eyebrow>Yekuneni Import and Export PLC</Eyebrow>
          {SECTIONS.map((s) => (
            <article key={s.title} className="border-t border-line pt-6">
              <h2 className="text-xl font-bold text-ivory">{s.title}</h2>
              <p className="mt-3 leading-relaxed text-ivory/80">{s.body}</p>
            </article>
          ))}
        </div>
      </Section>
    </>
  );
}
