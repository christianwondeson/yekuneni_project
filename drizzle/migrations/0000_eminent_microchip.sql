CREATE TABLE "categories" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"image_url" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "inquiries" (
	"id" text PRIMARY KEY NOT NULL,
	"full_name" text NOT NULL,
	"company" text NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"country" text NOT NULL,
	"enquiry_type" text DEFAULT 'product' NOT NULL,
	"category" text,
	"product_name" text,
	"quantity" text,
	"specifications" text,
	"message" text,
	"attachment_name" text,
	"status" text DEFAULT 'new' NOT NULL,
	"created_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product_specs" (
	"id" text PRIMARY KEY NOT NULL,
	"product_id" text NOT NULL,
	"label" text NOT NULL,
	"value" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"category_id" text NOT NULL,
	"name" text NOT NULL,
	"reference" text,
	"product_type" text,
	"description" text DEFAULT '' NOT NULL,
	"image_url" text,
	"origin" text,
	"manufacturer" text,
	"packaging" text,
	"is_placeholder" boolean DEFAULT true NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"is_featured" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "products_slug_unique" UNIQUE("slug")
);

--> statement-breakpoint
INSERT INTO "categories" ("id","slug","name","description","sort_order") VALUES
('cat1','category-01','CATEGORY 01','Editable category description. Replace with verified category information.',1),
('cat2','category-02','CATEGORY 02','Editable category description. Replace with verified category information.',2),
('cat3','category-03','CATEGORY 03','Editable category description. Replace with verified category information.',3),
('cat4','category-04','CATEGORY 04','Editable category description. Replace with verified category information.',4);
--> statement-breakpoint
INSERT INTO "products" ("id","slug","category_id","name","reference","description","is_placeholder","is_featured","sort_order") VALUES
('p1','product-01','cat1','[PRODUCT NAME] 01','REF-001','Editable product description. Replace with verified product information.',true,true,1),
('p2','product-02','cat1','[PRODUCT NAME] 02','REF-002','Editable product description. Replace with verified product information.',true,true,2),
('p3','product-03','cat2','[PRODUCT NAME] 03','REF-003','Editable product description. Replace with verified product information.',true,true,3),
('p4','product-04','cat2','[PRODUCT NAME] 04','REF-004','Editable product description. Replace with verified product information.',true,true,4),
('p5','product-05','cat3','[PRODUCT NAME] 05','REF-005','Editable product description. Replace with verified product information.',true,true,5),
('p6','product-06','cat4','[PRODUCT NAME] 06','REF-006','Editable product description. Replace with verified product information.',true,true,6);
