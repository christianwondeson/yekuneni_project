import { defineAction, fail } from "@agent-native/core/action";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description: "Get one product by slug with category and specifications.",
  schema: z.object({ slug: z.string() }),
  http: { method: "GET" },
  requiresAuth: false,
  readOnly: true,
  run: async ({ slug }) => {
    const db = getDb();
    const [row] = await db
      .select({
        product: schema.products,
        categoryName: schema.categories.name,
        categorySlug: schema.categories.slug,
      })
      .from(schema.products)
      .innerJoin(
        schema.categories,
        eq(schema.products.categoryId, schema.categories.id),
      )
      .where(eq(schema.products.slug, slug));
    if (!row) fail("Product not found", { statusCode: 404 });
    const specs = await db
      .select()
      .from(schema.productSpecs)
      .where(eq(schema.productSpecs.productId, row.product.id))
      .orderBy(asc(schema.productSpecs.sortOrder));
    return { ...row.product, categoryName: row.categoryName, categorySlug: row.categorySlug, specs };
  },
});
