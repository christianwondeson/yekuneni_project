UPDATE "categories" SET "sort_order" = 1 WHERE "id" = 'cat3';
--> statement-breakpoint
UPDATE "categories" SET "sort_order" = 2 WHERE "id" = 'cat1';
--> statement-breakpoint
UPDATE "categories" SET "sort_order" = 3 WHERE "id" = 'cat2';
--> statement-breakpoint
UPDATE "products" SET "sort_order" = -2 WHERE "id" = 'p7';
--> statement-breakpoint
UPDATE "products" SET "sort_order" = -1 WHERE "id" = 'p8';
