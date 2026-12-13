import { defineAction, fail } from "@agent-native/core/action";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description:
    "Add a verified product to the catalogue. Only use confirmed product information.",
  schema: z.object({
    name: z.string().min(1),
    categorySlug: z.string(),
    description: z.string().default(""),
    reference: z.string().optional(),
    imageUrl: z.string().url().optional(),
    origin: z.string().optional(),
    manufacturer: z.string().optional(),
    packaging: z.string().optional(),
    specs: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
  }),
  run: async ({ specs, categorySlug, ...input }) => {
    const db = getDb();
    const [cat] = await db
      .select()
      .from(schema.categories)
      .where(eq(schema.categories.slug, categorySlug));
    if (!cat) fail("Unknown category", { statusCode: 400 });
    const id = crypto.randomUUID();
    const slug = `${input.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${id.slice(0, 4)}`;
    await db.insert(schema.products).values({
      id,
      slug,
      categoryId: cat.id,
      isPlaceholder: false,
      ...input,
    });
    if (specs.length)
      await db.insert(schema.productSpecs).values(
        specs.map((s, i) => ({ id: crypto.randomUUID(), productId: id, sortOrder: i, ...s })),
      );
    return { id, slug };
  },
});
