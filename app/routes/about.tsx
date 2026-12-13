import { Photo } from "@/components/site/Photo";
import { CtaBand, Eyebrow, PageHero, Section } from "@/components/site/ui";

export function meta() { return [{ title: "About — Yekuneni" }]; }

const TEAM = [
  { name: "Sample Team Member", role: "Sourcing Lead", location: "Addis Ababa (sample)", email: "sourcing@example.com", phone: "+251 00 000 0000" },
  { name: "Sample Team Member", role: "Logistics Coordinator", location: "Addis Ababa (sample)", email: "logistics@example.com", phone: "+251 00 000 0001" },
  { name: "Sample Team Member", role: "Quality & Documentation", location: "Addis Ababa (sample)", email: "documents@example.com", phone: "+251 00 000 0002" },
  { name: "Sample Team Member", role: "Client Relations", location: "Addis Ababa (sample)", email: "clients@example.com", phone: "+251 00 000 0003" },
];

export default function About() {
  return (
    <>
      <PageHero eyebrow="About Yekuneni" title="International Connections. Business Built on Trust." sub="Discover the people, purpose and approach behind our import business." seed={3} image="/images/stock/container-yard.jpg" crumbs={[{ label: "Home", to: "/" }, { label: "About Us" }]} />
      <Section>
        <div className="grid gap-12 md:grid-cols-12">
          <h2 className="reveal text-[clamp(1.9rem,3.6vw,3rem)] font-extrabold leading-tight md:col-span-6">Connecting International Products with Local Business Needs.</h2>
          <p className="reveal text-lg text-ivory/75 md:col-span-5 md:col-start-8">Editable company description. Founding year, experience, team size, suppliers, customers and import volumes are intentionally left out until the company confirms them.</p>
        </div>
      </Section>
      <Section tone="forest">
        <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-3">
          {[["Our Mission", "Editable mission statement."], ["Our Vision", "Editable vision statement."], ["Our Values", "Editable values — e.g. clarity, responsibility, product focus."]].map(([h, d], i) => (
            <div key={h} className="reveal bg-forest p-10">
              <p className="meta !text-copper">0{i + 1}</p>
              <h3 className="font-display mt-6 text-4xl">{h}</h3>
              <p className="mt-4 text-ivory/70">{d}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section>
        <Eyebrow>Our approach</Eyebrow>
        <div className="divide-y divide-line border-y border-line">
          {["Understanding business requirements", "Finding relevant product opportunities", "Clear communication", "Responsible commercial relationships", "Product-focused service"].map((x, i) => (
            <div key={x} className="reveal flex items-baseline gap-6 py-6"><span className="meta">0{i + 1}</span><span className="text-2xl font-semibold">{x}</span></div>
          ))}
        </div>
        <p className="meta mt-4 normal-case tracking-normal">Only publish activities the company confirms.</p>
      </Section>
      <Section tone="forest">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div className="reveal"><Eyebrow>Ethiopia and international trade</Eyebrow><h2 className="font-display text-4xl leading-tight md:text-5xl">An Ethiopian base. An international outlook.</h2></div>
          <div className="mask-reveal-x"><Photo seed={1} src="/images/stock/cargo-containers.jpg" alt="Shipping containers in a yard" className="aspect-[4/3] rounded-lg" /></div>
        </div>
      </Section>
      <Section>
        <Eyebrow>People</Eyebrow>
        <p className="meta mb-10 normal-case tracking-normal">Sample profiles — names, roles, locations and contact details are mock data. Replace with confirmed staff before publishing.</p>
        <div className="grid gap-6 md:grid-cols-4">
          {TEAM.map((m, i) => (
            <article key={m.name} className="reveal overflow-hidden rounded-lg border border-line bg-surface/60">
              <Photo seed={i} src={["/images/categories/spices.jpg", "/images/categories/ethiopian-coffee.jpg", "/images/categories/oil-seeds.jpg", "/images/stock/container-yard.jpg"][i % 4]} alt={m.name} className="aspect-[4/5]" />
              <div className="space-y-3 p-5">
                <div>
                  <p className="font-semibold">{m.name}</p>
                  <p className="meta mt-1 !text-copper">{m.role}</p>
                </div>
                <dl className="space-y-2 text-sm text-ivory/75">
                  <div><dt className="meta">Location</dt><dd>{m.location}</dd></div>
                  <div><dt className="meta">Email</dt><dd>{m.email}</dd></div>
                  <div><dt className="meta">Phone</dt><dd>{m.phone}</dd></div>
                </dl>
              </div>
            </article>
          ))}
        </div>
      </Section>
      <CtaBand title="Let's Build a Stronger Business Connection." cta="Contact Our Team" />
    </>
  );
}
