INSERT INTO "categories" ("id","slug","name","description","image_url","sort_order") VALUES
('cat5','green-coffee','Green Coffee','Ethiopian green Arabica coffee beans for export — available in Washed and Unwashed (Natural) processing.','/images/categories/ethiopian-coffee.jpg',2)
ON CONFLICT ("id") DO UPDATE SET "slug" = EXCLUDED."slug", "name" = EXCLUDED."name", "description" = EXCLUDED."description", "image_url" = EXCLUDED."image_url", "sort_order" = EXCLUDED."sort_order";
--> statement-breakpoint
UPDATE "categories" SET "sort_order" = 1 WHERE "id" = 'cat3';
--> statement-breakpoint
UPDATE "categories" SET "sort_order" = 2 WHERE "id" = 'cat5';
--> statement-breakpoint
UPDATE "categories" SET "sort_order" = 3 WHERE "id" = 'cat1';
--> statement-breakpoint
UPDATE "categories" SET "sort_order" = 4 WHERE "id" = 'cat2';
--> statement-breakpoint
INSERT INTO "products" ("id","slug","category_id","name","reference","product_type","description","image_url","origin","packaging","is_placeholder","is_published","is_featured","sort_order") VALUES
('p9','washed-green-coffee','cat5','Washed Green Coffee Beans','YKN-COF-001','Green coffee (Washed)','Ethiopian washed-process green Arabica coffee beans prepared for export. Grade, screen size, moisture and lot origin confirmed per enquiry.','/images/products/washed-green-coffee.jpg','Ethiopia','60 kg jute bags / GrainPro (to be confirmed)',false,true,true,-4),
('p10','unwashed-natural-green-coffee','cat5','Unwashed (Natural) Green Coffee Beans','YKN-COF-002','Green coffee (Unwashed / Natural)','Ethiopian sun-dried natural (unwashed) green Arabica coffee beans prepared for export. Grade, moisture and lot origin confirmed per enquiry.','/images/products/unwashed-green-coffee.jpg','Ethiopia','60 kg jute bags / GrainPro (to be confirmed)',false,true,true,-3)
ON CONFLICT ("id") DO UPDATE SET "slug" = EXCLUDED."slug", "category_id" = EXCLUDED."category_id", "name" = EXCLUDED."name", "reference" = EXCLUDED."reference", "product_type" = EXCLUDED."product_type", "description" = EXCLUDED."description", "image_url" = EXCLUDED."image_url", "origin" = EXCLUDED."origin", "packaging" = EXCLUDED."packaging", "is_placeholder" = EXCLUDED."is_placeholder", "is_published" = EXCLUDED."is_published", "is_featured" = EXCLUDED."is_featured", "sort_order" = EXCLUDED."sort_order";
--> statement-breakpoint
UPDATE "products" SET "image_url" = '/images/products/black-cumin-seed.jpg', "is_placeholder" = false, "origin" = 'Ethiopia' WHERE "id" = 'p7';
