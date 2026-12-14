import { defineAction } from "@agent-native/core/action";
import { asc } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description: "List product categories in display order.",
  schema: z.object({}),
  http: { method: "GET" },
  requiresAuth: false,
  readOnly: true,
  run: async () => {
    return getDb()
      .select()
      .from(schema.categories)
      .orderBy(asc(schema.categories.sortOrder));
  },
});
