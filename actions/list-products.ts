import { defineAction } from "@agent-native/core/action";
import { and, asc, eq, ilike, or } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description:
    "List published products with their category. Optional text search, category slug and featured filters.",
  schema: z.object({
    q: z.string().optional().describe("Search text for name, reference or description"),
    category: z.string().optional().describe("Category slug"),
    featured: z.boolean().optional().describe("Only featured products"),
    sort: z.enum(["name", "default"]).default("default"),
  }),
  http: { method: "GET" },
  requiresAuth: false,
  readOnly: true,
  run: async ({ q, category, featured, sort }) => {
    const p = schema.products;
    const c = schema.categories;
    const term = q?.trim() ? `%${q.trim().replace(/[%_]/g, "")}%` : null;
    const rows = await getDb()
      .select({
        id: p.id,
        slug: p.slug,
        name: p.name,
        reference: p.reference,
        productType: p.productType,
        description: p.description,
        imageUrl: p.imageUrl,
        isPlaceholder: p.isPlaceholder,
        isFeatured: p.isFeatured,
        priceUsd: p.priceUsd,
        priceUnit: p.priceUnit,
        incoterm: p.incoterm,
        moq: p.moq,
        showPrice: p.showPrice,
        stockStatus: p.stockStatus,
        categoryName: c.name,
        categorySlug: c.slug,
      })
      .from(p)
      .innerJoin(c, eq(p.categoryId, c.id))
      .where(
        and(
          eq(p.isPublished, true),
          category ? eq(c.slug, category) : undefined,
          featured ? eq(p.isFeatured, true) : undefined,
          term
            ? or(
                ilike(p.name, term),
                ilike(p.reference, term),
                ilike(p.description, term),
              )
            : undefined,
        ),
      )
      .orderBy(sort === "name" ? asc(p.name) : asc(p.sortOrder));
    return rows;
  },
});
