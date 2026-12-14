import { Photo } from "@/components/site/Photo";
import { CtaBand, Eyebrow, PageHero, Section } from "@/components/site/ui";
import { useT } from "@/lib/i18n";

export function meta() { return [{ title: "About — Yekuneni Import and Export PLC" }]; }

export default function About() {
  const { t } = useT();
  const missionPoints = [
    t("about.m1"),
    t("about.m2"),
    t("about.m3"),
    t("about.m4"),
    t("about.m5"),
    t("about.m6"),
  ];
  return (
    <>
      <PageHero eyebrow={t("about.eyebrow")} title={t("about.title")} sub={t("about.sub")} seed={3} image="/images/stock/container-yard.jpg" crumbs={[{ label: t("nav.home"), to: "/" }, { label: t("nav.about") }]} />
      <Section>
        <div className="grid gap-8 md:grid-cols-12">
          <div className="reveal md:col-span-6">
            <Eyebrow>{t("about.introEyebrow")}</Eyebrow>
            <h2 className="text-[clamp(1.5rem,3vw,2.35rem)] font-extrabold leading-tight">{t("about.h2")}</h2>
          </div>
          <div className="reveal space-y-3.5 text-sm text-ivory/75 md:col-span-5 md:col-start-8 md:text-base">
            <p>{t("about.p")}</p>
            <p className="text-sm text-ivory/65">{t("about.p2")}</p>
          </div>
        </div>
      </Section>
      <Section tone="forest">
        <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-3">
          {[
            [t("about.visionTitle"), t("about.visionBody")],
            [t("about.missionTitle"), t("about.missionBody")],
            [t("about.commitmentTitle"), t("about.commitmentBody")],
          ].map(([h, d], i) => (
            <div key={h} className="reveal bg-forest p-6 md:p-8">
              <p className="meta !text-copper">0{i + 1}</p>
              <h3 className="font-display mt-4 text-2xl md:text-3xl">{h}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ivory/75 md:text-base">{d}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section>
        <Eyebrow>{t("about.missionListEyebrow")}</Eyebrow>
        <div className="divide-y divide-line border-y border-line">
          {missionPoints.map((x, i) => (
            <div key={x} className="reveal flex items-baseline gap-4 py-4">
              <span className="meta !text-copper">0{i + 1}</span>
              <span className="text-base font-semibold md:text-lg">{x}</span>
            </div>
          ))}
        </div>
      </Section>
      <Section tone="forest">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <div className="reveal">
            <Eyebrow>{t("about.tradeEyebrow")}</Eyebrow>
            <h2 className="font-display text-3xl leading-tight md:text-4xl">{t("about.tradeH2")}</h2>
            <p className="mt-4 text-sm text-ivory/75 md:text-base">{t("about.tradeBody")}</p>
          </div>
          <div className="mask-reveal-x"><Photo seed={1} src="/images/stock/cargo-containers.jpg" alt="Shipping containers in a yard" className="aspect-[4/3] rounded-lg" /></div>
        </div>
      </Section>
      <CtaBand title={t("about.ctaTitle")} sub={t("about.ctaSub")} cta={t("about.ctaBtn")} />
    </>
  );
}
