import { sql } from "drizzle-orm";
import { boolean, integer, pgTable, text } from "drizzle-orm/pg-core";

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
