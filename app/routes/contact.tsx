import { useActionMutation, useActionQuery } from "@agent-native/core/client/hooks";
import { useState } from "react";
import { useSearchParams } from "react-router";

import { Eyebrow, PageHero } from "@/components/site/ui";
import { useT } from "@/lib/i18n";
import { CONTACT } from "@/lib/site";

export function meta() {
  return [{ title: "Contact & Request a Quote — Yekuneni" }];
}

export default function Contact() {
  const { t } = useT();
  const [sp] = useSearchParams();
  const { data: cats } = useActionQuery("list-categories", {});
  const create = useActionMutation("create-inquiry");
  const hasProduct = !!sp.get("product");
  const [type, setType] = useState<"general" | "product">(hasProduct || sp.get("category") ? "product" : "product");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const err: Record<string, string> = {};
    for (const k of ["fullName", "company", "email", "country"]) if (!v(k)) err[k] = t("form.required");
    if (v("email") && !/^\S+@\S+\.\S+$/.test(v("email"))) err.email = t("form.badEmail");
    setErrors(err);
    if (Object.keys(err).length) return;
    create.mutate(
      {
        fullName: v("fullName"), company: v("company"), email: v("email"), phone: v("phone") || undefined, country: v("country"),
        enquiryType: type, category: v("category") || undefined, productName: v("productName") || undefined,
        quantity: v("quantity") || undefined, specifications: v("specifications") || undefined, message: v("message") || undefined,
        attachmentName: fileName || undefined, website: v("website") || undefined,
      } as any,
      { onSuccess: (r: any) => setDone(r.reference) },
    );
  };

  const base = "mt-2 min-h-12 w-full rounded-md border bg-surface px-4 text-base outline-none transition-all duration-200 focus:border-copper focus:ring-2 focus:ring-copper/30";
  const field = (name: string, label: string, opts: { required?: boolean; type?: string; defaultValue?: string; area?: boolean } = {}) => (
    <div>
      <label htmlFor={name} className="text-sm font-semibold">{label}{opts.required ? <span className="text-copper" aria-hidden> *</span> : null}</label>
      {opts.area ? (
        <textarea id={name} name={name} rows={4} className={`${base} py-3 ${errors[name] ? "border-destructive" : "border-line"}`} />
      ) : (
        <input id={name} name={name} type={opts.type ?? "text"} required={false} aria-required={opts.required} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${name}-err` : undefined} defaultValue={opts.defaultValue} className={`${base} ${errors[name] ? "border-destructive" : "border-line"}`} />
      )}
      {errors[name] ? <p id={`${name}-err`} role="alert" className="pop-in mt-1.5 text-sm text-destructive">{errors[name]}</p> : null}
    </div>
  );

  const pending = t("contact.pending");
  return (
    <>
      <PageHero eyebrow={t("contact.eyebrow")} title={t("contact.title")} sub={t("contact.sub")} seed={2} image="/images/stock/isuzu-nqr.jpg" crumbs={[{ label: "Home", to: "/" }, { label: t("nav.contact") }]} />
      <section className="bg-obsidian py-16 md:py-24">
        <div className="wrap grid gap-16 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <Eyebrow>{t("nav.contact")}</Eyebrow>
            <dl className="divide-y divide-line border-y border-line">
              {([["Office address", CONTACT.address], ["Business telephone", CONTACT.phone], ["Business email", CONTACT.email], ["WhatsApp", CONTACT.whatsapp], ["Business hours", CONTACT.hours]] as const).map(([l, v]) => (
                <div key={l} className="py-4"><dt className="meta">{l}</dt><dd className={v ? "mt-1" : "mt-1 text-sage"}>{v || `[${pending}]`}</dd></div>
              ))}
            </dl>
            <p className="meta mt-6 normal-case tracking-normal">A location map appears here once the real office address is provided.</p>
          </aside>
          <div className="lg:col-span-8">
            {done ? (
              <div role="status" className="pop-in rounded-lg border border-copper bg-surface p-10">
                <div className="mb-6 h-px w-12 bg-copper" />
                <p className="font-display text-3xl">{t("form.success")}</p>
                <p className="meta mt-4">Reference {done}</p>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="grid gap-6 md:grid-cols-2">
                <div className="hidden" aria-hidden><input name="website" tabIndex={-1} autoComplete="off" /></div>
                {field("fullName", t("form.name"), { required: true })}
                {field("company", t("form.company"), { required: true })}
                {field("email", t("form.email"), { required: true, type: "email" })}
                {field("phone", t("form.phone"), { type: "tel" })}
                {field("country", t("form.country"), { required: true })}
                <fieldset className="md:col-span-1">
                  <legend className="text-sm font-semibold">{t("form.type")}</legend>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(["general", "product"] as const).map((k) => (
                      <label key={k} className={`flex min-h-12 cursor-pointer items-center justify-center rounded-md border text-sm font-semibold transition-colors ${type === k ? "border-copper bg-copper/10 text-copper" : "border-line"} has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-copper`}>
                        <input type="radio" name="enquiryType" className="sr-only" checked={type === k} onChange={() => setType(k)} />{t(k === "general" ? "form.general" : "form.product")}
                      </label>
                    ))}
                  </div>
                </fieldset>
                {type === "product" ? (
                  <>
                    <div className="pop-in">
                      <label htmlFor="category" className="text-sm font-semibold">{t("form.category")}</label>
                      <select id="category" name="category" defaultValue={sp.get("category") ?? ""} className={`${base} border-line`}>
                        <option value="">—</option>
                        {(cats ?? []).map((c: any) => <option key={c.id} value={c.name}>{c.name}</option>)}
                      </select>
                    </div>
                    <div className="pop-in">{field("productName", t("form.productName"), { defaultValue: sp.get("product") ?? "" })}</div>
                    <div className="pop-in md:col-span-2">{field("quantity", t("form.qty"))}</div>
                    <div className="pop-in md:col-span-2">{field("specifications", t("form.specs"), { area: true })}</div>
                  </>
                ) : null}
                <div className="md:col-span-2">{field("message", t("form.message"), { area: true })}</div>
                <div className="md:col-span-2">
                  <label htmlFor="attachment" className="text-sm font-semibold">{t("form.attach")}</label>
                  <input id="attachment" type="file" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")} className="mt-2 block w-full text-sm text-sage file:mr-4 file:min-h-11 file:rounded-md file:border file:border-line file:bg-surface file:px-4 file:text-ivory" />
                  <p className="meta mt-2 normal-case tracking-normal">Only the file name is recorded for now; send documents by email once contact details are confirmed.</p>
                </div>
                {create.isError ? <p role="alert" className="text-destructive md:col-span-2">{t("form.error")}</p> : null}
                <div className="md:col-span-2">
                  <button type="submit" disabled={create.isPending} className="inline-flex min-h-12 items-center gap-3 rounded-md bg-copper px-8 font-bold text-obsidian transition-all hover:bg-ivory disabled:opacity-60">
                    {create.isPending ? t("form.sending") : t("form.submit")} <span aria-hidden>→</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
