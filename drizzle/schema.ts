import { sql } from "drizzle-orm";
import { boolean, doublePrecision, integer, pgTable, text } from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  imageUrl: text("image_url"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const products = pgTable("products", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  categoryId: text("category_id").notNull(),
  name: text("name").notNull(),
  reference: text("reference"),
  productType: text("product_type"),
  description: text("description").notNull().default(""),
  imageUrl: text("image_url"),
  origin: text("origin"),
  manufacturer: text("manufacturer"),
  packaging: text("packaging"),
  isPlaceholder: boolean("is_placeholder").notNull().default(true),
  isPublished: boolean("is_published").notNull().default(true),
  isFeatured: boolean("is_featured").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  priceUsd: doublePrecision("price_usd"),
  priceUnit: text("price_unit").notNull().default("per MT"),
  incoterm: text("incoterm").notNull().default("FOB Djibouti"),
  moq: text("moq"),
  showPrice: boolean("show_price").notNull().default(false),
  stockStatus: text("stock_status").notNull().default("Available"),
  updatedAt: text("updated_at").notNull().default(sql`now()`),
});

export const exportOrders = pgTable("export_orders", {
  id: text("id").primaryKey(),
  reference: text("reference").notNull().unique(),
  buyerName: text("buyer_name").notNull(),
  buyerCountry: text("buyer_country").notNull(),
  productId: text("product_id").notNull(),
  productName: text("product_name").notNull(),
  categoryName: text("category_name").notNull(),
  quantityMt: doublePrecision("quantity_mt").notNull(),
  unitPriceUsd: doublePrecision("unit_price_usd").notNull(),
  totalRevenueUsd: doublePrecision("total_revenue_usd").notNull(),
  incoterm: text("incoterm").notNull().default("FOB Djibouti"),
  status: text("status").notNull().default("confirmed"),
  notes: text("notes"),
  recordedAt: text("recorded_at").notNull().default(sql`now()`),
});

export const priceAuditLogs = pgTable("price_audit_logs", {
  id: text("id").primaryKey(),
  productId: text("product_id").notNull(),
  productName: text("product_name").notNull(),
  previousPriceUsd: doublePrecision("previous_price_usd"),
  newPriceUsd: doublePrecision("new_price_usd"),
  changeType: text("change_type").notNull(),
  actorEmail: text("actor_email").notNull(),
  note: text("note"),
  createdAt: text("created_at").notNull().default(sql`now()`),
});

export const productSpecs = pgTable("product_specs", {
  id: text("id").primaryKey(),
  productId: text("product_id").notNull(),
  label: text("label").notNull(),
  value: text("value").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const inquiries = pgTable("inquiries", {
  id: text("id").primaryKey(),
  fullName: text("full_name").notNull(),
  company: text("company").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  country: text("country").notNull(),
  enquiryType: text("enquiry_type").notNull().default("product"),
  category: text("category"),
  productName: text("product_name"),
  quantity: text("quantity"),
  specifications: text("specifications"),
  message: text("message"),
  attachmentName: text("attachment_name"),
  status: text("status").notNull().default("new"),
  createdAt: text("created_at").notNull().default(sql`now()`),
});
