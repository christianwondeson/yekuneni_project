import { Eyebrow, PageHero, Section } from "@/components/site/ui";
import { useT } from "@/lib/i18n";
import { CONTACT } from "@/lib/site";

export function meta() {
  return [{ title: "Privacy Policy — Yekuneni" }];
}

const SECTIONS = [
  {
    title: "1. Information We Collect",
    body: "When you submit a product or general enquiry on our website, we collect the business contact details you provide — including your full name, company name, business email address, cell phone number, country, and product or specification requirements.",
  },
  {
    title: "2. How We Use Your Information",
    body: "We use your enquiry details solely to respond to quotation requests, verify lot specifications, coordinate export documentation, and communicate with you regarding potential B2B transactions. We do not sell or rent your contact details to third parties.",
  },
  {
    title: "3. Local Browser Storage",
    body: "This website stores your selected display language (EN / AM / OM / TI) and color theme preference (dark or light mode) locally in your browser. No third-party advertising trackers are used.",
  },
  {
    title: "4. Data Retention & Security",
    body: "Enquiry records are retained only as long as necessary to process your business request and comply with applicable Ethiopian commercial and tax recordkeeping requirements.",
  },
  {
    title: "5. Your Rights & Contact",
    body: `To request access to, correction of, or deletion of your submitted enquiry information, please contact Yekuneni Import and Export PLC at ${CONTACT.email || "Yekuneniplc@gmail.com"} or ${CONTACT.phone}.`,
  },
];

export default function Privacy() {
  const { t } = useT();
  return (
    <>
      <PageHero
        eyebrow={t("privacy.eyebrow")}
        title={t("privacy.title")}
        sub={t("privacy.sub")}
        seed={1}
        image="/images/categories/ethiopian-coffee.jpg"
        crumbs={[{ label: t("nav.home"), to: "/" }, { label: t("footer.privacy") }]}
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
