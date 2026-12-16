import { Link } from "react-router";

import { useT } from "@/lib/i18n";
import { Photo } from "./Photo";

export type ProductRow = {
  id: string; slug: string; name: string; reference: string | null; description: string;
  imageUrl: string | null; categoryName: string; categorySlug: string; isPlaceholder: boolean;
  priceUsd?: number | null; priceUnit?: string | null; incoterm?: string | null; showPrice?: boolean;
};

export function ProductCard({ p, index = 0, ratio = "aspect-[4/5]" }: { p: ProductRow; index?: number; ratio?: string }) {
  const { t, trProd } = useT();
  const item = trProd(p);
  const hasPublicPrice = Boolean(item.showPrice && typeof item.priceUsd === "number" && item.priceUsd > 0);
  return (
    <Link
      to={`/products/${item.slug}`}
      style={{ "--stagger": `${(index % 6) * 65}ms` } as React.CSSProperties}
      className="pcard reveal group block rounded-lg border border-line bg-surface/60 p-3"
    >
      <div className="mask-reveal overflow-hidden rounded-md">
        <Photo src={item.imageUrl} seed={index} alt={item.name} className={ratio} imgClassName="" label={item.isPlaceholder ? "Replace photo" : undefined} />
      </div>
      <div className="px-2 pb-2.5 pt-4">
        <div className="flex items-center justify-between gap-3">
          <span className="meta">{item.categoryName}</span>
          {item.reference ? <span className="meta">{item.reference}</span> : null}
        </div>
        <div className="mt-2.5 flex items-start justify-between gap-3">
          <h3 className="ptitle text-lg font-bold leading-snug sm:text-xl">{item.name}</h3>
          <span className="parrow grid size-8 shrink-0 place-items-center rounded-full border border-copper text-xs text-copper" aria-hidden>↗</span>
        </div>
        <p className="mt-1.5 line-clamp-2 text-sm text-ivory/75">{item.description}</p>
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-2.5">
          <span className="font-mono text-xs font-medium text-ivory/90">
            {hasPublicPrice
              ? `$${item.priceUsd!.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${item.priceUnit || "per MT"}`
              : t("prod.priceOnRequest")}
          </span>
          <span className="text-xs font-semibold text-copper">{t("cta.viewProduct")}</span>
        </div>
      </div>
    </Link>
  );
}
