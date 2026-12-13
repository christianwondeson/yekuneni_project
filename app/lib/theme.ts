import { useCallback, useEffect, useState } from "react";

export type SiteTheme = "dark" | "light";

const STORAGE_KEY = "site-theme";
const LIGHT_CLASS = "site-light";

export const SITE_THEME_INIT_SCRIPT = `try{if(localStorage.getItem("${STORAGE_KEY}")==="light")document.documentElement.classList.add("${LIGHT_CLASS}")}catch(e){}`;

export function useSiteTheme() {
  const [theme, setThemeState] = useState<SiteTheme>("dark");

  useEffect(() => {
    setThemeState(document.documentElement.classList.contains(LIGHT_CLASS) ? "light" : "dark");
  }, []);

  const setTheme = useCallback((next: SiteTheme) => {
    document.documentElement.classList.toggle(LIGHT_CLASS, next === "light");
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be unavailable (private mode); the theme still applies for this visit.
    }
    setThemeState(next);
  }, []);

  return { theme, setTheme };
}
