import { Link } from "react-router";

import { useT } from "@/lib/i18n";
import { Photo } from "./Photo";

export type ProductRow = {
  id: string; slug: string; name: string; reference: string | null; description: string;
  imageUrl: string | null; categoryName: string; categorySlug: string; isPlaceholder: boolean;
};

export function ProductCard({ p, index = 0, ratio = "aspect-[4/5]" }: { p: ProductRow; index?: number; ratio?: string }) {
  const { t, trProd } = useT();
  const item = trProd(p);
  return (
    <Link to={`/products/${item.slug}`} className="pcard group block rounded-lg border border-line bg-surface/60 p-3">
      <div className="mask-reveal overflow-hidden rounded-md">
        <Photo src={item.imageUrl} seed={index} alt={item.name} className={ratio} imgClassName="" label={item.isPlaceholder ? "Replace photo" : undefined} />
      </div>
      <div className="px-2 pb-3 pt-5">
        <div className="flex items-center justify-between gap-4">
          <span className="meta">{item.categoryName}</span>
          {item.reference ? <span className="meta">{item.reference}</span> : null}
        </div>
        <div className="mt-3 flex items-start justify-between gap-4">
          <h3 className="ptitle text-[22px] font-bold leading-snug">{item.name}</h3>
          <span className="parrow grid size-9 shrink-0 place-items-center rounded-full border border-copper text-copper" aria-hidden>↗</span>
        </div>
        <p className="mt-2 line-clamp-2 text-[15px] text-ivory/75">{item.description}</p>
        <span className="mt-4 inline-block text-sm font-semibold text-copper">{t("cta.viewProduct")}</span>
      </div>
    </Link>
  );
}
