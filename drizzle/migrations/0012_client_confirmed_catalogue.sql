DELETE FROM "products" WHERE "slug" IN ('sesame-seed', 'niger-seed', 'spice-blend');
--> statement-breakpoint
DELETE FROM "categories" WHERE "slug" = 'oil-seeds';
--> statement-breakpoint
UPDATE "categories"
SET "name" = 'Spices',
    "description" = 'Our Ethiopian spice collection — turmeric, ginger, cardamom (korarima), thyme, black cumin, fenugreek, and coriander sourced to international buyers'' requirements.',
    "sort_order" = 1
WHERE "slug" = 'spices';
--> statement-breakpoint
UPDATE "categories"
SET "name" = 'Ethiopian Coffee',
    "description" = 'Premium Ethiopian green coffee beans — offering both Washed and Natural coffee from renowned origins such as Yirgacheffe, Sidama, Guji, and Limu.',
    "sort_order" = 2
WHERE "slug" = 'green-coffee';
--> statement-breakpoint
INSERT INTO "categories" ("id","slug","name","description","image_url","sort_order") VALUES
('cat6','beans-and-pulses','Beans & Pulses','Ethiopian agricultural beans and pulses — red kidney beans, white beans, light speckled beans, mung beans, and other varieties cleaned, graded, and packed for export.',NULL,3)
ON CONFLICT ("id") DO UPDATE SET
  "slug" = EXCLUDED."slug",
  "name" = EXCLUDED."name",
  "description" = EXCLUDED."description",
  "image_url" = EXCLUDED."image_url",
  "sort_order" = EXCLUDED."sort_order";
--> statement-breakpoint
UPDATE "products"
SET "name" = 'Black Cumin (Tikur Azmud)',
    "description" = 'A traditional Ethiopian spice known for its distinctive aroma and use in seasoning and food preparation.',
    "origin" = 'Ethiopia',
    "is_featured" = true,
    "sort_order" = 5
WHERE "slug" = 'black-cumin-seed';
--> statement-breakpoint
UPDATE "products"
SET "name" = 'Ginger',
    "description" = 'Aromatic Ethiopian ginger, valued for its distinctive flavor and wide applications in food and beverage industries.',
    "origin" = 'Ethiopia',
    "is_featured" = true,
    "sort_order" = 2
WHERE "slug" = 'dry-ginger';
--> statement-breakpoint
UPDATE "products"
SET "description" = 'Premium Ethiopian washed green coffee beans from origins including Yirgacheffe, Sidama, Guji, and Limu. Supplied according to international buyers'' requirements.',
    "origin" = 'Ethiopia (Yirgacheffe, Sidama, Guji, Limu)',
    "is_featured" = true,
    "sort_order" = 8
WHERE "slug" = 'washed-green-coffee';
--> statement-breakpoint
UPDATE "products"
SET "name" = 'Natural (Unwashed) Green Coffee Beans',
    "description" = 'Premium Ethiopian sun-dried natural green coffee beans from origins including Yirgacheffe, Sidama, Guji, and Limu. Supplied according to international buyers'' requirements.',
    "origin" = 'Ethiopia (Yirgacheffe, Sidama, Guji, Limu)',
    "is_featured" = true,
    "sort_order" = 9
WHERE "slug" = 'unwashed-natural-green-coffee';
--> statement-breakpoint
INSERT INTO "products" ("id","slug","category_id","name","reference","product_type","description","image_url","origin","is_placeholder","is_published","is_featured","sort_order") VALUES
('p11','turmeric','cat3','Turmeric','YKN-SPC-001','Spice (Fingers & Bulbs)','Ethiopian turmeric, available in fingers and bulbs, known for its distinctive golden color and characteristic aroma.',NULL,'Ethiopia',true,true,true,1),
('p12','cardamom-korarima','cat3','Cardamom (Korarima)','YKN-SPC-003','Spice (Korarima)','Ethiopian Korarima, also known as Ethiopian false cardamom, is a traditional spice appreciated for its unique fragrance and flavor.',NULL,'Ethiopia',true,true,false,3),
('p13','thyme','cat3','Thyme','YKN-SPC-004','Spice (Dried)','Dried Ethiopian thyme, valued for its pleasant aroma and culinary applications.',NULL,'Ethiopia',true,true,false,4),
('p14','fenugreek-abish','cat3','Fenugreek (Abish)','YKN-SPC-006','Spice (Seed)','An important Ethiopian spice with a characteristic aroma and slightly bitter flavor, widely used in traditional cooking and spice blends.',NULL,'Ethiopia',true,true,false,6),
('p15','coriander','cat3','Coriander','YKN-SPC-007','Spice (Seed)','Ethiopian coriander seeds, appreciated for their aromatic qualities and applications in seasoning and food processing.',NULL,'Ethiopia',true,true,false,7),
('p16','red-kidney-beans','cat6','Red Kidney Beans','YKN-PLS-001','Bean / Pulse','Ethiopian red kidney beans are valued for their attractive red color, rich texture, and versatility in various food preparations.',NULL,'Ethiopia',true,true,true,10),
('p17','white-beans','cat6','White Beans','YKN-PLS-002','Bean / Pulse','White beans widely used in food processing, canning, cooking, and international food markets. Supplied to buyers'' specifications.',NULL,'Ethiopia',true,true,false,11),
('p18','light-speckled-beans','cat6','Light Speckled Beans','YKN-PLS-003','Bean / Pulse','Light speckled beans recognized by their distinctive appearance and suitable for various culinary and food-processing applications.',NULL,'Ethiopia',true,true,false,12),
('p19','mung-beans','cat6','Mung Beans','YKN-PLS-004','Bean / Pulse','Mung beans popular in international markets for their nutritional value and versatility in cooking, food processing, and sprout production.',NULL,'Ethiopia',true,true,true,13),
('p20','other-beans-and-pulses','cat6','Other Beans & Pulses','YKN-PLS-005','Bean / Pulse','Additional Ethiopian beans and pulses available upon inquiry, subject to availability and customer specifications.',NULL,'Ethiopia',true,true,false,14)
ON CONFLICT ("id") DO UPDATE SET
  "slug" = EXCLUDED."slug",
  "category_id" = EXCLUDED."category_id",
  "name" = EXCLUDED."name",
  "reference" = EXCLUDED."reference",
  "product_type" = EXCLUDED."product_type",
  "description" = EXCLUDED."description",
  "origin" = EXCLUDED."origin",
  "is_placeholder" = EXCLUDED."is_placeholder",
  "is_published" = EXCLUDED."is_published",
  "is_featured" = EXCLUDED."is_featured",
  "sort_order" = EXCLUDED."sort_order";
