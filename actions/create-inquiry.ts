import { defineAction } from "@agent-native/core/action";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

const clip = (max: number) => z.string().trim().max(max);

export default defineAction({
  description: "Store a business product enquiry / quote request.",
  schema: z.object({
    fullName: clip(120).min(2),
    company: clip(160).min(2),
    email: clip(200).email(),
    phone: clip(40).optional(),
    country: clip(80).min(2),
    enquiryType: z.enum(["general", "product"]).default("product"),
    category: clip(120).optional(),
    productName: clip(160).optional(),
    quantity: clip(160).optional(),
    specifications: clip(2000).optional(),
    message: clip(4000).optional(),
    attachmentName: clip(200).optional(),
    website: clip(200).optional().describe("Honeypot, must be empty"),
  }),
  run: async ({ website, ...input }) => {
    if (website) return { id: "ok", reference: "ENQ-000000" };
    const id = crypto.randomUUID();
    await getDb()
      .insert(schema.inquiries)
      .values({ id, ...input });
    return { id, reference: `ENQ-${id.slice(0, 6).toUpperCase()}` };
  },
});
