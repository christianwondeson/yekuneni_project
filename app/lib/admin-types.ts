export type StockStatus = "Available" | "Seasonal" | "On Enquiry";
export type OrderStatus = "quoted" | "confirmed" | "shipped" | "completed";
export type BulkPriceMode = "percent" | "flat";

export interface AdminCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string | null;
  sortOrder: number;
}

export interface AdminProduct {
  id: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  name: string;
  reference: string | null;
  productType: string | null;
  description: string;
  imageUrl: string | null;
  origin: string | null;
  packaging: string | null;
  isPlaceholder: boolean;
  isPublished: boolean;
  isFeatured: boolean;
  sortOrder: number;
  priceUsd: number | null;
  priceUnit: string;
  incoterm: string;
  moq: string | null;
  showPrice: boolean;
  stockStatus: StockStatus;
  updatedAt: string;
}

export interface RevenueEntry {
  id: string;
  reference: string;
  buyerName: string;
  buyerCountry: string;
  productId: string;
  productName: string;
  categoryName: string;
  quantityMt: number;
  unitPriceUsd: number;
  totalRevenueUsd: number;
  incoterm: string;
  status: OrderStatus;
  notes: string | null;
  recordedAt: string;
}

export interface PriceAuditLog {
  id: string;
  productId: string;
  productName: string;
  previousPriceUsd: number | null;
  newPriceUsd: number | null;
  changeType: "individual" | "bulk";
  actorEmail: string;
  note: string | null;
  createdAt: string;
}

export interface AdminSummary {
  confirmedRevenueUsd: number;
  quotedPipelineUsd: number;
  totalVolumeMt: number;
  pricedProductCount: number;
  totalProductCount: number;
}

export interface AdminOverview {
  adminEmail: string;
  summary: AdminSummary;
  categories: AdminCategory[];
  products: AdminProduct[];
  orders: RevenueEntry[];
  auditLogs: PriceAuditLog[];
}
