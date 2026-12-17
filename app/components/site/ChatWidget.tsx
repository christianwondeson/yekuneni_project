import { useActionMutation } from "@agent-native/core/client/hooks";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

import { useT } from "@/lib/i18n";
import { YekuneniMark } from "./Wordmark";

type Msg = { role: "user" | "bot"; text: string; source?: string; href?: string };

export function ChatWidget() {
  const { t, lang } = useT();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const ask = useActionMutation("ask-assistant");

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs, ask.isPending]);

  const send = (text: string) => {
    const message = text.trim().slice(0, 500);
    if (!message || ask.isPending) return;
    const history = msgs.slice(-6).map((m) => ({
      role: m.role === "bot" ? ("assistant" as const) : ("user" as const),
      text: m.text,
    }));
    setMsgs((m) => [...m, { role: "user", text: message }]);
    setInput("");
    ask.mutate({ message, lang, history } as any, {
      onSuccess: (r: any) => setMsgs((m) => [...m, { role: "bot", text: r.text, source: r.source, href: r.href }]),
      onError: () => setMsgs((m) => [...m, { role: "bot", text: t("form.error") }]),
    });
  };

  const chips = ["Request a quote", "Export process", "Contact details", "Certifications"];

  return (
    <div className="fixed bottom-[max(0.875rem,env(safe-area-inset-bottom))] right-4 z-50 flex flex-col items-end sm:bottom-5 sm:right-5">
      {open ? (
        <section aria-label={t("chat.title")} className="pop-in mb-3 flex h-[min(480px,calc(100dvh-6rem))] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-2xl">
          <header className="flex items-center justify-between border-b border-line bg-forest px-3.5 py-2.5">
            <div>
              <p className="text-xs font-bold sm:text-sm">{t("chat.title")}</p>
              <p className="meta mt-0.5 !text-[10px]">Yekuneni Trade Assistant</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="grid size-8 place-items-center rounded text-sage hover:text-ivory">✕</button>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto px-3.5 py-3.5" aria-live="polite">
            <p className="pop-in border-l-2 border-copper pl-3 text-xs text-ivory/85 sm:text-sm">{t("chat.welcome")}</p>
            {!msgs.length ? (
              <div className="flex flex-wrap gap-1.5">
                {chips.map((c, i) => (
                  <button key={c} type="button" onClick={() => send(c)} className="pop-in meta rounded-md border border-line px-2.5 py-1.5 !text-[10px] transition-colors hover:border-copper hover:!text-ivory" style={{ animationDelay: `${i * 70}ms` }}>{c}</button>
                ))}
              </div>
            ) : null}
            {msgs.map((m, i) => (
              <div key={i} className={`pop-in ${m.role === "user" ? "ml-8 rounded-lg bg-copper px-3 py-2 text-sm font-medium text-obsidian" : "mr-4"}`}>
                {m.role === "bot" ? (
                  <div className="rounded-lg border border-line bg-obsidian/60 p-3">
                    <p className="whitespace-pre-line text-sm leading-relaxed">{m.text}</p>
                    {m.source ? (
                      <p className="meta mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-2">
                        {t("chat.source")}: {m.href ? <Link to={m.href} onClick={() => setOpen(false)} className="!text-copper underline-offset-2 hover:underline">{m.source}</Link> : m.source}
                      </p>
                    ) : null}
                  </div>
                ) : m.text}
              </div>
            ))}
            {ask.isPending ? (
              <div className="flex h-5 items-end gap-1" aria-label="Typing">
                {[0, 1, 2, 3].map((i) => <span key={i} className="h-full w-0.5 origin-bottom bg-copper" style={{ animation: `bar 900ms ${i * 120}ms ease-in-out infinite` }} />)}
              </div>
            ) : null}
            <div ref={end} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-line p-2.5">
            <label htmlFor="chat-input" className="sr-only">{t("chat.placeholder")}</label>
            <input id="chat-input" value={input} maxLength={500} onChange={(e) => setInput(e.target.value)} placeholder={t("chat.placeholder")} className="min-h-9 flex-1 rounded-md border border-line bg-obsidian px-3 text-xs outline-none transition-colors focus:border-copper sm:text-sm" />
            <button type="submit" className="min-h-9 rounded-md bg-copper px-3.5 text-xs font-bold text-obsidian transition-colors hover:bg-ivory disabled:opacity-50 sm:text-sm" disabled={ask.isPending}>{t("chat.send")}</button>
          </form>
          <p className="meta border-t border-line px-3.5 py-1.5 !text-[10px] normal-case tracking-normal">Don't share passwords or payment details. Use the enquiry form for business requests.</p>
        </section>
      ) : null}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className={`group relative flex h-11 items-center gap-2.5 overflow-hidden rounded-xl bg-surface pl-2.5 pr-4 shadow-2xl transition-all duration-200 hover:-translate-y-0.5 active:scale-95 sm:h-12 ${
          open ? "" : "animate-[floatSlow_4.5s_ease-in-out_infinite]"
        }`}
      >
        <span className="absolute -inset-[60%] animate-[sweep_6s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0_70%,hsl(var(--copper))_100%)]" aria-hidden />
        <span className="absolute inset-px rounded-[11px] bg-surface" aria-hidden />
        <span className="relative grid size-7 place-items-center transition-transform duration-200 group-hover:scale-110 sm:size-8">
          <YekuneniMark className="size-7 sm:size-8" />
        </span>
        <span className="relative text-xs font-bold sm:text-sm">{t("chat.open")}</span>
        {!open ? (
          <span className="relative flex size-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-copper opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-copper" />
          </span>
        ) : null}
      </button>
    </div>
  );
}
