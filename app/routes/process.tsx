import { useEffect, useRef, useState } from "react";

import { Photo } from "@/components/site/Photo";
import { CtaBand, Faq, PageHero, Section } from "@/components/site/ui";
import { useT } from "@/lib/i18n";

export function meta() { return [{ title: "Import Process — Yekuneni" }]; }

const STAGE_IMAGES = [
  "/images/categories/spices.jpg",
  "/images/categories/ethiopian-coffee.jpg",
  "/images/categories/beans-and-pulses.jpg",
  "/images/stock/uscg-container-inspection.jpg",
  "/images/stock/container-yard.jpg",
  "/images/stock/cargo-containers.jpg",
];

const STAGES = [
  ["Business Enquiry", "The customer communicates the product or business requirement."],
  ["Requirement Review", "The product, specifications, quantity and intended requirements are discussed."],
  ["Product and Supplier Coordination", "Relevant sourcing and supplier information is reviewed, where applicable."],
  ["Commercial Review", "The business requirements and relevant commercial details are discussed."],
  ["Documentation and Coordination", "Applicable documentation and operational responsibilities are clarified."],
  ["Delivery Coordination", "The next steps for shipping and delivery are communicated where these services are within the company's responsibilities."],
];
export const PROCESS_FAQ = [
  { q: "How do I start an enquiry?", a: "Use the Request a Quote form and describe the product and your requirement. Answers are editable until company policies are confirmed." },
  { q: "What information should I provide?", a: "Product name or description, estimated quantity, required specifications and your delivery expectations." },
  { q: "Are these stages fixed?", a: "No. They are proposed stages and will be updated to reflect the services the company confirms." },
];

function ProcessSteps() {
  const { t } = useT();
  const stages = [
    [t("process.s1t"), t("process.s1d")],
    [t("process.s2t"), t("process.s2d")],
    [t("process.s3t"), t("process.s3d")],
    [t("process.s4t"), t("process.s4d")],
    [t("process.s5t"), t("process.s5d")],
    [t("process.s6t"), t("process.s6d")],
  ];
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const progress = (active / (stages.length - 1)) * 100;

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number(entry.target.getAttribute("data-index")));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    items.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div className="sticky top-16 z-10 mb-8 flex items-center gap-3 rounded-md border border-line bg-obsidian/85 px-3.5 py-2.5 text-sm backdrop-blur md:top-20">
        <span className="meta shrink-0">{t("process.step")} {String(active + 1).padStart(2, "0")} {t("process.of")} {String(stages.length).padStart(2, "0")}</span>
        <span className="truncate font-semibold">{stages[active]?.[0]}</span>
        <div className="ml-auto hidden h-px w-40 shrink-0 bg-line md:block">
          <div className="h-px bg-copper transition-[width] duration-700 ease-out" style={{ width: `${progress}%` }} />
        </div>
      </div>
      <ol className="relative">
        <div className="absolute bottom-0 left-[17px] top-0 w-px bg-line md:left-1/2" />
        <div className="absolute left-[17px] top-0 w-px bg-copper transition-[height] duration-700 ease-out md:left-1/2" style={{ height: `${progress}%` }} />
        {stages.map(([h, d], i) => (
          <li
            key={h}
            ref={(el) => { items.current[i] = el; }}
            data-index={i}
            className={`relative grid gap-5 pb-12 pl-12 transition-opacity duration-500 last:pb-0 md:grid-cols-2 md:gap-20 md:pb-16 md:pl-0 ${i <= active ? "opacity-100" : "opacity-40"}`}
          >
            <span className={`absolute left-0 top-0 grid size-9 place-items-center rounded-full border border-copper font-mono text-xs transition-colors duration-500 md:left-1/2 md:-translate-x-1/2 ${i <= active ? "bg-copper text-obsidian" : "bg-obsidian text-copper"}`}>0{i + 1}</span>
            <div className={i % 2 ? "md:order-2" : "md:text-right"}>
              <h2 className={`text-xl font-bold transition-colors duration-500 md:text-2xl ${i === active ? "text-copper" : ""}`}>{h}</h2>
              <p className="mt-2.5 text-sm text-ivory/75 md:inline-block md:max-w-md md:text-base">{d}</p>
            </div>
            <div className={`mask-reveal transition-[filter] duration-700 ${i % 2 ? "md:order-1" : ""} ${i === active ? "" : "grayscale"}`}>
              <Photo seed={i} src={STAGE_IMAGES[i]} alt={h} className="aspect-[16/10] rounded-lg" />
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

export default function Process() {
  const { t } = useT();
  return (
    <>
      <PageHero eyebrow={t("process.eyebrow")} title={t("process.title")} sub={t("process.sub")} seed={4} image="/images/stock/cargo-containers.jpg" crumbs={[{ label: t("nav.home"), to: "/" }, { label: t("nav.process") }]} />
      <Section>
        <p className="meta mb-12 normal-case tracking-normal">{t("process.note")}</p>
        <ProcessSteps />
      </Section>
      <Section tone="forest"><h2 className="mb-8 text-2xl font-extrabold md:text-3xl">{t("process.faqTitle")}</h2><Faq items={PROCESS_FAQ} /></Section>
      <CtaBand title={t("process.ctaTitle")} cta={t("process.ctaBtn")} />
    </>
  );
}
