import { createContext, useContext, useEffect, useState } from "react";

export type Lang = "en";
export const LANGS: { code: Lang; label: string; short: string }[] = [
  { code: "en", label: "English", short: "EN" },
];

type Dict = Record<string, string>;
const en: Dict = {
  "nav.home": "Home", "nav.products": "Products", "nav.categories": "Categories",
  "nav.about": "About Us", "nav.process": "Export Process", "nav.contact": "Contact",
  "nav.quality": "Quality & Documentation", "nav.faq": "FAQ",
  "cta.quote": "Request a Quote", "cta.explore": "Explore Our Products", "cta.approach": "Discover Our Approach",
  "cta.viewAll": "View All Products", "cta.viewProduct": "View Product", "cta.requestInfo": "Request Product Information",
  "hero.eyebrow": "Over 15 years of Ethiopian export experience",
  "hero.title": "Connecting Ethiopia's Finest Agricultural Products to the World.",
  "hero.sub": "Yekuneni Import and Export PLC sources, supplies, and exports authentic Ethiopian spices, washed and natural green coffee beans, and beans & pulses from Addis Ababa.",
  "hero.concept": "Conceptual scene — routes are illustrative",
  "intro.eyebrow": "Built around trust and quality",
  "intro.title": "Your trusted partner for Ethiopian agricultural products.",
  "intro.body": "With over 15 years of experience in international agricultural trade, we work closely with farmers, suppliers, and partners to deliver quality that meets international market requirements.",
  "intro.link": "Discover Our Company",
  "disc.eyebrow": "Explore our portfolio", "disc.title": "Discover Products. Find Possibilities.",
  "disc.sub": "Explore the products available through our export portfolio.",
  "feat.eyebrow": "Selected products", "feat.title": "Explore What We Bring to Market.",
  "cap.title": "International Sourcing. Clearer Connections.",
  "why.title": "Why work with us",
  "global.title": "Connected to Global Supply.",
  "global.note": "Conceptual map. Countries and routes are illustrative until confirmed.",
  "ctaband.title": "Let's Discuss What Your Business Needs.",
  "ctaband.sub": "Tell us about the products you are looking for and the requirements behind your enquiry.",
  "footer.statement": "Connecting Ethiopia's finest agricultural products to the world.",
  "footer.sub": "Yekuneni Import and Export PLC — Over 15 years of experience in international agricultural trade from Addis Ababa.",
  "footer.explore": "Explore", "footer.email": "Email", "footer.phone": "Phone", "footer.office": "Office",
  "footer.legal": "Privacy · Terms",
  "footer.privacy": "Privacy Policy", "footer.terms": "Terms of Use",
  "privacy.eyebrow": "Legal", "privacy.title": "Privacy Policy",
  "privacy.sub": "How Yekuneni Import and Export PLC collects, uses, and protects your business enquiry information.",
  "terms.eyebrow": "Legal", "terms.title": "Terms of Use",
  "terms.sub": "Terms governing use of this website, product catalogue, and export enquiry services.",
  "cat.view": "View category", "common.search": "Search products", "common.allCats": "All categories",
  "common.viewAll": "VIEW ALL", "common.sort": "Sort by name", "common.clear": "Clear filters",
  "common.noResults": "No products found in this category.", "common.loading": "Loading products", "common.lang": "Language",
  "page.catalog.eyebrow": "Our export portfolio", "page.catalog.title": "Products for Business. Sourced Across Markets.",
  "page.catalog.sub": "Explore our portfolio of Ethiopian export products and find the information relevant to your business requirements.",
  "catalog.need": "Need information about a specific product?",
  "catalog.needSub": "Contact our team with your requirements and the relevant product details.",
  "catalog.final": "Looking for something specific?", "catalog.finalCta": "Send a Product Enquiry",
  "form.name": "Full name", "form.company": "Company name", "form.email": "Business email", "form.phone": "Phone number",
  "form.country": "Country", "form.type": "Enquiry type", "form.general": "General enquiry", "form.product": "Product enquiry",
  "form.category": "Product category", "form.productName": "Product name", "form.qty": "Quantity or estimated requirement",
  "form.specs": "Required product specifications", "form.message": "Additional message", "form.attach": "Attachment (optional)",
  "form.submit": "Send Enquiry", "form.sending": "Sending…", "form.required": "This field is required.",
  "form.badEmail": "Enter a valid business email.",
  "form.success": "Thank you for contacting Yekuneni. Your enquiry has been received.",
  "form.error": "Something went wrong. Please try again.",
  "contact.eyebrow": "Let's connect", "contact.title": "Tell Us What Your Business Needs.",
  "contact.sub": "Share your product requirements and connect with our team to discuss your export enquiry.",
  "contact.pending": "To be confirmed",
  "contact.office": "Office address", "contact.tel": "Business telephone", "contact.emailLabel": "Business email",
  "contact.whatsapp": "WhatsApp", "contact.hours": "Business hours",
  "prod.exportEyebrow": "Export product", "prod.ref": "Product reference", "prod.cat": "Category",
  "prod.type": "Product type", "prod.origin": "Origin", "prod.maker": "Brand / manufacturer", "prod.pack": "Packaging",
  "prod.price": "Indicative export price", "prod.moq": "Minimum order (MOQ)", "prod.incoterm": "Incoterm", "prod.status": "Availability",
  "prod.priceOnRequest": "Price on request",
  "prod.tbd": "Not yet provided", "prod.interested": "Interested in this product?",
  "prod.interestedSub": "Tell us what your business requires and reference this product in your enquiry.",
  "about.eyebrow": "About Yekuneni", "about.title": "Connecting Ethiopia's Finest Agricultural Products to the World.",
  "about.sub": "Over 15 years of experience sourcing, supplying, and exporting Ethiopian spices, coffee, and beans & pulses.",
  "process.eyebrow": "Export process", "process.title": "A Clearer Path from Product Enquiry to Export.",
  "process.sub": "Understand the stages involved in discussing product requirements and coordinating an export enquiry with our team.",
  "quality.eyebrow": "Quality and documentation", "quality.title": "Clarity in Every Product Detail.",
  "quality.sub": "Explore how product information, requirements and relevant documentation are communicated during the export process.",
  "faq.eyebrow": "FAQ", "faq.title": "Questions About Our Export Services?",
  "faq.sub": "Find useful information about products, requirements and business enquiries.",
  "chat.title": "Ask about our products", "chat.placeholder": "Ask about products, quotes or the process", "chat.send": "Send",
  "chat.welcome": "I answer only from verified information on this site. I can't quote prices or promise delivery. For anything else, our team replies to your enquiry directly.",
  "chat.source": "Source", "chat.open": "Ask",
  "view.drag": "Drag to rotate", "view.front": "Front", "view.side": "Side", "view.detail": "Detail", "view.pack": "Packaging",
  "view.note": "Illustrative 3D model, not to scale. Seed size and colour vary by lot.",
  "cap.sub": "Editable until the company's actual services are confirmed",
  "cap.1": "Product identification", "cap.2": "Supplier communication", "cap.3": "Requirement coordination",
  "cap.4": "Documentation coordination", "cap.5": "Delivery & logistics coordination",
  "why.1t": "Product-focused approach", "why.1d": "Every conversation starts with the product and the requirement behind it.",
  "why.2t": "Transparent communication", "why.2d": "Clear, written answers on what can and cannot be confirmed.",
  "why.3t": "International supply connections", "why.3d": "Access to sourcing channels, described only once verified.",
  "why.4t": "Professional business relationships", "why.4d": "Built for repeat business, not one-off transactions.",
  "about.introEyebrow": "Company introduction",
  "about.h2": "Over 15 years in international Ethiopian agricultural trade.",
  "about.p": "Yekuneni Import and Export PLC is an Ethiopian export company engaged in the sourcing, supply, and export of high-quality Ethiopian agricultural products, with a particular focus on spices, coffee, and beans.",
  "about.p2": "Working closely with farmers, suppliers, and business partners, we deliver authentic Ethiopian products that meet international market requirements — building long-term partnerships based on trust, transparency, and mutual growth.",
  "about.visionTitle": "Our Vision",
  "about.visionBody": "To become a trusted and internationally recognized Ethiopian export company, connecting Ethiopia's rich agricultural resources with global markets through quality products, reliable service, and sustainable business partnerships.",
  "about.missionTitle": "Our Mission",
  "about.missionBody": "To promote and deliver high-quality Ethiopian agricultural products to international markets with integrity, transparency, and professionalism while supporting Ethiopian agricultural producers.",
  "about.commitmentTitle": "Our Commitment",
  "about.commitmentBody": "Quality is at the heart of everything we do — understanding customer requirements, supplying products that meet agreed specifications, and ensuring reliable communication throughout every transaction.",
  "about.missionListEyebrow": "Our mission in practice",
  "about.m1": "Sourcing quality spices, coffee, and beans from reliable suppliers",
  "about.m2": "Maintaining high standards of product quality and customer satisfaction",
  "about.m3": "Building strong and lasting relationships with international buyers and business partners",
  "about.m4": "Supporting Ethiopian agricultural producers by connecting them with global opportunities",
  "about.m5": "Conducting our business with integrity, transparency, and professionalism",
  "about.m6": "Continuously expanding our export markets and improving our services",
  "about.tradeEyebrow": "Ethiopia and international trade", "about.tradeH2": "An Ethiopian base. An international outlook.",
  "about.tradeBody": "Based in Kolfe Keranio Sub-city, Addis Ababa, we welcome inquiries from international importers, wholesalers, distributors, and food-processing industries.",
  "about.people": "People", "about.teamNote": "Sample profiles — replace with confirmed staff before publishing.",
  "about.ctaTitle": "Your Trusted Partner for Ethiopian Agricultural Products.",
  "about.ctaSub": "Contact us for product information, quotations, and long-term business cooperation.",
  "about.ctaBtn": "Contact Our Team",
  "process.note": "Proposed stages — coordinated per enquiry and shipment.",
  "process.step": "Step", "process.of": "of",
  "process.s1t": "Business Enquiry", "process.s1d": "The buyer communicates the product, grade, and volume requirement.",
  "process.s2t": "Requirement Review", "process.s2d": "Specifications, moisture, purity, quantity, and packaging are reviewed.",
  "process.s3t": "Lot & Supplier Coordination", "process.s3d": "Relevant Ethiopian sourcing lots and preparation are coordinated.",
  "process.s4t": "Commercial Review", "process.s4d": "Commercial terms, payment, and shipment timelines are agreed.",
  "process.s5t": "Documentation & Inspection", "process.s5d": "Export certificates, phytosanitary, and customs paperwork are prepared.",
  "process.s6t": "Delivery Coordination", "process.s6d": "Container loading and dispatch to port are coordinated.",
  "process.faqTitle": "Common questions", "process.ctaTitle": "Have an export requirement?", "process.ctaBtn": "Start an Enquiry",
  "quality.c1": "Product information and specifications", "quality.c2": "Requirement verification",
  "quality.c3": "Product documentation", "quality.c4": "Communication and transparency",
  "quality.cardDesc": "Verified per lot and confirmed in writing during enquiry review.",
  "quality.docTitle": "Documentation", "quality.docSub": "Standard export documents prepared per shipment as required.",
  "quality.d1": "Product specification & grade sheets", "quality.d2": "Origin & lot traceability details",
  "quality.d3": "Phytosanitary & quality inspection certificates", "quality.d4": "Commercial invoice, packing list & bill of lading",
  "quality.d5": "Additional buyer-requested compliance documents",
  "faq.g1": "General", "faq.g2": "Products", "faq.g3": "Export enquiries", "faq.g4": "Documentation", "faq.g5": "Business relationships",
  "faq.q1": "What does Yekuneni export?", "faq.q2": "Where is the company based?", "faq.q3": "How can I contact the company?",
  "faq.q4": "What products are available?", "faq.q5": "How can I request product specifications?",
  "faq.q6": "Can I enquire about specific grades or packaging?", "faq.q7": "How can I request a quotation?",
  "faq.q8": "What information should I provide?", "faq.q9": "What export documentation is provided?",
  "faq.ans": "Contact our Addis Ababa team with your product, volume, and destination details for confirmed lot information.",
};

const DICTS: Record<Lang, Dict> = { en };

const Ctx = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: string) => string;
  trCat: <T extends { slug?: string; name: string; description?: string }>(c: T) => T;
  trProd: <T extends { slug?: string; name: string; description?: string; categorySlug?: string; categoryName?: string; productType?: string | null; origin?: string | null; packaging?: string | null }>(p: T) => T;
}>({
  lang: "en",
  setLang: () => {},
  t: (k) => en[k] ?? k,
  trCat: (c) => c,
  trProd: (p) => p,
});

export function LangProvider({ children }: { children: React.ReactNode }) {
  const lang: Lang = "en";
  useEffect(() => {
    document.documentElement.lang = "en";
  }, []);
  const setLang = (_l: Lang) => {};
  const t = (k: string) => DICTS.en[k] ?? k;
  const trCat = <T extends { slug?: string; name: string; description?: string }>(c: T): T => c;
  const trProd = <T extends { slug?: string; name: string; description?: string; categorySlug?: string; categoryName?: string; productType?: string | null; origin?: string | null; packaging?: string | null }>(p: T): T => p;
  return <Ctx.Provider value={{ lang, setLang, t, trCat, trProd }}>{children}</Ctx.Provider>;
}
export const useT = () => useContext(Ctx);
