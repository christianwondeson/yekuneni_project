DELETE FROM "product_specs" WHERE "product_id" IN ('p3', 'p4');
--> statement-breakpoint
DELETE FROM "products" WHERE "id" IN ('p3', 'p4') OR "slug" IN ('red-lentils', 'chickpeas');
