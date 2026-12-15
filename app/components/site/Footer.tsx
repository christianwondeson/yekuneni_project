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
      <div className="wrap grid gap-6 py-8 md:grid-cols-12 md:gap-8 md:py-12">
        <div className="md:col-span-5">
          <Wordmark size="footer" />
          <p className="font-display mt-3.5 max-w-sm text-xl leading-snug md:text-2xl">{t("footer.statement")}</p>
          <p className="mt-2.5 max-w-sm text-xs text-sage md:text-sm">{t("footer.sub")}</p>
        </div>
        <div className="md:col-span-2">
          <p className="meta mb-3 !text-copper">{t("footer.explore")}</p>
          <Link className="block py-1 text-xs text-ivory/85 transition-colors hover:text-copper md:text-sm" to="/products">{t("nav.products")}</Link>
          <Link className="block py-1 text-xs text-ivory/85 transition-colors hover:text-copper md:text-sm" to="/products">{t("nav.categories")}</Link>
          <Link className="block py-1 text-xs text-ivory/85 transition-colors hover:text-copper md:text-sm" to="/about">{t("nav.about")}</Link>
          <Link className="block py-1 text-xs text-ivory/85 transition-colors hover:text-copper md:text-sm" to="/process">{t("nav.process")}</Link>
          <Link className="block py-1 text-xs text-ivory/85 transition-colors hover:text-copper md:text-sm" to="/quality">{t("nav.quality")}</Link>
          <Link className="block py-1 text-xs text-ivory/85 transition-colors hover:text-copper md:text-sm" to="/faq">{t("nav.faq")}</Link>
          <Link className="block py-1 text-xs text-ivory/85 transition-colors hover:text-copper md:text-sm" to="/contact">{t("nav.contact")}</Link>
        </div>
        <div className="md:col-span-5">
          <p className="meta mb-3 !text-copper">{t("nav.contact")}</p>
          <dl className="space-y-1.5 text-xs text-ivory/85 md:text-sm">
            <div><dt className="meta">{t("footer.email")}</dt><dd><a href={`mailto:${CONTACT.email}`} className="transition-colors hover:text-copper">{CONTACT.email}</a></dd></div>
            <div><dt className="meta">{t("footer.phone")}</dt><dd><a href="tel:+251911259775" className="transition-colors hover:text-copper">{CONTACT.phone}</a></dd></div>
            <div><dt className="meta">{t("contact.whatsapp")}</dt><dd><a href={CONTACT.whatsappUrl} target="_blank" rel="noreferrer" className="transition-colors hover:text-copper">{CONTACT.whatsapp}</a></dd></div>
            <div><dt className="meta">{t("footer.office")}</dt><dd>{CONTACT.address || TBC}</dd></div>
          </dl>
          <div className="meta mt-5 flex gap-4">
            <a href={CONTACT.whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded border border-copper/60 px-3 py-1.5 !text-copper transition-colors hover:bg-copper hover:!text-obsidian">
              WhatsApp ↗
            </a>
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
            <span aria-hidden>·</span>
            <Link to="/admin" className="transition-colors hover:text-copper">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
