import { defineAction, fail } from "@agent-native/core/action";
import { eq, inArray } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";
import { requireAdminEmail } from "../server/lib/admin-auth.js";

export default defineAction({
  description: "Apply a validated batch price adjustment (percentage or flat USD) across selected products.",
  schema: z.object({
    productIds: z.array(z.string().min(1)).min(1).max(100),
    mode: z.enum(["percent", "flat"]),
    amount: z.number().finite(),
    showPrice: z.boolean().optional(),
    note: z.string().trim().max(200).optional(),
  }),
  run: async ({ productIds, mode, amount, showPrice, note }) => {
    const actorEmail = requireAdminEmail();

    if (mode === "percent" && (amount < -50 || amount > 200)) {
      fail("Percentage adjustment must be between -50% and +200%.", {
        statusCode: 400,
      });
    }
    if (mode === "flat" && (amount < -50_000 || amount > 50_000)) {
      fail("Flat USD adjustment must be between -$50,000 and +$50,000.", {
        statusCode: 400,
      });
    }
    if (amount === 0 && showPrice === undefined) {
      fail("Enter a non-zero adjustment amount.", { statusCode: 400 });
    }

    const db = getDb();
    const targets = await db
      .select()
      .from(schema.products)
      .where(inArray(schema.products.id, productIds));

    if (!targets.length) {
      fail("No matching products found.", { statusCode: 404 });
    }

    const nowIso = new Date().toISOString();
    const updatedCount = await db.transaction(async (tx) => {
      let count = 0;
      for (const item of targets) {
        const base = item.priceUsd ?? 0;
        if (item.priceUsd == null && mode === "percent") {
          continue;
        }
        const rawNext =
          mode === "percent" ? base * (1 + amount / 100) : base + amount;
        const nextPrice = Math.max(0, Math.round(rawNext * 100) / 100);

        await tx
          .update(schema.products)
          .set({
            priceUsd: nextPrice,
            ...(showPrice !== undefined ? { showPrice } : {}),
            updatedAt: nowIso,
          })
          .where(eq(schema.products.id, item.id));

        await tx.insert(schema.priceAuditLogs).values({
          id: `pal_${crypto.randomUUID().slice(0, 10)}`,
          productId: item.id,
          productName: item.name,
          previousPriceUsd: item.priceUsd,
          newPriceUsd: nextPrice,
          changeType: "bulk",
          actorEmail,
          note:
            note ||
            (mode === "percent"
              ? `Batch ${amount > 0 ? "+" : ""}${amount}%`
              : `Batch ${amount > 0 ? "+" : ""}$${amount}`),
          createdAt: nowIso,
        });
        count++;
      }
      return count;
    });

    if (updatedCount === 0) {
      fail(
        "Selected items have no base price set for percentage adjustment. Set a base price or use flat USD mode.",
        { statusCode: 400 },
      );
    }

    return { ok: true, updatedCount };
  },
});
