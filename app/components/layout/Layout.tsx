import { HeaderActionsProvider } from "@agent-native/toolkit/app-shell";
import { useEffect, useState } from "react";
import { useLocation } from "react-router";

import { ChatWidget } from "@/components/site/ChatWidget";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { LangProvider } from "@/lib/i18n";

function ScrollEnhancer() {
  const { pathname } = useLocation();
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
      setShowTop(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    // Fallback / universal reveal observer for browsers without CSS view() timelines
    if (typeof CSS !== "undefined" && CSS.supports?.("animation-timeline", "view()")) {
      return;
    }
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal-in");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent"
      >
        <div
          className="h-full bg-copper transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      {showTop ? (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          title="Back to top"
          className="pop-in fixed bottom-[max(0.875rem,env(safe-area-inset-bottom))] left-4 z-40 grid size-10 place-items-center rounded-full border border-line bg-surface/90 text-sm text-ivory shadow-lg backdrop-blur transition-all hover:border-copper hover:text-copper active:scale-95 sm:bottom-5 sm:left-5"
        >
          ↑
        </button>
      ) : null}
    </>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <HeaderActionsProvider>
      <LangProvider>
        <div className="flex min-h-screen w-full flex-col bg-obsidian text-ivory">
          <ScrollEnhancer />
          <main className="agent-native-app-main min-w-0 flex-1">
            <Header />
            {children}
            <Footer />
          </main>
          <ChatWidget />
        </div>
      </LangProvider>
    </HeaderActionsProvider>
  );
}
