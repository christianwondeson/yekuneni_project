import { signOut } from "@agent-native/core/client";
import { useActionMutation, useActionQuery } from "@agent-native/core/client/hooks";
import { useMemo, useState } from "react";
import { Link } from "react-router";

import { AdminCharts } from "@/components/admin/AdminCharts";
import { Eyebrow, PageLoader, StateBox } from "@/components/site/ui";
import type {
  AdminOverview,
  AdminProduct,
  BulkPriceMode,
  OrderStatus,
  StockStatus,
} from "@/lib/admin-types";

export function meta() {
  return [{ title: "Export Admin — Yekuneni Import & Export PLC" }];
}

type TabKey = "catalogue" | "revenue" | "audit";

const fmtUsd = (n: number | null | undefined) =>
  typeof n === "number"
    ? `$${n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
    : "—";

export default function AdminDashboard() {
  const { data, isLoading, isError, refetch } = useActionQuery("admin-overview", {});
  const overview = data as AdminOverview | undefined;

  const updateProduct = useActionMutation("admin-update-product");
  const bulkPrice = useActionMutation("admin-bulk-price");
  const uploadImage = useActionMutation("admin-upload-image");
  const manageRevenue = useActionMutation("admin-revenue");

  const [tab, setTab] = useState<TabKey>("catalogue");
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Batch price adjustment state
  const [bulkMode, setBulkMode] = useState<BulkPriceMode>("percent");
  const [bulkAmount, setBulkAmount] = useState("5");
  const [bulkShowPrice, setBulkShowPrice] = useState<"keep" | "show" | "hide">("keep");
  const [bulkNote, setBulkNote] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Individual edit modal state
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    origin: "",
    packaging: "",
    imageUrl: "",
    priceUsd: "",
    priceUnit: "per MT",
    incoterm: "FOB Djibouti",
    moq: "",
    showPrice: false,
    stockStatus: "Available" as StockStatus,
    isPublished: true,
    isFeatured: false,
    note: "",
  });

  // Revenue order creation form
  const [orderForm, setOrderForm] = useState({
    buyerName: "",
    buyerCountry: "",
    productId: "",
    quantityMt: "19",
    unitPriceUsd: "",
    incoterm: "FOB Djibouti",
    status: "confirmed" as OrderStatus,
    notes: "",
  });

  const filteredProducts = useMemo(() => {
    const items = overview?.products ?? [];
    const q = search.trim().toLowerCase();
    return items.filter((p) => {
      if (catFilter && p.categorySlug !== catFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.reference ?? "").toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q)
      );
    });
  }, [overview?.products, search, catFilter]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleSelectAllFiltered = () => {
    const ids = filteredProducts.map((p) => p.id);
    const allSelected = ids.length > 0 && ids.every((id) => selectedIds.includes(id));
    setSelectedIds(allSelected ? [] : ids);
  };

  const openEditor = (p: AdminProduct) => {
    setEditing(p);
    setEditForm({
      name: p.name,
      description: p.description,
      origin: p.origin ?? "",
      packaging: p.packaging ?? "",
      imageUrl: p.imageUrl ?? "",
      priceUsd: p.priceUsd != null ? String(p.priceUsd) : "",
      priceUnit: p.priceUnit || "per MT",
      incoterm: p.incoterm || "FOB Djibouti",
      moq: p.moq ?? "",
      showPrice: p.showPrice,
      stockStatus: p.stockStatus,
      isPublished: p.isPublished,
      isFeatured: p.isFeatured,
      note: "",
    });
    setFeedback(null);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const parsedPrice = editForm.priceUsd.trim()
      ? Number(editForm.priceUsd)
      : null;
    if (parsedPrice !== null && (Number.isNaN(parsedPrice) || parsedPrice < 0)) {
      setFeedback({ ok: false, msg: "Enter a valid non-negative USD price." });
      return;
    }

    updateProduct.mutate(
      {
        id: editing.id,
        name: editForm.name,
        description: editForm.description,
        origin: editForm.origin,
        packaging: editForm.packaging,
        imageUrl: editForm.imageUrl.trim() || null,
        priceUsd: parsedPrice,
        priceUnit: editForm.priceUnit,
        incoterm: editForm.incoterm,
        moq: editForm.moq.trim() || null,
        showPrice: editForm.showPrice,
        stockStatus: editForm.stockStatus,
        isPublished: editForm.isPublished,
        isFeatured: editForm.isFeatured,
        note: editForm.note.trim() || undefined,
      } as any,
      {
        onSuccess: () => {
          setEditing(null);
          setFeedback({ ok: true, msg: `Updated ${editForm.name}.` });
          refetch();
        },
        onError: (err: any) =>
          setFeedback({ ok: false, msg: err?.message || "Update failed." }),
      },
    );
  };

  const handleImageFile = (file: File | undefined) => {
    if (!file || !editing) return;
    if (file.size > 2 * 1024 * 1024) {
      setFeedback({ ok: false, msg: "Image must be 2 MB or smaller." });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? "");
      uploadImage.mutate(
        { productId: editing.id, dataUrl } as any,
        {
          onSuccess: (res: any) => {
            setEditForm((f) => ({ ...f, imageUrl: res.imageUrl }));
            setFeedback({ ok: true, msg: "Product image uploaded." });
            refetch();
          },
          onError: (err: any) =>
            setFeedback({ ok: false, msg: err?.message || "Image upload failed." }),
        },
      );
    };
    reader.readAsDataURL(file);
  };

  const handleBulkAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(bulkAmount);
    if (Number.isNaN(amount)) {
      setFeedback({ ok: false, msg: "Enter a valid numeric adjustment." });
      return;
    }
    bulkPrice.mutate(
      {
        productIds: selectedIds,
        mode: bulkMode,
        amount,
        showPrice:
          bulkShowPrice === "keep" ? undefined : bulkShowPrice === "show",
        note: bulkNote.trim() || undefined,
      } as any,
      {
        onSuccess: (res: any) => {
          setSelectedIds([]);
          setBulkNote("");
          setFeedback({
            ok: true,
            msg: `Updated pricing on ${res.updatedCount} item(s).`,
          });
          refetch();
        },
        onError: (err: any) =>
          setFeedback({ ok: false, msg: err?.message || "Batch adjustment failed." }),
      },
    );
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(orderForm.quantityMt);
    const price = Number(orderForm.unitPriceUsd);
    const productId = orderForm.productId || overview?.products[0]?.id || "";
    if (!orderForm.buyerName.trim() || !orderForm.buyerCountry.trim() || !productId || !(qty > 0) || !(price > 0)) {
      setFeedback({ ok: false, msg: "Fill in buyer, country, product, MT quantity, and USD price." });
      return;
    }
    manageRevenue.mutate(
      {
        action: "create",
        buyerName: orderForm.buyerName,
        buyerCountry: orderForm.buyerCountry,
        productId,
        quantityMt: qty,
        unitPriceUsd: price,
        incoterm: orderForm.incoterm,
        status: orderForm.status,
        notes: orderForm.notes.trim() || undefined,
      } as any,
      {
        onSuccess: () => {
          setOrderForm((f) => ({ ...f, buyerName: "", buyerCountry: "", unitPriceUsd: "", notes: "" }));
          setFeedback({ ok: true, msg: "Export revenue entry recorded." });
          refetch();
        },
        onError: (err: any) =>
          setFeedback({ ok: false, msg: err?.message || "Could not record order." }),
      },
    );
  };

  if (isLoading) {
    return (
      <div className="pt-20">
        <PageLoader label="Loading export console" />
      </div>
    );
  }

  if (isError || !overview) {
    return (
      <div className="wrap pb-16 pt-32">
        <StateBox
          title="Unable to load admin console"
          action="Retry"
          onAction={() => refetch()}
        />
      </div>
    );
  }

  const inputCls =
    "mt-1 min-h-9 w-full rounded-md border border-line bg-obsidian px-3 text-sm text-ivory outline-none transition-colors focus:border-copper";

  return (
    <div className="min-h-screen bg-obsidian pb-16 pt-24 md:pt-28">
      <div className="wrap space-y-8">
        {/* Top Console Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
          <div>
            <Eyebrow>Operations &amp; Pricing Console</Eyebrow>
            <h1 className="font-display text-3xl leading-tight md:text-4xl">
              Yekuneni Export Management
            </h1>
            <p className="meta mt-2">Signed in as {overview.adminEmail}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/products"
              className="inline-flex min-h-9 items-center rounded-md border border-line px-3.5 text-xs font-semibold text-ivory/85 transition-colors hover:border-copper hover:text-copper"
            >
              View Storefront ↗
            </Link>
            <button
              type="button"
              onClick={() => signOut()}
              className="inline-flex min-h-9 items-center rounded-md border border-copper/60 px-3.5 text-xs font-semibold text-copper transition-colors hover:bg-copper hover:text-obsidian"
            >
              Log out
            </button>
          </div>
        </div>

        {/* Feedback Banner */}
        {feedback ? (
          <div
            role="status"
            className={`flex items-center justify-between gap-3 rounded-md border px-4 py-2.5 text-sm ${
              feedback.ok
                ? "border-copper bg-copper/10 text-ivory"
                : "border-destructive bg-destructive/10 text-destructive"
            }`}
          >
            <span>{feedback.msg}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs opacity-70 hover:opacity-100"
            >
              ✕
            </button>
          </div>
        ) : null}

        {/* KPI Strip */}
        <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Confirmed Revenue", fmtUsd(overview.summary.confirmedRevenueUsd), "Confirmed, shipped & completed"],
            ["Quoted Pipeline", fmtUsd(overview.summary.quotedPipelineUsd), "Active buyer quotations"],
            ["Export Volume", `${overview.summary.totalVolumeMt.toLocaleString("en-US")} MT`, "Confirmed metric tons"],
            ["Priced Catalogue", `${overview.summary.pricedProductCount} / ${overview.summary.totalProductCount}`, "Items with base USD price"],
          ].map(([label, val, sub]) => (
            <div key={label} className="bg-forest p-5">
              <p className="meta !text-copper">{label}</p>
              <p className="font-display mt-2 text-2xl md:text-3xl">{val}</p>
              <p className="mt-1 text-xs text-sage">{sub}</p>
            </div>
          ))}
        </div>

        {/* Analytics Charts */}
        <AdminCharts
          categories={overview.categories}
          products={overview.products}
          orders={overview.orders}
        />

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-line pb-3">
          {(
            [
              ["catalogue", "Export Pricing & Catalogue"],
              ["revenue", `Revenue & Orders (${overview.orders.length})`],
              ["audit", `Price Audit Log (${overview.auditLogs.length})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`min-h-9 rounded-md px-4 text-xs font-semibold transition-colors sm:text-sm ${
                tab === key
                  ? "bg-copper text-obsidian"
                  : "border border-line bg-surface/60 text-ivory/80 hover:border-copper"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* TAB 1: CATALOGUE & BATCH PRICING */}
        {tab === "catalogue" ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products or reference..."
                className="min-h-9 min-w-[220px] flex-1 rounded-md border border-line bg-surface px-3 text-sm outline-none focus:border-copper"
              />
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="min-h-9 rounded-md border border-line bg-surface px-3 text-sm outline-none focus:border-copper"
              >
                <option value="">All categories</option>
                {overview.categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={toggleSelectAllFiltered}
                className="min-h-9 rounded-md border border-line px-3 text-xs font-semibold text-ivory/85 hover:border-copper"
              >
                {filteredProducts.length > 0 &&
                filteredProducts.every((p) => selectedIds.includes(p.id))
                  ? "Deselect All"
                  : "Select Filtered"}
              </button>
            </div>

            {/* Batch Price Adjuster */}
            {selectedIds.length > 0 ? (
              <form
                onSubmit={handleBulkAdjust}
                className="grid items-end gap-3 rounded-lg border border-copper bg-forest p-4 md:grid-cols-12"
              >
                <div className="md:col-span-3">
                  <p className="meta !text-copper">
                    Batch Price Adjust ({selectedIds.length} selected)
                  </p>
                  <div className="mt-1.5 flex gap-2">
                    <select
                      value={bulkMode}
                      onChange={(e) => setBulkMode(e.target.value as BulkPriceMode)}
                      className="min-h-9 rounded-md border border-line bg-obsidian px-2.5 text-xs text-ivory"
                    >
                      <option value="percent">% Change</option>
                      <option value="flat">Flat USD</option>
                    </select>
                    <input
                      type="number"
                      step="0.01"
                      value={bulkAmount}
                      onChange={(e) => setBulkAmount(e.target.value)}
                      placeholder={bulkMode === "percent" ? "5 or -3" : "50"}
                      className="min-h-9 w-full rounded-md border border-line bg-obsidian px-3 text-sm text-ivory"
                    />
                  </div>
                </div>
                <div className="md:col-span-3">
                  <label className="meta">Public Visibility</label>
                  <select
                    value={bulkShowPrice}
                    onChange={(e) => setBulkShowPrice(e.target.value as any)}
                    className="mt-1.5 min-h-9 w-full rounded-md border border-line bg-obsidian px-2.5 text-xs text-ivory"
                  >
                    <option value="keep">Keep existing</option>
                    <option value="show">Show price publicly</option>
                    <option value="hide">Hide (Price on request)</option>
                  </select>
                </div>
                <div className="md:col-span-4">
                  <label className="meta">Adjustment Note</label>
                  <input
                    value={bulkNote}
                    onChange={(e) => setBulkNote(e.target.value)}
                    placeholder="e.g. Q1 harvest freight update"
                    className="mt-1.5 min-h-9 w-full rounded-md border border-line bg-obsidian px-3 text-sm text-ivory"
                  />
                </div>
                <div className="md:col-span-2">
                  <button
                    type="submit"
                    disabled={bulkPrice.isPending}
                    className="min-h-9 w-full rounded-md bg-copper px-3 text-xs font-bold text-obsidian transition-colors hover:bg-ivory disabled:opacity-50"
                  >
                    {bulkPrice.isPending ? "Applying..." : "Apply Batch"}
                  </button>
                </div>
              </form>
            ) : null}

            {/* Uniform Products Table */}
            <div className="overflow-x-auto rounded-lg border border-line bg-surface/40">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-line bg-forest/70">
                  <tr className="meta">
                    <th className="w-10 px-3 py-3">
                      <span className="sr-only">Select</span>
                    </th>
                    <th className="px-3 py-3">Product</th>
                    <th className="px-3 py-3">Category</th>
                    <th className="px-3 py-3">Export Price</th>
                    <th className="px-3 py-3">Incoterm / MOQ</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredProducts.map((p) => {
                    const checked = selectedIds.includes(p.id);
                    return (
                      <tr
                        key={p.id}
                        className={`transition-colors hover:bg-forest/40 ${
                          checked ? "bg-copper/5" : ""
                        }`}
                      >
                        <td className="px-3 py-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleSelect(p.id)}
                            aria-label={`Select ${p.name}`}
                            className="size-4 accent-[hsl(29_47%_54%)]"
                          />
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.imageUrl || "/images/categories/spices.jpg"}
                              alt=""
                              className="size-10 shrink-0 rounded border border-line object-cover"
                            />
                            <div>
                              <p className="font-semibold text-ivory">{p.name}</p>
                              <p className="meta">{p.reference || p.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-xs text-ivory/80">
                          {p.categoryName}
                        </td>
                        <td className="px-3 py-3 font-mono text-xs">
                          <p className="font-semibold text-ivory">
                            {p.priceUsd != null
                              ? `${fmtUsd(p.priceUsd)} ${p.priceUnit}`
                              : "Not set"}
                          </p>
                          <p className={p.showPrice ? "text-copper" : "text-sage"}>
                            {p.showPrice ? "Public" : "Hidden (On request)"}
                          </p>
                        </td>
                        <td className="px-3 py-3 text-xs text-ivory/80">
                          <p>{p.incoterm}</p>
                          <p className="text-sage">{p.moq || "MOQ not set"}</p>
                        </td>
                        <td className="px-3 py-3 text-xs">
                          <span className="inline-block rounded border border-line px-2 py-0.5 text-ivory/85">
                            {p.stockStatus}
                          </span>
                          {!p.isPublished ? (
                            <span className="ml-1.5 text-destructive">Draft</span>
                          ) : null}
                        </td>
                        <td className="px-3 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => openEditor(p)}
                            className="rounded border border-copper/70 px-3 py-1.5 text-xs font-semibold text-copper transition-colors hover:bg-copper hover:text-obsidian"
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {/* TAB 2: REVENUE & EXPORT ORDERS */}
        {tab === "revenue" ? (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleCreateOrder}
              className="space-y-3.5 rounded-lg border border-line bg-forest p-5 lg:col-span-4"
            >
              <p className="meta !text-copper">Record Export Order / Revenue</p>
              <div>
                <label className="text-xs font-semibold">Buyer / Company</label>
                <input
                  value={orderForm.buyerName}
                  onChange={(e) => setOrderForm((f) => ({ ...f, buyerName: e.target.value }))}
                  placeholder="e.g. Al-Noor Trading LLC"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="text-xs font-semibold">Destination Country</label>
                <input
                  value={orderForm.buyerCountry}
                  onChange={(e) => setOrderForm((f) => ({ ...f, buyerCountry: e.target.value }))}
                  placeholder="e.g. UAE / Germany"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="text-xs font-semibold">Product</label>
                <select
                  value={orderForm.productId || overview.products[0]?.id || ""}
                  onChange={(e) => {
                    const prod = overview.products.find((x) => x.id === e.target.value);
                    setOrderForm((f) => ({
                      ...f,
                      productId: e.target.value,
                      unitPriceUsd:
                        prod?.priceUsd != null ? String(prod.priceUsd) : f.unitPriceUsd,
                    }));
                  }}
                  className={inputCls}
                >
                  {overview.products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold">Quantity (MT)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={orderForm.quantityMt}
                    onChange={(e) => setOrderForm((f) => ({ ...f, quantityMt: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold">Unit Price (USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={orderForm.unitPriceUsd}
                    onChange={(e) => setOrderForm((f) => ({ ...f, unitPriceUsd: e.target.value }))}
                    placeholder="2450"
                    className={inputCls}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold">Incoterm</label>
                  <input
                    value={orderForm.incoterm}
                    onChange={(e) => setOrderForm((f) => ({ ...f, incoterm: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold">Status</label>
                  <select
                    value={orderForm.status}
                    onChange={(e) => setOrderForm((f) => ({ ...f, status: e.target.value as OrderStatus }))}
                    className={inputCls}
                  >
                    <option value="quoted">Quoted</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="shipped">Shipped</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
              <div className="rounded border border-line bg-obsidian/70 px-3 py-2 font-mono text-xs">
                Total:{" "}
                <span className="font-bold text-copper">
                  {fmtUsd(
                    (Number(orderForm.quantityMt) || 0) *
                      (Number(orderForm.unitPriceUsd) || 0),
                  )}
                </span>
              </div>
              <button
                type="submit"
                disabled={manageRevenue.isPending}
                className="min-h-10 w-full rounded-md bg-copper text-sm font-bold text-obsidian transition-colors hover:bg-ivory disabled:opacity-50"
              >
                {manageRevenue.isPending ? "Saving..." : "Save Order Entry"}
              </button>
            </form>

            <div className="overflow-x-auto rounded-lg border border-line bg-surface/40 lg:col-span-8">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-line bg-forest/70">
                  <tr className="meta">
                    <th className="px-3 py-3">Buyer / Ref</th>
                    <th className="px-3 py-3">Product</th>
                    <th className="px-3 py-3">Volume</th>
                    <th className="px-3 py-3">Total USD</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {overview.orders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-sm text-sage">
                        No export revenue entries recorded yet.
                      </td>
                    </tr>
                  ) : (
                    overview.orders.map((o) => (
                      <tr key={o.id} className="hover:bg-forest/30">
                        <td className="px-3 py-3">
                          <p className="font-semibold">{o.buyerName}</p>
                          <p className="meta">
                            {o.buyerCountry} · {o.reference}
                          </p>
                        </td>
                        <td className="px-3 py-3 text-xs">
                          <p>{o.productName}</p>
                          <p className="text-sage">{o.incoterm}</p>
                        </td>
                        <td className="px-3 py-3 font-mono text-xs">
                          {o.quantityMt} MT @ {fmtUsd(o.unitPriceUsd)}
                        </td>
                        <td className="px-3 py-3 font-mono text-xs font-bold text-copper">
                          {fmtUsd(o.totalRevenueUsd)}
                        </td>
                        <td className="px-3 py-3">
                          <select
                            value={o.status}
                            onChange={(e) =>
                              manageRevenue.mutate(
                                {
                                  action: "updateStatus",
                                  id: o.id,
                                  status: e.target.value as OrderStatus,
                                } as any,
                                { onSuccess: () => refetch() },
                              )
                            }
                            className="rounded border border-line bg-obsidian px-2 py-1 text-xs text-ivory"
                          >
                            <option value="quoted">Quoted</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="shipped">Shipped</option>
                            <option value="completed">Completed</option>
                          </select>
                        </td>
                        <td className="px-3 py-3 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              manageRevenue.mutate(
                                { action: "delete", id: o.id } as any,
                                { onSuccess: () => refetch() },
                              )
                            }
                            className="text-xs text-sage hover:text-destructive"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {/* TAB 3: PRICE AUDIT LOG */}
        {tab === "audit" ? (
          <div className="overflow-x-auto rounded-lg border border-line bg-surface/40">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-line bg-forest/70">
                <tr className="meta">
                  <th className="px-3 py-3">Product</th>
                  <th className="px-3 py-3">Previous</th>
                  <th className="px-3 py-3">New</th>
                  <th className="px-3 py-3">Mode</th>
                  <th className="px-3 py-3">Note</th>
                  <th className="px-3 py-3">Updated By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {overview.auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-sm text-sage">
                      No price adjustments recorded yet.
                    </td>
                  </tr>
                ) : (
                  overview.auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-forest/30">
                      <td className="px-3 py-3 font-medium">{log.productName}</td>
                      <td className="px-3 py-3 font-mono text-xs text-sage">
                        {fmtUsd(log.previousPriceUsd)}
                      </td>
                      <td className="px-3 py-3 font-mono text-xs font-bold text-copper">
                        {fmtUsd(log.newPriceUsd)}
                      </td>
                      <td className="px-3 py-3 meta">{log.changeType}</td>
                      <td className="px-3 py-3 text-xs text-ivory/80">
                        {log.note || "—"}
                      </td>
                      <td className="px-3 py-3 text-xs text-sage">
                        {log.actorEmail}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      {/* INDIVIDUAL PRODUCT & IMAGE EDITOR MODAL */}
      {editing ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Edit ${editing.name}`}
        >
          <form
            onSubmit={handleSaveProduct}
            className="max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-xl border border-line bg-forest p-5 shadow-2xl md:p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-line pb-3">
              <div>
                <p className="meta !text-copper">{editing.categoryName}</p>
                <h2 className="font-display text-2xl">{editing.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="grid size-8 place-items-center rounded border border-line text-sage hover:text-ivory"
              >
                ✕
              </button>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold">Product Name</label>
                <input
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="text-xs font-semibold">Export Price (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  value={editForm.priceUsd}
                  onChange={(e) => setEditForm((f) => ({ ...f, priceUsd: e.target.value }))}
                  placeholder="Leave blank for quote only"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="text-xs font-semibold">Price Unit</label>
                <select
                  value={editForm.priceUnit}
                  onChange={(e) => setEditForm((f) => ({ ...f, priceUnit: e.target.value }))}
                  className={inputCls}
                >
                  <option value="per MT">per MT</option>
                  <option value="per kg">per kg</option>
                  <option value="per 60kg bag">per 60kg bag</option>
                  <option value="per 50kg bag">per 50kg bag</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold">Incoterm</label>
                <select
                  value={editForm.incoterm}
                  onChange={(e) => setEditForm((f) => ({ ...f, incoterm: e.target.value }))}
                  className={inputCls}
                >
                  <option value="FOB Djibouti">FOB Djibouti</option>
                  <option value="CIF">CIF</option>
                  <option value="CFR">CFR</option>
                  <option value="EXW Addis Ababa">EXW Addis Ababa</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold">Minimum Order (MOQ)</label>
                <input
                  value={editForm.moq}
                  onChange={(e) => setEditForm((f) => ({ ...f, moq: e.target.value }))}
                  placeholder="e.g. 19 MT (1 × 20ft FCL)"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="text-xs font-semibold">Availability</label>
                <select
                  value={editForm.stockStatus}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, stockStatus: e.target.value as StockStatus }))
                  }
                  className={inputCls}
                >
                  <option value="Available">Available</option>
                  <option value="Seasonal">Seasonal</option>
                  <option value="On Enquiry">On Enquiry</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold">Origin</label>
                <input
                  value={editForm.origin}
                  onChange={(e) => setEditForm((f) => ({ ...f, origin: e.target.value }))}
                  className={inputCls}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold">Packaging</label>
                <input
                  value={editForm.packaging}
                  onChange={(e) => setEditForm((f) => ({ ...f, packaging: e.target.value }))}
                  className={inputCls}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold">Description</label>
                <textarea
                  rows={3}
                  value={editForm.description}
                  onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
                  className={`${inputCls} py-2`}
                />
              </div>

              {/* Image Upload & Preview */}
              <div className="space-y-2 rounded-md border border-line bg-obsidian/50 p-3 sm:col-span-2">
                <label className="meta !text-copper">Product Image</label>
                <div className="flex flex-wrap items-center gap-3">
                  {editForm.imageUrl ? (
                    <img
                      src={editForm.imageUrl}
                      alt=""
                      className="size-16 rounded border border-line object-cover"
                    />
                  ) : null}
                  <div className="flex-1 space-y-2">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => handleImageFile(e.target.files?.[0])}
                      className="block w-full text-xs text-sage file:mr-3 file:rounded file:border file:border-line file:bg-surface file:px-3 file:py-1.5 file:text-xs file:text-ivory"
                    />
                    <input
                      value={editForm.imageUrl}
                      onChange={(e) => setEditForm((f) => ({ ...f, imageUrl: e.target.value }))}
                      placeholder="/images/products/... or https://..."
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-xs sm:col-span-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editForm.showPrice}
                    onChange={(e) => setEditForm((f) => ({ ...f, showPrice: e.target.checked }))}
                    className="size-4 accent-[hsl(29_47%_54%)]"
                  />
                  Show price on public storefront
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editForm.isPublished}
                    onChange={(e) => setEditForm((f) => ({ ...f, isPublished: e.target.checked }))}
                    className="size-4 accent-[hsl(29_47%_54%)]"
                  />
                  Published
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editForm.isFeatured}
                    onChange={(e) => setEditForm((f) => ({ ...f, isFeatured: e.target.checked }))}
                    className="size-4 accent-[hsl(29_47%_54%)]"
                  />
                  Featured on Home
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="min-h-9 rounded-md border border-line px-4 text-xs font-semibold text-ivory/80 hover:border-copper"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updateProduct.isPending || uploadImage.isPending}
                className="min-h-9 rounded-md bg-copper px-5 text-xs font-bold text-obsidian hover:bg-ivory disabled:opacity-50"
              >
                {updateProduct.isPending ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
