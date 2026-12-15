import { defineAction } from "@agent-native/core/action";
import { asc, desc, eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";
import { requireAdminEmail } from "../server/lib/admin-auth.js";

export default defineAction({
  description: "Load Yekuneni admin dashboard overview (products, categories, revenue orders, and price audit logs).",
  schema: z.object({}),
  http: { method: "GET" },
  readOnly: true,
  run: async () => {
    const adminEmail = requireAdminEmail();
    const db = getDb();
    const p = schema.products;
    const c = schema.categories;

    const [categories, products, orders, auditLogs] = await Promise.all([
      db.select().from(c).orderBy(asc(c.sortOrder)),
      db
        .select({
          id: p.id,
          slug: p.slug,
          categoryId: p.categoryId,
          categoryName: c.name,
          categorySlug: c.slug,
          name: p.name,
          reference: p.reference,
          productType: p.productType,
          description: p.description,
          imageUrl: p.imageUrl,
          origin: p.origin,
          packaging: p.packaging,
          isPlaceholder: p.isPlaceholder,
          isPublished: p.isPublished,
          isFeatured: p.isFeatured,
          sortOrder: p.sortOrder,
          priceUsd: p.priceUsd,
          priceUnit: p.priceUnit,
          incoterm: p.incoterm,
          moq: p.moq,
          showPrice: p.showPrice,
          stockStatus: p.stockStatus,
          updatedAt: p.updatedAt,
        })
        .from(p)
        .innerJoin(c, eq(p.categoryId, c.id))
        .orderBy(asc(p.sortOrder)),
      db
        .select()
        .from(schema.exportOrders)
        .orderBy(desc(schema.exportOrders.recordedAt)),
      db
        .select()
        .from(schema.priceAuditLogs)
        .orderBy(desc(schema.priceAuditLogs.createdAt))
        .limit(40),
    ]);

    let confirmedRevenueUsd = 0;
    let quotedPipelineUsd = 0;
    let totalVolumeMt = 0;

    for (const o of orders) {
      if (o.status === "quoted") {
        quotedPipelineUsd += o.totalRevenueUsd;
      } else {
        confirmedRevenueUsd += o.totalRevenueUsd;
        totalVolumeMt += o.quantityMt;
      }
    }

    const pricedProductCount = products.filter(
      (item) => typeof item.priceUsd === "number" && item.priceUsd > 0,
    ).length;

    return {
      adminEmail,
      summary: {
        confirmedRevenueUsd,
        quotedPipelineUsd,
        totalVolumeMt,
        pricedProductCount,
        totalProductCount: products.length,
      },
      categories,
      products,
      orders,
      auditLogs,
    };
  },
});
