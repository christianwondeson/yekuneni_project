import { defineAction } from "@agent-native/core/action";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description: "Update product details (name, description, image, published/featured flags).",
  schema: z.object({
    id: z.string(),
    name: z.string().optional(),
    description: z.string().optional(),
    reference: z.string().optional(),
    imageUrl: z.string().url().optional(),
    origin: z.string().optional(),
    manufacturer: z.string().optional(),
    packaging: z.string().optional(),
    isPublished: z.boolean().optional(),
    isFeatured: z.boolean().optional(),
  }),
  run: async ({ id, ...patch }) => {
    const [row] = await getDb()
      .update(schema.products)
      .set({ ...patch, isPlaceholder: false })
      .where(eq(schema.products.id, id))
      .returning();
    return row;
  },
});
