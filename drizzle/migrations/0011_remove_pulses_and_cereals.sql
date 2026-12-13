DELETE FROM "product_specs" WHERE "product_id" IN (SELECT "id" FROM "products" WHERE "category_id" = 'cat2');
--> statement-breakpoint
DELETE FROM "products" WHERE "category_id" = 'cat2';
--> statement-breakpoint
DELETE FROM "categories" WHERE "id" = 'cat2' OR "slug" = 'pulses-and-cereals';
