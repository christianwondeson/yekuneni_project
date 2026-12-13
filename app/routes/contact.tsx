import { useActionMutation, useActionQuery } from "@agent-native/core/client/hooks";
import { useState } from "react";
import { useSearchParams } from "react-router";

import { Eyebrow, PageHero } from "@/components/site/ui";
import { useT } from "@/lib/i18n";
import { CONTACT } from "@/lib/site";

export function meta() {
  return [{ title: "Contact & Request a Quote — Yekuneni" }];
}

const COUNTRY_CODES = [
  { code: "+251", iso: "ET", name: "Ethiopia", min: 9, max: 9, example: "91 123 4567" },
  { code: "+254", iso: "KE", name: "Kenya", min: 9, max: 9, example: "712 345 678" },
  { code: "+253", iso: "DJ", name: "Djibouti", min: 8, max: 8, example: "77 12 34 56" },
  { code: "+249", iso: "SD", name: "Sudan", min: 9, max: 9, example: "91 123 4567" },
  { code: "+252", iso: "SO", name: "Somalia", min: 8, max: 9, example: "61 512 3456" },
  { code: "+20", iso: "EG", name: "Egypt", min: 10, max: 10, example: "100 123 4567" },
  { code: "+27", iso: "ZA", name: "South Africa", min: 9, max: 9, example: "82 123 4567" },
  { code: "+234", iso: "NG", name: "Nigeria", min: 10, max: 10, example: "803 123 4567" },
  { code: "+971", iso: "AE", name: "UAE", min: 9, max: 9, example: "50 123 4567" },
  { code: "+966", iso: "SA", name: "Saudi Arabia", min: 9, max: 9, example: "50 123 4567" },
  { code: "+90", iso: "TR", name: "Turkey", min: 10, max: 10, example: "532 123 4567" },
  { code: "+44", iso: "GB", name: "United Kingdom", min: 10, max: 10, example: "7700 900123" },
  { code: "+1", iso: "US", name: "USA / Canada", min: 10, max: 10, example: "202 555 0143" },
  { code: "+49", iso: "DE", name: "Germany", min: 10, max: 11, example: "151 23456789" },
  { code: "+33", iso: "FR", name: "France", min: 9, max: 9, example: "6 12 34 56 78" },
  { code: "+39", iso: "IT", name: "Italy", min: 9, max: 10, example: "312 345 6789" },
  { code: "+31", iso: "NL", name: "Netherlands", min: 9, max: 9, example: "6 12345678" },
  { code: "+32", iso: "BE", name: "Belgium", min: 9, max: 9, example: "470 12 34 56" },
  { code: "+41", iso: "CH", name: "Switzerland", min: 9, max: 9, example: "78 123 45 67" },
  { code: "+86", iso: "CN", name: "China", min: 11, max: 11, example: "138 0013 8000" },
  { code: "+91", iso: "IN", name: "India", min: 10, max: 10, example: "98765 43210" },
  { code: "+81", iso: "JP", name: "Japan", min: 10, max: 10, example: "90 1234 5678" },
  { code: "+82", iso: "KR", name: "South Korea", min: 9, max: 10, example: "10 1234 5678" },
  { code: "+65", iso: "SG", name: "Singapore", min: 8, max: 8, example: "8123 4567" },
  { code: "+60", iso: "MY", name: "Malaysia", min: 9, max: 10, example: "12 345 6789" },
  { code: "+61", iso: "AU", name: "Australia", min: 9, max: 9, example: "412 345 678" },
  { code: "+55", iso: "BR", name: "Brazil", min: 10, max: 11, example: "11 91234 5678" },
  { code: "other", iso: "INTL", name: "Other (+code)", min: 7, max: 15, example: "+46 70 123 4567" },
] as const;

