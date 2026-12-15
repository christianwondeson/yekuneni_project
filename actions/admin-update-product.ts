import { defineAction, fail } from "@agent-native/core/action";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";
import { requireAdminEmail } from "../server/lib/admin-auth.js";

const imageSchema = z
  .string()
  .trim()
  .max(3_000_000)
  .refine(
    (v) =>
      v === "" ||
      v.startsWith("/images/") ||
      v.startsWith("https://") ||
      v.startsWith("data:image/"),
    "Image must be a local /images/ path, HTTPS URL, or uploaded image.",
  );

export default defineAction({
  description: "Update an individual product's export pricing, MOQ, incoterm, image, availability, and details.",
  schema: z.object({
    id: z.string().min(1),
    name: z.string().trim().min(2).max(160).optional(),
    description: z.string().trim().min(4).max(2000).optional(),
    origin: z.string().trim().max(160).optional(),
    packaging: z.string().trim().max(240).optional(),
    imageUrl: imageSchema.nullable().optional(),
    priceUsd: z.number().min(0).max(1_000_000).nullable().optional(),
    priceUnit: z.string().trim().min(1).max(40).optional(),
    incoterm: z.string().trim().min(2).max(40).optional(),
    moq: z.string().trim().max(120).nullable().optional(),
    showPrice: z.boolean().optional(),
    stockStatus: z.enum(["Available", "Seasonal", "On Enquiry"]).optional(),
    isPublished: z.boolean().optional(),
    isFeatured: z.boolean().optional(),
    note: z.string().trim().max(200).optional(),
  }),
  run: async ({ id, note, imageUrl, ...patch }) => {
    const actorEmail = requireAdminEmail();
    const db = getDb();

    const [existing] = await db
      .select()
      .from(schema.products)
      .where(eq(schema.products.id, id));
    if (!existing) fail("Product not found.", { statusCode: 404 });

    const nextImageUrl =
      imageUrl === undefined ? existing.imageUrl : imageUrl || null;
    const nowIso = new Date().toISOString();

    const [updated] = await db.transaction(async (tx) => {
      const rows = await tx
        .update(schema.products)
        .set({
          ...patch,
          imageUrl: nextImageUrl,
          isPlaceholder: nextImageUrl ? false : existing.isPlaceholder,
          updatedAt: nowIso,
        })
        .where(eq(schema.products.id, id))
        .returning();

      if (
        patch.priceUsd !== undefined &&
        patch.priceUsd !== existing.priceUsd
      ) {
        await tx.insert(schema.priceAuditLogs).values({
          id: `pal_${crypto.randomUUID().slice(0, 10)}`,
          productId: existing.id,
          productName: patch.name ?? existing.name,
          previousPriceUsd: existing.priceUsd,
          newPriceUsd: patch.priceUsd,
          changeType: "individual",
          actorEmail,
          note: note ?? "Individual price update",
          createdAt: nowIso,
        });
      }

      return rows;
    });

    return updated;
  },
});
