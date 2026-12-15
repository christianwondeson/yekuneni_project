import { defineAction, fail } from "@agent-native/core/action";
import { eq } from "drizzle-orm";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";
import { requireAdminEmail } from "../server/lib/admin-auth.js";

const MAX_BYTES = 2 * 1024 * 1024;
const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export default defineAction({
  description: "Upload and assign a product image (PNG, JPG, or WEBP up to 2 MB).",
  schema: z.object({
    productId: z.string().min(1),
    dataUrl: z.string().min(20).max(3_200_000),
  }),
  run: async ({ productId, dataUrl }) => {
    requireAdminEmail();

    const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(
      dataUrl.trim(),
    );
    if (!match) {
      fail("Upload a valid JPG, PNG, or WEBP image.", { statusCode: 400 });
    }

    const mime = match[1]!;
    const ext = MIME_TO_EXT[mime] ?? "jpg";
    const buffer = Buffer.from(match[2]!, "base64");
    if (buffer.byteLength > MAX_BYTES) {
      fail("Image must be 2 MB or smaller.", { statusCode: 400 });
    }

    const db = getDb();
    const [prod] = await db
      .select()
      .from(schema.products)
      .where(eq(schema.products.id, productId));
    if (!prod) fail("Product not found.", { statusCode: 404 });

    let finalUrl = dataUrl.trim();
    try {
      const uploadDir = path.join(
        process.cwd(),
        "public",
        "images",
        "products",
        "uploads",
      );
      await mkdir(uploadDir, { recursive: true });
      const fileName = `${prod.slug}-${Date.now()}.${ext}`;
      await writeFile(path.join(uploadDir, fileName), buffer);
      finalUrl = `/images/products/uploads/${fileName}`;
    } catch {
      // Read-only serverless filesystems (e.g. Vercel) fall back to storing the validated data URI.
    }

    const [updated] = await db
      .update(schema.products)
      .set({
        imageUrl: finalUrl,
        isPlaceholder: false,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(schema.products.id, productId))
      .returning();

    return { imageUrl: updated?.imageUrl ?? finalUrl };
  },
});
