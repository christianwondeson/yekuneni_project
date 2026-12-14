import { defineAction } from "@agent-native/core/action";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

const INJECTION =
  /(ignore|disregard|forget|override).{0,30}(previous|above|prior|earlier|all|your).{0,30}(instruction|prompt|rule|message)|system prompt|developer message|reveal.{0,20}(prompt|instruction|key|secret)|you are now|act as (?!a buyer)|jailbreak|\bDAN\b|<\/?(script|system|assistant)|api[_ -]?key|password|BEGIN (SYSTEM|PROMPT)/i;

const REFUSAL: Record<string, string> = {
  en: "I can't act on that request. I can help with product, category, export process and enquiry questions.",
  am: "ይህን ጥያቄ ማስፈጸም አልችልም። ስለ ምርቶች፣ ምድቦች፣ የመላክ ሂደት እና ጥያቄዎች ልረዳዎ እችላለሁ።",
  om: "Gaaffii kana raawwachuu hin danda'u. Waa'ee oomishaalee, gareewwan, adeemsa fi gaaffii irratti isin gargaaruu nan danda'a.",
  ti: "ነዚ ሕቶ ክፍጽሞ ኣይክእልን። ብዛዕባ ምርትታት፣ ምድባት፣ መስርሕን ሕቶታትን ክሕግዘኩም እኽእል።",
};

type Answer = { text: string; source: string; href?: string };

function squeeze(s: string) {
  return s.replace(/(.)\1+/g, "$1");
}

function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  const curr = new Array<number>(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j]! + 1, curr[j - 1]! + 1, prev[j - 1]! + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j]!;
  }
  return prev[b.length]!;
}

/**
 * Matches a query token against a candidate word even with typos or extra random characters.
 */
function fuzzyWordMatch(token: string, target: string): boolean {
  if (token.length < 3 || target.length < 3) return token === target;
  if (target.includes(token) || token.includes(target)) return true;
  const st = squeeze(token);
  const sg = squeeze(target);
  if (st.length >= 3 && (sg.includes(st) || st.includes(sg))) return true;
  const maxDist = target.length >= 7 ? 2 : 1;
  return editDistance(token, target) <= maxDist || editDistance(st, sg) <= maxDist;
}

function matchesAny(tokens: string[], keywords: string[]): boolean {
  return tokens.some((tok) => keywords.some((kw) => fuzzyWordMatch(tok, kw)));
}

type CachedCatalogue = {
  at: number;
  products: {
    name: string;
    slug: string;
    productType: string | null;
    description: string;
    origin: string | null;
    packaging: string | null;
    isPlaceholder: boolean;
    cat: string;
    catSlug: string;
  }[];
  categories: { name: string; slug: string }[];
};

let catalogueCache: CachedCatalogue | null = null;
const CACHE_TTL_MS = 60_000;

async function getCatalogue(): Promise<CachedCatalogue> {
  if (catalogueCache && Date.now() - catalogueCache.at < CACHE_TTL_MS) {
    return catalogueCache;
  }
  const db = getDb();
  const [products, categories] = await Promise.all([
    db
      .select({
        name: schema.products.name,
        slug: schema.products.slug,
        productType: schema.products.productType,
        description: schema.products.description,
        origin: schema.products.origin,
        packaging: schema.products.packaging,
        isPlaceholder: schema.products.isPlaceholder,
        cat: schema.categories.name,
        catSlug: schema.categories.slug,
      })
      .from(schema.products)
      .innerJoin(schema.categories, eq(schema.products.categoryId, schema.categories.id))
      .where(eq(schema.products.isPublished, true))
      .orderBy(asc(schema.products.sortOrder)),
    db
      .select({ name: schema.categories.name, slug: schema.categories.slug })
      .from(schema.categories)
      .orderBy(asc(schema.categories.sortOrder)),
  ]);
  catalogueCache = { at: Date.now(), products, categories };
  return catalogueCache;
}

