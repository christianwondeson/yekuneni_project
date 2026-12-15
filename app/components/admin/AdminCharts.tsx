import { useMemo, useState } from "react";

import type { AdminCategory, AdminProduct, RevenueEntry } from "@/lib/admin-types";

const fmtUsd = (n: number) =>
  `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

export function AdminCharts({
  categories,
  products,
  orders,
}: {
  categories: AdminCategory[];
  products: AdminProduct[];
  orders: RevenueEntry[];
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Bar Chart Data: Revenue by Category (or Priced Products if no orders yet)
  const hasOrders = orders.length > 0;
  const barData = useMemo(() => {
    if (hasOrders) {
      return categories.map((c) => {
        const catOrders = orders.filter((o) => o.categoryName === c.name);
        const confirmed = catOrders
          .filter((o) => o.status !== "quoted")
          .reduce((s, o) => s + o.totalRevenueUsd, 0);
        const quoted = catOrders
          .filter((o) => o.status === "quoted")
          .reduce((s, o) => s + o.totalRevenueUsd, 0);
        return { label: c.name, primary: confirmed, secondary: quoted };
      });
    }

    return categories.map((c) => {
      const catProds = products.filter((p) => p.categoryId === c.id);
      const avgPrice = catProds.filter((p) => (p.priceUsd ?? 0) > 0);
      const mean = avgPrice.length
        ? avgPrice.reduce((s, p) => s + (p.priceUsd ?? 0), 0) / avgPrice.length
        : 0;
      return {
        label: c.name,
        primary: Math.round(mean),
        secondary: catProds.length,
      };
    });
  }, [categories, products, orders, hasOrders]);

  const maxBar = Math.max(
    1,
    ...barData.map((d) => (hasOrders ? d.primary + d.secondary : d.primary)),
  );

  // Line Chart Data: Chronological Revenue Trend
  const linePoints = useMemo(() => {
    const sorted = [...orders].sort(
      (a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime(),
    );
    let cumulative = 0;
    return sorted.map((o, i) => {
      cumulative += o.totalRevenueUsd;
      const d = new Date(o.recordedAt);
      const label = Number.isNaN(d.getTime())
        ? `#${i + 1}`
        : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      return {
        label,
        ref: o.reference,
        buyer: o.buyerName,
        value: o.totalRevenueUsd,
        cumulative,
      };
    });
  }, [orders]);

  const maxLine = Math.max(1, ...linePoints.map((p) => p.cumulative));
  const chartW = 460;
  const chartH = 170;
  const padX = 28;
  const padY = 18;
  const innerW = chartW - padX * 2;
  const innerH = chartH - padY * 2;

  const coords = linePoints.map((pt, i) => {
    const x =
      linePoints.length === 1
        ? padX + innerW / 2
        : padX + (i / (linePoints.length - 1)) * innerW;
    const y = padY + innerH - (pt.cumulative / maxLine) * innerH;
    return { ...pt, x, y };
  });

  const polylinePts = coords.map((c) => `${c.x},${c.y}`).join(" ");
  const areaPath =
    coords.length > 0
      ? `M ${coords[0]!.x},${padY + innerH} ` +
        coords.map((c) => `L ${c.x},${c.y}`).join(" ") +
        ` L ${coords[coords.length - 1]!.x},${padY + innerH} Z`
      : "";

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Bar Chart */}
      <div className="rounded-lg border border-line bg-forest/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="meta !text-copper">
              {hasOrders ? "Category Revenue Breakdown" : "Category Pricing Overview"}
            </p>
            <h2 className="mt-1 text-base font-bold text-ivory">
              {hasOrders ? "Confirmed vs. Quoted USD by Category" : "Average Base Price (USD / MT)"}
            </h2>
          </div>
          {hasOrders ? (
            <div className="flex items-center gap-3 text-[11px] text-sage">
              <span className="flex items-center gap-1.5">
                <span className="inline-block size-2.5 rounded-sm bg-copper" /> Confirmed
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block size-2.5 rounded-sm bg-ivory/40" /> Quoted
              </span>
            </div>
          ) : null}
        </div>

        <div className="mt-5 space-y-4">
          {barData.map((d) => {
            const pPct = Math.round((d.primary / maxBar) * 100);
            const sPct = hasOrders ? Math.round((d.secondary / maxBar) * 100) : 0;
            return (
              <div key={d.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-ivory">{d.label}</span>
                  <span className="font-mono text-ivory/85">
                    {hasOrders
                      ? fmtUsd(d.primary + d.secondary)
                      : d.primary > 0
                        ? `${fmtUsd(d.primary)} avg`
                        : `${d.secondary} items (unpriced)`}
                  </span>
                </div>
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-obsidian/80">
                  {pPct > 0 ? (
                    <div
                      className="h-full bg-copper transition-all duration-500"
                      style={{ width: `${pPct}%` }}
                    />
                  ) : null}
                  {sPct > 0 ? (
                    <div
                      className="h-full bg-ivory/40 transition-all duration-500"
                      style={{ width: `${sPct}%` }}
                    />
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Line / Area Chart */}
      <div className="rounded-lg border border-line bg-forest/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="meta !text-copper">Cumulative Revenue Trend</p>
            <h2 className="mt-1 text-base font-bold text-ivory">
              Export Revenue Trajectory (USD)
            </h2>
          </div>
          {hoveredIdx !== null && coords[hoveredIdx] ? (
            <span className="rounded border border-copper/50 bg-obsidian px-2.5 py-1 font-mono text-[11px] text-copper">
              {coords[hoveredIdx]!.buyer}: {fmtUsd(coords[hoveredIdx]!.value)} (Total{" "}
              {fmtUsd(coords[hoveredIdx]!.cumulative)})
            </span>
          ) : null}
        </div>

        {coords.length === 0 ? (
          <div className="mt-5 grid h-[170px] place-items-center rounded border border-dashed border-line bg-obsidian/40 px-4 text-center text-xs text-sage">
            Record your first export order in the Revenue &amp; Orders tab to plot the revenue trend line.
          </div>
        ) : (
          <div className="mt-4">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="h-[170px] w-full overflow-visible"
              role="img"
              aria-label="Export revenue line chart"
            >
              <defs>
                <linearGradient id="revArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(29 47% 54%)" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="hsl(29 47% 54%)" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[0.25, 0.5, 0.75, 1].map((frac) => {
                const y = padY + innerH * (1 - frac);
                return (
                  <g key={frac}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={chartW - padX}
                      y2={y}
                      stroke="rgba(242,236,224,0.1)"
                      strokeDasharray="3 4"
                    />
                    <text
                      x={padX - 6}
                      y={y + 3}
                      textAnchor="end"
                      fill="rgba(154,167,156,0.75)"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      {Math.round((maxLine * frac) / 1000)}k
                    </text>
                  </g>
                );
              })}

              <path d={areaPath} fill="url(#revArea)" />
              {coords.length > 1 ? (
                <polyline
                  fill="none"
                  stroke="hsl(29 47% 54%)"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={polylinePts}
                />
              ) : null}

              {coords.map((c, idx) => (
                <g
                  key={c.ref}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={hoveredIdx === idx ? 5.5 : 3.8}
                    fill="hsl(29 47% 54%)"
                    stroke="#0b1210"
                    strokeWidth="2"
                  />
                  <text
                    x={c.x}
                    y={chartH - 2}
                    textAnchor="middle"
                    fill="rgba(154,167,156,0.85)"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {c.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
