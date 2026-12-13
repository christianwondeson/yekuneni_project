import { useActionMutation } from "@agent-native/core/client/hooks";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

import { useT } from "@/lib/i18n";

type Msg = { role: "user" | "bot"; text: string; source?: string; href?: string };

export function ChatWidget() {
  const { t, lang } = useT();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const ask = useActionMutation("ask-assistant");

  useEffect(() => end.current?.scrollIntoView({ behavior: "smooth", block: "end" }), [msgs, ask.isPending]);

  const send = (text: string) => {
    const message = text.trim().slice(0, 500);
    if (!message || ask.isPending) return;
    setMsgs((m) => [...m, { role: "user", text: message }]);
    setInput("");
    ask.mutate({ message, lang } as any, {
      onSuccess: (r: any) => setMsgs((m) => [...m, { role: "bot", text: r.text, source: r.source, href: r.href }]),
      onError: () => setMsgs((m) => [...m, { role: "bot", text: t("form.error") }]),
    });
  };

  const chips = ["Request a quote", "Import process", "Contact details", "Certifications"];

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <section aria-label={t("chat.title")} className="pop-in mb-4 flex h-[min(560px,75vh)] w-[min(380px,calc(100vw-40px))] flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-2xl">
          <header className="flex items-center justify-between border-b border-line bg-forest px-4 py-3">
            <div>
              <p className="text-sm font-bold">{t("chat.title")}</p>
              <p className="meta mt-0.5">Verified site content only</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="grid size-9 place-items-center rounded text-sage hover:text-ivory">✕</button>
          </header>
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4" aria-live="polite">
            <p className="pop-in border-l-2 border-copper pl-3 text-sm text-ivory/85">{t("chat.welcome")}</p>
            {!msgs.length ? (
              <div className="flex flex-wrap gap-2">
                {chips.map((c, i) => (
                  <button key={c} type="button" onClick={() => send(c)} className="pop-in meta rounded-md border border-line px-3 py-2 transition-colors hover:border-copper hover:!text-ivory" style={{ animationDelay: `${i * 70}ms` }}>{c}</button>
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
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-line p-3">
            <label htmlFor="chat-input" className="sr-only">{t("chat.placeholder")}</label>
            <input id="chat-input" value={input} maxLength={500} onChange={(e) => setInput(e.target.value)} placeholder={t("chat.placeholder")} className="min-h-11 flex-1 rounded-md border border-line bg-obsidian px-3 text-sm outline-none transition-colors focus:border-copper" />
            <button type="submit" className="min-h-11 rounded-md bg-copper px-4 text-sm font-bold text-obsidian transition-colors hover:bg-ivory disabled:opacity-50" disabled={ask.isPending}>{t("chat.send")}</button>
          </form>
          <p className="meta border-t border-line px-4 py-2 normal-case tracking-normal">Don't share passwords or payment details. Use the enquiry form for business requests.</p>
        </section>
      ) : null}
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="group relative ml-auto flex h-14 items-center gap-3 overflow-hidden rounded-xl bg-surface pl-3 pr-5 shadow-2xl">
        <span className="absolute -inset-[60%] animate-[sweep_6s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0_70%,hsl(var(--copper))_100%)]" aria-hidden />
        <span className="absolute inset-px rounded-[11px] bg-surface" aria-hidden />
        <span className="relative grid size-9 place-items-center rounded-md bg-obsidian text-copper">
          <svg width="16" height="20" viewBox="0 0 20 26" aria-hidden><path d="M7 2H2v22h5M13 2h5v22h-5" fill="none" stroke="currentColor" strokeWidth="2.4" /><rect x="8.2" y="11.5" width="3.6" height="3" fill="currentColor" className="origin-center animate-pulse" /></svg>
        </span>
        <span className="relative text-sm font-bold">{t("chat.open")}</span>
      </button>
    </div>
  );
}
