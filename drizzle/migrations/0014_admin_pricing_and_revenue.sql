ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "price_usd" double precision;
--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "price_unit" text NOT NULL DEFAULT 'per MT';
--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "incoterm" text NOT NULL DEFAULT 'FOB Djibouti';
--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "moq" text;
--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "show_price" boolean NOT NULL DEFAULT false;
--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "stock_status" text NOT NULL DEFAULT 'Available';
--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "updated_at" text NOT NULL DEFAULT now();
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "export_orders" (
  "id" text PRIMARY KEY NOT NULL,
  "reference" text NOT NULL UNIQUE,
  "buyer_name" text NOT NULL,
  "buyer_country" text NOT NULL,
  "product_id" text NOT NULL,
  "product_name" text NOT NULL,
  "category_name" text NOT NULL,
  "quantity_mt" double precision NOT NULL,
  "unit_price_usd" double precision NOT NULL,
  "total_revenue_usd" double precision NOT NULL,
  "incoterm" text NOT NULL DEFAULT 'FOB Djibouti',
  "status" text NOT NULL DEFAULT 'confirmed',
  "notes" text,
  "recorded_at" text NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "price_audit_logs" (
  "id" text PRIMARY KEY NOT NULL,
  "product_id" text NOT NULL,
  "product_name" text NOT NULL,
  "previous_price_usd" double precision,
  "new_price_usd" double precision,
  "change_type" text NOT NULL,
  "actor_email" text NOT NULL,
  "note" text,
  "created_at" text NOT NULL DEFAULT now()
);