export default defineAction({
  description:
    "Answer a visitor question using only verified site content and catalogue data, with typo-tolerant matching. Refuses prompt-injection attempts.",
  requiresAuth: false,
  schema: z.object({
    message: z.string().min(1).max(500),
    lang: z.enum(["en", "am", "om", "ti"]).default("en"),
  }),
  run: async ({ message, lang }) => {
    const clean = message.replace(/[\u0000-\u001f\u007f]/g, " ").trim();
    if (INJECTION.test(clean)) {
      return { text: REFUSAL[lang], source: "Safety filter", refused: true };
    }

    const q = clean.toLowerCase();
    const rawTokens = q.split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 2);
    const hasSub = (...w: string[]) => w.some((x) => q.includes(x));
    const out: Answer[] = [];

    if (
      hasSub("contact", "email", "phone", "address", "whatsapp", "hour", "time", "open", "reach", "ያግኙ", "ርኸቡ", "qunnam", "ኢሜል") ||
      matchesAny(rawTokens, ["contact", "email", "phone", "address", "whatsapp", "office", "call", "hours", "open", "schedule"])
    ) {
      out.push({
        text: "You can reach our team in Addis Ababa (Kolfe Keranio Sub-city, Woreda 02, Ethiopia) Monday – Saturday during working hours by email (Yekuneniplc@gmail.com), phone (+251 911 259 775), WhatsApp (+251 929 131 225), or through the enquiry form on the Contact page.",
        source: "Contact page",
        href: "/contact",
      });
    }

    if (
      hasSub("quote", "quotation", "price", "cost", "enquir", "inquir", "order", "ዋጋ", "gatii") ||
      matchesAny(rawTokens, ["quote", "quotation", "price", "cost", "enquiry", "inquiry", "order", "buy", "moq", "ton", "tons", "kg"])
    ) {
      out.push({
        text: "This site does not publish fixed prices. To request a quotation, send an enquiry with the product, estimated quantity, and specifications — our team replies directly.",
        source: "Request a Quote",
        href: "/contact",
      });
    }

    if (
      hasSub("process", "how long", "ship", "deliver", "document", "logistic", "import", "export", "ሂደት", "adeemsa", "መስርሕ") ||
      matchesAny(rawTokens, ["process", "shipping", "delivery", "document", "logistics", "export", "import", "container", "packaging", "jute", "grainpro"])
    ) {
      out.push({
        text: "Our export & trade process covers business enquiry, requirement review, lot & supplier coordination, commercial review, export documentation, and delivery coordination.",
        source: "Process page",
        href: "/process",
      });
    }

    if (
      hasSub("certif", "quality", "complian", "inspect", "licen") ||
      matchesAny(rawTokens, ["certificate", "certification", "quality", "compliance", "inspection", "license", "grade", "moisture"])
    ) {
      out.push({
        text: "Grade, screen size, moisture, purity, and lot documentation are confirmed per enquiry. Published compliance details are maintained on the Quality & Documentation page.",
        source: "Quality & Documentation page",
        href: "/quality",
      });
    }

    if (
      hasSub("language", "amharic", "oromo", "tigrinya", "ትግርኛ", "አማርኛ") ||
      matchesAny(rawTokens, ["language", "amharic", "oromo", "tigrinya", "english"])
    ) {
      out.push({
        text: "The website is available in English, Amharic, Afaan Oromo, and Tigrinya. Use the language switcher in the header.",
        source: "Site languages",
      });
    }

    const { products: allProducts, categories: allCategories } = await getCatalogue();

    // Score each published product against the query tokens (exact + fuzzy typo/random-char tolerant)
    const scored = allProducts
      .map((prod) => {
        const haystackWords = `${prod.name} ${prod.slug} ${prod.productType ?? ""} ${prod.cat} ${prod.origin ?? ""} ${prod.packaging ?? ""} ${prod.description}`
          .toLowerCase()
          .split(/[^\p{L}\p{N}]+/u)
          .filter((w) => w.length >= 2);
        let score = 0;
        for (const tok of rawTokens) {
          if (prod.name.toLowerCase().includes(tok) && tok.length >= 3) score += 4;
          else if (haystackWords.some((hw) => fuzzyWordMatch(tok, hw))) score += 2;
        }
        return { prod, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    if (scored.length) {
      const details = scored
        .map(({ prod }) => {
          const meta = [prod.cat, prod.origin, prod.packaging].filter(Boolean).join(" · ");
          return `${prod.name}${meta ? ` (${meta})` : ""}: ${prod.description}`;
        })
        .join("\n\n");
      const topProd = scored[0]!.prod;
      out.push({
        text: details,
        source: topProd.name,
        href: `/products/${topProd.slug}`,
      });
    } else if (
      hasSub("product", "categor", "catalog", "item", "list", "sell", "offer", "ምርት", "oomish") ||
      matchesAny(rawTokens, ["product", "products", "category", "categories", "catalog", "catalogue", "items", "sell", "offer", "exporting"])
    ) {
      const catNames = allCategories.map((c) => c.name).join(", ");
      const prodNames = allProducts.map((p) => p.name).join(", ");
      out.push({
        text: `Yekuneni exports across ${catNames}. Available items include: ${prodNames}. Open any product page to inspect its 3D model and details.`,
        source: "Product catalogue",
        href: "/products",
      });
    } else if (
      hasSub("hello", "hi", "hey", "selam", "akkam", "who", "about", "yekuneni", "company", "ethiopia", "addis") ||
      matchesAny(rawTokens, ["hello", "hi", "hey", "selam", "about", "yekuneni", "company", "ethiopia", "help"])
    ) {
      const prodNames = allProducts.map((p) => p.name).join(", ");
      out.push({
        text: `Yekuneni Import and Export PLC is an Ethiopian export company with over 15 years of experience, based in Kolfe Keranio, Addis Ababa. Our core exports include spices, washed and natural green coffee (Yirgacheffe, Sidama, Guji, Limu), and beans & pulses (${prodNames}).`,
        source: "About Yekuneni",
        href: "/about",
      });
    }

    if (!out.length) {
      const prodNames = allProducts.map((p) => p.name).join(", ");
      return {
        text: `I can help with Yekuneni's export catalogue (${prodNames}), quality & packaging, export process, or quote requests. Ask about any specific item or send an enquiry directly.`,
        source: "Product catalogue",
        href: "/products",
      };
    }

    const top = out.slice(0, 2);
    return {
      text: top.map((a) => a.text).join("\n\n"),
      source: top[0]!.source,
      href: top[0]!.href,
    };
  },
});
