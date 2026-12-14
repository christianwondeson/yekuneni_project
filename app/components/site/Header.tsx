import { useActionQuery } from "@agent-native/core/client/hooks";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";

import { useT, LANGS } from "@/lib/i18n";
import { NAV } from "@/lib/site";
import { useSiteTheme, type SiteTheme } from "@/lib/theme";
import { Wordmark } from "./Wordmark";

export function LangSwitch() {
  const { lang, setLang, t } = useT();
  return (
    <div role="group" aria-label={t("common.lang")} className="flex items-center rounded-md border border-line p-0.5">
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          onClick={() => setLang(l.code)}
          aria-pressed={lang === l.code}
          title={l.label}
          className={`min-h-8 min-w-9 rounded px-2 text-xs font-semibold transition-colors duration-200 ${
            lang === l.code ? "bg-copper text-obsidian" : "text-sage hover:text-ivory"
          }`}
        >
          {l.short}
        </button>
      ))}
    </div>
  );
}

export function ThemeToggle({ theme, onToggle, className = "" }: { theme: SiteTheme; onToggle: () => void; className?: string }) {
  const next = theme === "dark" ? "light" : "dark";
  const label = `Switch to ${next} mode`;
  return (
    <button type="button" onClick={onToggle} aria-label={label} title={label} className={`size-9 place-items-center rounded-md border border-line text-ivory transition-colors hover:border-copper hover:text-copper ${className}`}>
      {theme === "dark" ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /></svg>
      )}
    </button>
  );
}

export function Header() {
  const { t, trCat } = useT();
  const { theme, setTheme } = useSiteTheme();
  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { data: cats } = useActionQuery("list-categories", {});

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const link = ({ isActive }: { isActive: boolean }) =>
    `relative py-1.5 text-[13px] font-medium transition-colors duration-200 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-copper after:transition-transform after:duration-300 ${
      isActive ? "text-ivory after:scale-x-100" : "text-ivory/80 hover:text-ivory after:scale-x-0 hover:after:scale-x-100"
    }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled || open ? "border-b border-line bg-obsidian/95 py-2.5 backdrop-blur" : "bg-gradient-to-b from-obsidian/80 to-transparent py-3.5"
      }`}
    >
      <div className="wrap flex items-center justify-between gap-4">
        <Link to="/" aria-label="Home"><Wordmark /></Link>
        <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
          {NAV.map((n) =>
            "dropdown" in n ? (
              <div key={n.key} className="group relative">
                <button type="button" className="py-1.5 text-[13px] font-medium text-ivory/80 transition-colors hover:text-ivory group-focus-within:text-ivory" aria-haspopup="true">
                  {t(n.key)} <span aria-hidden className="text-copper">▾</span>
                </button>
                <div className="invisible absolute left-1/2 top-full w-64 -translate-x-1/2 translate-y-2 rounded-lg border border-line bg-surface p-2 opacity-0 shadow-2xl transition-all duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  {(cats ?? []).map((c: any) => (
                    <Link key={c.id} to={`/categories/${c.slug}`} className="meta block rounded px-3 py-2.5 !text-ivory transition-colors hover:bg-forest">
                      {trCat(c).name}
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <NavLink key={n.key} to={n.to} end={n.to === "/"} className={link}>{t(n.key)}</NavLink>
            ),
          )}
        </nav>
        <div className="flex items-center gap-2.5">
          <div className="hidden md:block"><LangSwitch /></div>
          <ThemeToggle theme={theme} onToggle={toggleTheme} className="hidden md:grid" />
          <Link to="/contact" className="inline-flex min-h-9 items-center rounded-md bg-copper px-3.5 text-xs font-bold text-obsidian transition-all duration-200 hover:bg-ivory sm:px-4 sm:text-[13px]">
            {t("nav.contact")}
          </Link>
          <button type="button" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)} className="grid size-9 place-items-center rounded-md border border-line lg:hidden">
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 h-px w-5 bg-ivory transition-all duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 top-1.5 h-px w-5 bg-ivory transition-opacity duration-200 ${open ? "opacity-0" : ""}`} />
              <span className={`absolute left-0 h-px w-5 bg-ivory transition-all duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </div>
      <div className={`grid overflow-hidden transition-all duration-500 lg:hidden ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="min-h-0 overflow-y-auto">
          <nav aria-label="Mobile" className="wrap flex max-h-[80vh] flex-col py-6">
            {NAV.filter((n) => !("dropdown" in n)).map((n) => (
              <Link key={n.key} to={n.to} className="border-b border-line py-3 text-lg font-semibold">{t(n.key)}</Link>
            ))}
            <div className="mt-4 flex flex-wrap gap-2">
              {(cats ?? []).map((c: any) => (
                <Link key={c.id} to={`/categories/${c.slug}`} className="meta rounded border border-line px-3 py-2.5">{trCat(c).name}</Link>
              ))}
            </div>
            <div className="mt-6 flex items-center gap-3">
              <LangSwitch />
              <ThemeToggle theme={theme} onToggle={toggleTheme} />
            </div>
            <Link to="/contact" className="mt-6 rounded-md bg-copper px-5 py-4 text-center font-bold text-obsidian">{t("cta.quote")}</Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
