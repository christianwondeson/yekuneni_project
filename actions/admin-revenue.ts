import { defineAction, fail } from "@agent-native/core/action";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";
import { requireAdminEmail } from "../server/lib/admin-auth.js";

export default defineAction({
  description: "Create, update status, or remove an export revenue order entry.",
  schema: z.discriminatedUnion("action", [
    z.object({
      action: z.literal("create"),
      buyerName: z.string().trim().min(2).max(160),
      buyerCountry: z.string().trim().min(2).max(80),
      productId: z.string().min(1),
      quantityMt: z.number().positive().max(100_000),
      unitPriceUsd: z.number().positive().max(1_000_000),
      incoterm: z.string().trim().min(2).max(40).default("FOB Djibouti"),
      status: z.enum(["quoted", "confirmed", "shipped", "completed"]).default("confirmed"),
      notes: z.string().trim().max(400).optional(),
    }),
    z.object({
      action: z.literal("updateStatus"),
      id: z.string().min(1),
      status: z.enum(["quoted", "confirmed", "shipped", "completed"]),
    }),
    z.object({
      action: z.literal("delete"),
      id: z.string().min(1),
    }),
  ]),
  run: async (input) => {
    requireAdminEmail();
    const db = getDb();

    if (input.action === "create") {
      const [prod] = await db
        .select({
          id: schema.products.id,
          name: schema.products.name,
          categoryName: schema.categories.name,
        })
        .from(schema.products)
        .innerJoin(
          schema.categories,
          eq(schema.products.categoryId, schema.categories.id),
        )
        .where(eq(schema.products.id, input.productId));

      if (!prod) fail("Selected product not found.", { statusCode: 404 });

      const totalRevenueUsd =
        Math.round(input.quantityMt * input.unitPriceUsd * 100) / 100;
      const id = `ord_${crypto.randomUUID().slice(0, 10)}`;
      const reference = `YKN-ORD-${Date.now().toString(36).toUpperCase()}`;

      const [row] = await db
        .insert(schema.exportOrders)
        .values({
          id,
          reference,
          buyerName: input.buyerName,
          buyerCountry: input.buyerCountry,
          productId: prod.id,
          productName: prod.name,
          categoryName: prod.categoryName,
          quantityMt: input.quantityMt,
          unitPriceUsd: input.unitPriceUsd,
          totalRevenueUsd,
          incoterm: input.incoterm,
          status: input.status,
          notes: input.notes ?? null,
          recordedAt: new Date().toISOString(),
        })
        .returning();
      return row;
    }

    if (input.action === "updateStatus") {
      const [row] = await db
        .update(schema.exportOrders)
        .set({ status: input.status })
        .where(eq(schema.exportOrders.id, input.id))
        .returning();
      if (!row) fail("Order not found.", { statusCode: 404 });
      return row;
    }

    await db
      .delete(schema.exportOrders)
      .where(eq(schema.exportOrders.id, input.id));
    return { ok: true };
  },
});
