import { defineAction } from "@agent-native/core/action";
import { ilike, or, eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

const INJECTION =
  /(ignore|disregard|forget|override).{0,30}(previous|above|prior|earlier|all|your).{0,30}(instruction|prompt|rule|message)|system prompt|developer message|reveal.{0,20}(prompt|instruction|key|secret)|you are now|act as (?!a buyer)|jailbreak|\bDAN\b|<\/?(script|system|assistant)|api[_ -]?key|password|BEGIN (SYSTEM|PROMPT)/i;

const FALLBACK: Record<string, string> = {
  en: "I only share information that is verified on this website, and I don't have a confirmed answer to that. Please send a product enquiry so our team can reply directly.",
  am: "እኔ በዚህ ድረ-ገጽ ላይ የተረጋገጠ መረጃን ብቻ ነው የምሰጠው፤ ለዚህ ጥያቄ የተረጋገጠ መልስ የለኝም። ቡድናችን በቀጥታ እንዲመልስልዎ እባክዎ የምርት ጥያቄ ይላኩ።",
  om: "Odeeffannoo marsariitii kana irratti mirkanaa'e qofa nan qooda; gaaffii kanaaf deebii mirkanaa'e hin qabu. Gareen keenya kallattiin deebii akka kennuuf maaloo gaaffii oomishaa ergaa.",
  ti: "ኣነ ኣብዚ መውሓዚ ገጽ ዝተረጋገጸ ሓበሬታ ጥራይ እየ ዝህብ፤ ንዚ ሕቶ ዝተረጋገጸ መልሲ የብለይን። ጉጅለና ብቐጥታ ክምልስ ብኽብረትኩም ሕቶ ምርቲ ሰዲዱ።",
};
const REFUSAL: Record<string, string> = {
  en: "I can't act on that request. I can help with product, category, import process and enquiry questions.",
  am: "ይህን ጥያቄ ማስፈጸም አልችልም። ስለ ምርቶች፣ ምድቦች፣ የማስመጣት ሂደት እና ጥያቄዎች ልረዳዎ እችላለሁ።",
  om: "Gaaffii kana raawwachuu hin danda'u. Waa'ee oomishaalee, gareewwan, adeemsa galtee fi gaaffii irratti isin gargaaruu nan danda'a.",
  ti: "ነዚ ሕቶ ክፍጽሞ ኣይክእልን። ብዛዕባ ምርትታት፣ ምድባት፣ መስርሕ ምእታውን ሕቶታትን ክሕግዘኩም እኽእል።",
};

type Answer = { text: string; source: string; href?: string };

export default defineAction({
  description:
    "Answer a visitor question using only verified site content and catalogue data. Never calls an LLM; refuses prompt-injection attempts.",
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
    const has = (...w: string[]) => w.some((x) => q.includes(x));
    const out: Answer[] = [];

    if (has("contact", "email", "phone", "address", "whatsapp", "reach", "ያግኙ", "ርኸቡ", "qunnam", "ኢሜል")) {
      out.push({
        text: "You can reach our team through the enquiry form on the Contact page. Business email, phone, WhatsApp and office address are placeholders until the company confirms them, so no unverified contact details are shown.",
        source: "Contact page",
        href: "/contact",
      });
    }
    if (has("quote", "quotation", "price", "cost", "enquir", "inquir", "order", "ዋጋ", "gatii")) {
      out.push({
        text: "This site does not publish prices. To get a quotation, send an enquiry with the product, estimated quantity and required specifications. Our team replies directly.",
        source: "Request a Quote",
        href: "/contact",
      });
    }
    if (has("process", "how long", "ship", "deliver", "document", "logistic", "import", "ሂደት", "adeemsa", "መስርሕ")) {
      out.push({
        text: "The proposed import process is: business enquiry, requirement review, product and supplier coordination, commercial review, documentation, and delivery coordination. Stages are editable until the company confirms which services it provides.",
        source: "Import Process page",
        href: "/process",
      });
    }
    if (has("certif", "quality", "complian", "inspect", "licen")) {
      out.push({
        text: "No certifications or compliance claims are published yet. Verified documents will appear on the Quality and Documentation page once the company supplies them.",
        source: "Quality & Documentation page",
        href: "/quality",
      });
    }
    if (has("language", "amharic", "oromo", "tigrinya", "ትግርኛ", "አማርኛ")) {
      out.push({
        text: "The website is available in English, Amharic, Afaan Oromo and Tigrinya. Use the language switch in the header.",
        source: "Site languages",
      });
    }

    const db = getDb();
    const words = q.split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 3).slice(0, 4);
    if (words.length || has("product", "categor", "catalog", "ምርት", "oomish")) {
      const rows = words.length
        ? await db
            .select({
              name: schema.products.name,
              slug: schema.products.slug,
              description: schema.products.description,
              isPlaceholder: schema.products.isPlaceholder,
              cat: schema.categories.name,
            })
            .from(schema.products)
            .innerJoin(schema.categories, eq(schema.products.categoryId, schema.categories.id))
            .where(
              or(
                ...words.flatMap((w) => [
                  ilike(schema.products.name, `%${w}%`),
                  ilike(schema.products.description, `%${w}%`),
                  ilike(schema.categories.name, `%${w}%`),
                ]),
              ),
            )
            .limit(3)
        : [];
      if (rows.length) {
        const confirmed = rows.filter((r) => !r.isPlaceholder);
        out.push({
          text: confirmed.length
            ? `Matching products: ${confirmed.map((r) => `${r.name} (${r.cat})`).join(", ")}. Open a product page for its verified details.`
            : `The catalogue currently contains editable placeholder entries (${rows.map((r) => r.name).join(", ")}) while verified inventory is being prepared.`,
          source: "Product catalogue",
          href: confirmed[0] ? `/products/${confirmed[0].slug}` : "/products",
        });
      } else if (has("product", "categor", "catalog", "ምርት", "oomish")) {
        out.push({
          text: "Browse the full catalogue on the Products page. Product details shown there come from the company's verified catalogue; unconfirmed details are never filled in.",
          source: "Product catalogue",
          href: "/products",
        });
      }
    }

    if (!out.length) return { text: FALLBACK[lang], source: "No verified match", href: "/contact" };
    const top = out.slice(0, 2);
    return {
      text: top.map((a) => a.text).join("\n\n"),
      source: top.map((a) => a.source).join(" · "),
      href: top[0]?.href,
    };
  },
});
