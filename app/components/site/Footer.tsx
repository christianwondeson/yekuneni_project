import { Link } from "react-router";

import { useT } from "@/lib/i18n";
import { CONTACT } from "@/lib/site";
import { Wordmark } from "./Wordmark";

const TBC = "[TO BE CONFIRMED]";

export function Footer() {
  const { t } = useT();
  const col = "meta mb-5 !text-copper";
  const a = "block py-1.5 text-sm text-ivory/85 transition-colors hover:text-copper";
  return (
    <footer className="border-t border-line bg-forest">
      <div className="wrap grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Wordmark size="footer" />
          <p className="font-display mt-6 max-w-sm text-3xl leading-tight">{t("footer.statement")}</p>
          <p className="mt-4 max-w-sm text-sm text-sage">Editable company statement — replace with the confirmed company description.</p>
        </div>
        <div className="md:col-span-2">
          <p className={col}>{t("footer.explore")}</p>
          <Link className={a} to="/products">{t("nav.products")}</Link>
          <Link className={a} to="/products">{t("nav.categories")}</Link>
          <Link className={a} to="/about">{t("nav.about")}</Link>
          <Link className={a} to="/process">{t("nav.process")}</Link>
          <Link className={a} to="/quality">{t("nav.quality")}</Link>
          <Link className={a} to="/faq">{t("nav.faq")}</Link>
          <Link className={a} to="/contact">{t("nav.contact")}</Link>
        </div>
        <div className="md:col-span-5">
          <p className={col}>{t("nav.contact")}</p>
          <dl className="space-y-2 text-sm text-ivory/85">
            <div><dt className="meta">{t("footer.email")}</dt><dd>{CONTACT.email || TBC}</dd></div>
            <div><dt className="meta">{t("footer.phone")}</dt><dd>{CONTACT.phone || TBC}</dd></div>
            <div><dt className="meta">{t("footer.office")}</dt><dd>{CONTACT.address || TBC}</dd></div>
          </dl>
          <div className="meta mt-6 flex gap-5">
            <span>LinkedIn</span><span>Telegram</span><span>Facebook</span>
          </div>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="wrap meta flex flex-wrap justify-between gap-3 py-5">
          <span>© {new Date().getFullYear()} Yekuneni Import and Export PLC</span>
          <div className="flex items-center gap-3">
            <Link to="/privacy" className="transition-colors hover:text-copper">{t("footer.privacy")}</Link>
            <span aria-hidden>·</span>
            <Link to="/terms" className="transition-colors hover:text-copper">{t("footer.terms")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
