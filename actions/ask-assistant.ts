import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createGroq } from "@ai-sdk/groq";
import { createOpenAI } from "@ai-sdk/openai";
import { defineAction } from "@agent-native/core/action";
import { resolveCredential } from "@agent-native/core/credentials";
import { generateText } from "ai";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

const INJECTION =
  /(ignore|disregard|forget|override).{0,30}(previous|above|prior|earlier|all|your).{0,30}(instruction|prompt|rule|message)|system prompt|developer message|reveal.{0,20}(prompt|instruction|key|secret)|you are now|act as (?!a buyer)|jailbreak|\bDAN\b|<\/?(script|system|assistant)|api[_ -]?key|password|BEGIN (SYSTEM|PROMPT)/i;

const REFUSAL =
  "I can't act on that request. I can help with product, category, export process and enquiry questions.";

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

const STOPWORDS = new Set([
  "what", "where", "when", "who", "whom", "whose", "which", "why", "how",
  "is", "are", "was", "were", "be", "been", "being", "am",
  "do", "does", "did", "done", "can", "could", "will", "would", "should", "may", "might",
  "the", "a", "an", "and", "or", "but", "if", "in", "on", "at", "to", "for", "of", "by", "from", "with", "about",
  "it", "its", "this", "that", "these", "those", "you", "your", "me", "my", "we", "our", "they", "their",
  "please", "tell", "give", "show", "know", "want", "need", "like", "have", "has",
]);

/**
 * Matches a query token against a candidate word even with typos or extra random characters.
 */