function validateCellPhone(raw: string, dialCode: string): { formatted?: string; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) return {};

  if (dialCode === "other") {
    if (!/^\+[\d\s\-().]+$/.test(trimmed)) {
      return { error: "Include a valid country code starting with + (e.g. +46 70 123 4567)." };
    }
    const compact = "+" + trimmed.slice(1).replace(/\D/g, "");
    if (!/^\+[1-9]\d{6,14}$/.test(compact)) {
      return { error: "Enter a valid international cell number (7 to 15 digits after +)." };
    }
    return { formatted: compact };
  }

  if (!/^[\d\s\-().]+$/.test(trimmed)) {
    return { error: "Phone number may only contain digits, spaces, hyphens, or parentheses." };
  }

  const rule = COUNTRY_CODES.find((c) => c.code === dialCode) ?? COUNTRY_CODES[0];
  let digits = trimmed.replace(/\D/g, "");
  // Strip single leading trunk 0 (e.g. 0911234567 -> 911234567) when country code is selected
  if (digits.startsWith("0") && digits.length > rule.min) {
    digits = digits.slice(1);
  }
  if (digits.length < rule.min || digits.length > rule.max) {
    const lenLabel = rule.min === rule.max ? `${rule.min}-digit` : `${rule.min}–${rule.max} digit`;
    return { error: `Enter a valid ${lenLabel} cell number for ${rule.name} (${rule.code}), e.g. ${rule.example}.` };
  }

  return { formatted: `${rule.code} ${digits}` };
}

export default function Contact() {
  const { t, trCat } = useT();
  const [sp] = useSearchParams();
  const { data: cats } = useActionQuery("list-categories", {});
  const create = useActionMutation("create-inquiry");
  const hasProduct = !!sp.get("product");
  const [type, setType] = useState<"general" | "product">(hasProduct || sp.get("category") ? "product" : "product");
  const [dialCode, setDialCode] = useState<string>("+251");
  const [phoneInput, setPhoneInput] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");

  const selectedCountry = COUNTRY_CODES.find((c) => c.code === dialCode) ?? COUNTRY_CODES[0];

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const err: Record<string, string> = {};
    for (const k of ["fullName", "company", "email", "country"]) if (!v(k)) err[k] = t("form.required");
    if (v("email") && !/^\S+@\S+\.\S+$/.test(v("email"))) err.email = t("form.badEmail");
    const phoneCheck = validateCellPhone(phoneInput, dialCode);
    if (phoneCheck.error) err.phone = phoneCheck.error;
    setErrors(err);
    if (Object.keys(err).length) return;
    create.mutate(
      {
        fullName: v("fullName"), company: v("company"), email: v("email"), phone: phoneCheck.formatted || undefined, country: v("country"),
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
      <PageHero eyebrow={t("contact.eyebrow")} title={t("contact.title")} sub={t("contact.sub")} seed={2} image="/images/categories/ethiopian-coffee.jpg" crumbs={[{ label: t("nav.home"), to: "/" }, { label: t("nav.contact") }]} />
      <section className="bg-obsidian py-16 md:py-24">
        <div className="wrap grid gap-16 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <Eyebrow>{t("nav.contact")}</Eyebrow>
            <dl className="divide-y divide-line border-y border-line">
              {([[t("contact.office"), CONTACT.address], [t("contact.tel"), CONTACT.phone], [t("contact.emailLabel"), CONTACT.email], [t("contact.whatsapp"), CONTACT.whatsapp], [t("contact.hours"), CONTACT.hours]] as const).map(([l, v]) => (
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
                <div>
                  <label htmlFor="phone" className="text-sm font-semibold">{t("form.phone")}</label>
                  <div className="mt-2 flex gap-2">
                    <label htmlFor="phoneCode" className="sr-only">Country calling code</label>
                    <select
                      id="phoneCode"
                      value={dialCode}
                      onChange={(e) => {
                        setDialCode(e.target.value);
                        if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
                      }}
                      className="min-h-12 w-36 shrink-0 rounded-md border border-line bg-surface px-3 text-sm outline-none transition-all duration-200 focus:border-copper focus:ring-2 focus:ring-copper/30"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.iso} {c.code === "other" ? "Other (+)" : c.code}
                        </option>
                      ))}
                    </select>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel-national"
                      value={phoneInput}
                      onChange={(e) => {
                        setPhoneInput(e.target.value);
                        if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
                      }}
                      placeholder={selectedCountry.example}
                      aria-invalid={!!errors.phone}
                      aria-describedby={errors.phone ? "phone-err" : undefined}
                      className={`min-h-12 w-full rounded-md border bg-surface px-4 text-base outline-none transition-all duration-200 focus:border-copper focus:ring-2 focus:ring-copper/30 ${errors.phone ? "border-destructive" : "border-line"}`}
                    />
                  </div>
                  {errors.phone ? <p id="phone-err" role="alert" className="pop-in mt-1.5 text-sm text-destructive">{errors.phone}</p> : null}
                </div>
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
                        {(cats ?? []).map((c: any) => <option key={c.id} value={c.name}>{trCat(c).name}</option>)}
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