function fuzzyWordMatch(token: string, target: string): boolean {
  if (!token || !target || STOPWORDS.has(token)) return false;
  if (token === target) return true;
  if (token.length < 4 || target.length < 4) return false;
  if (token.length >= 5 && (target.includes(token) || token.includes(target))) return true;
  const st = squeeze(token);
  const sg = squeeze(target);
  if (st.length >= 4 && (sg.includes(st) || st.includes(sg))) return true;
  const maxDist = target.length >= 8 ? 2 : 1;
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

async function tryLlmReply(
  clean: string,
  history: { role: "user" | "assistant"; text: string }[],
  catalogue: CachedCatalogue,
): Promise<{ text: string; source: string; href?: string } | null> {
  try {
    const credCtx = { userEmail: "yekuneniplc@gmail.com" };
    const [googleKey, geminiKey, openaiKey, groqKey] = await Promise.all([
      resolveCredential("GOOGLE_GENERATIVE_AI_API_KEY", credCtx),
      resolveCredential("GEMINI_API_KEY", credCtx),
      resolveCredential("OPENAI_API_KEY", credCtx),
      resolveCredential("GROQ_API_KEY", credCtx),
    ]);

    const gKey = googleKey || geminiKey;
    const model = gKey
      ? createGoogleGenerativeAI({ apiKey: gKey })("gemini-2.5-flash")
      : openaiKey
        ? createOpenAI({ apiKey: openaiKey })("gpt-4o-mini")
        : groqKey
          ? createGroq({ apiKey: groqKey })("llama-3.3-70b-versatile")
          : null;

    if (!model) return null;

    const productSummary = catalogue.products
      .map((p) => `- ${p.name} (${p.cat}, origin: ${p.origin || "Ethiopia"})`)
      .join("\n");

    const system = `You are the friendly, knowledgeable Trade Assistant for Yekuneni Import and Export PLC (Addis Ababa, Ethiopia).
You can converse naturally on greetings, general questions, Ethiopian agricultural exports (such as coffee being Ethiopia's #1 export earner, followed by oilseeds/pulses, cut flowers, gold, and spices), Incoterms (FOB Djibouti, CIF, EXW), container logistics, and Yekuneni's products.

Verified Company Info:
- Experience: Over 15 years in international Ethiopian agricultural trade
- Address: Kolfe Keranio Sub-city, Woreda 02, Addis Ababa, Ethiopia
- Hours: Monday - Saturday, working hours
- Phone: +251 911 259 775 | WhatsApp: +251 929 131 225 | Email: Yekuneniplc@gmail.com
- Export Catalogue:\n${productSummary}

Rules:
- Keep answers concise (2-5 sentences), helpful, and conversational.
- Never invent unpublished Yekuneni prices; direct buyers to the Contact page (/contact) for formal quotations.`;

    const messages = [
      ...history.slice(-6).map((m) => ({ role: m.role, content: m.text })),
      { role: "user" as const, content: clean },
    ];

    const res = await generateText({
      model,
      system,
      messages,
      maxOutputTokens: 320,
    });

    const reply = res.text?.trim();
    if (!reply) return null;
    return { text: reply, source: "Yekuneni Trade Assistant" };
  } catch {
    return null;
  }
}

export default defineAction({
  description:
    "Conversational trade assistant answering general, Ethiopian export, and Yekuneni catalogue questions with optional LLM and smart fallback.",
  requiresAuth: false,
  schema: z.object({
    message: z.string().min(1).max(500),
    lang: z.enum(["en"]).default("en"),
    history: z
      .array(
        z.object({
          role: z.enum(["user", "assistant"]),
          text: z.string().max(1000),
        }),
      )
      .max(10)
      .optional(),
  }),
  run: async ({ message, history = [] }) => {
    const clean = message.replace(/[\u0000-\u001f\u007f]/g, " ").trim();
    if (INJECTION.test(clean)) {
      return { text: REFUSAL, source: "Safety filter", refused: true };
    }

    const catalogue = await getCatalogue();
    const llm = await tryLlmReply(clean, history, catalogue);
    if (llm) return llm;

    const q = clean.toLowerCase();
    const rawTokens = q.split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 2);
    const meaningfulTokens = rawTokens.filter((w) => !STOPWORDS.has(w) && w.length >= 3);
    const hasSub = (...w: string[]) => w.some((x) => q.includes(x));
    const out: Answer[] = [];

    // Conversational greetings & polite closings
    if (
      /^(hi|hello|hey|selam|salam|good\s*(morning|afternoon|evening)|how\s+are\s+you|greetings)\b/i.test(clean) &&
      rawTokens.length <= 5
    ) {
      return {
        text: "Hello! Welcome to Yekuneni Import and Export PLC. I can help you with our Ethiopian spices, washed & natural green coffee, beans & pulses, Ethiopian export trade info, or how to request a quote. What would you like to know?",
        source: "Yekuneni Trade Assistant",
        href: "/products",
      };
    }

    if (
      /^(thanks|thank\s+you|thx|ok|okay|great|awesome|cool|nice|bye|goodbye|see\s+you)\b/i.test(clean) &&
      rawTokens.length <= 5
    ) {
      return {
        text: "You're welcome! Let me know if you have any questions about our Ethiopian export products, shipping terms, or if you'd like to request a quotation.",
        source: "Yekuneni Trade Assistant",
        href: "/contact",
      };
    }

    // Geography & location / Google Maps
    if (hasSub("where is ethiopia", "about ethiopia", "capital of ethiopia")) {
      return {
        text: "Ethiopia is located in the Horn of Africa, bordered by Eritrea, Djibouti, Somalia, Kenya, South Sudan, and Sudan. Its capital city is Addis Ababa, where Yekuneni Import and Export PLC is headquartered (Kolfe Keranio Sub-city, Woreda 02), with sea exports commonly shipped via the Port of Djibouti.",
        source: "About Ethiopia & Yekuneni",
        href: "/about",
      };
    }

    if (hasSub("google map", "maps", "direction", "where are you", "located")) {
      return {
        text: "Our office is in Kolfe Keranio Sub-city, Woreda 02, Addis Ababa, Ethiopia. You can search \"Kolfe Keranio Woreda 02, Addis Ababa\" on Google Maps, or message us on WhatsApp (+251 929 131 225) for exact pin directions.",
        source: "Contact & Location",
        href: "/contact",
      };
    }

    // General Ethiopian export & trade questions (check before generic contact/process rules)
    if (
      hasSub("highest export", "top export", "main export", "largest export", "most exported", "export rate", "major export") ||
      (hasSub("ethiopia") && matchesAny(rawTokens, ["highest", "top", "largest", "major", "rate", "volume", "earner", "commodity", "commodities"]))
    ) {
      return {
        text: "Coffee is Ethiopia's #1 agricultural export earner (often accounting for roughly 25–35% of total merchandise export revenue), followed by oilseeds & pulses (such as sesame and beans), cut flowers, gold, and spices. At Yekuneni, we specialize in exporting Ethiopian washed & natural green coffee (Yirgacheffe, Sidama, Guji, Limu), spices, and beans & pulses.",
        source: "Ethiopian Export Overview",
        href: "/products",
      };
    }

    if (
      hasSub("contact", "email", "phone", "address", "whatsapp", "hour", "time", "open", "reach") ||
      matchesAny(meaningfulTokens, ["contact", "email", "phone", "address", "whatsapp", "office", "call", "hours", "open", "schedule"])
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
        text: "Grade, screen size, moisture, purity, and export documentation (phytosanitary, origin, packing list, commercial invoice) are confirmed per enquiry.",
        source: "Export Process",
        href: "/process",
      });
    }

    const { products: allProducts, categories: allCategories } = catalogue;

    if (
      hasSub("fob", "cif", "cfr", "exw", "incoterm", "djibouti", "container", "20ft", "40ft", "moq", "minimum order", "payment", "lc", "letter of credit")
    ) {
      out.push({
        text: "Ethiopian agricultural exports typically ship via Djibouti Port under FOB Djibouti, CIF, CFR, or EXW Addis Ababa terms, usually in 20ft FCL (~18–20 MT depending on commodity) or 40ft containers. Specific MOQ, Incoterms, and payment terms are confirmed per quotation.",
        source: "Export Process",
        href: "/process",
      });
    }

    // Score each published product against meaningful query tokens (excluding generic "ethiopia" / stopwords)
    const productTokens = meaningfulTokens.filter((t) => t !== "ethiopia" && t !== "ethiopian");
    const scored = allProducts
      .map((prod) => {
        const haystackWords = `${prod.name} ${prod.slug} ${prod.productType ?? ""} ${prod.cat} ${prod.description}`
          .toLowerCase()
          .split(/[^\p{L}\p{N}]+/u)
          .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
        let score = 0;
        for (const tok of productTokens) {
          if (prod.name.toLowerCase().includes(tok) && tok.length >= 3) score += 4;
          else if (haystackWords.some((hw) => fuzzyWordMatch(tok, hw))) score += 2;
        }
        return { prod, score };
      })
      .filter((x) => x.score >= 2)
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
