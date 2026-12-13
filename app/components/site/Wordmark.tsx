import { COMPANY } from "@/lib/site";

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 text-ivory ${className}`} aria-label={COMPANY}>
      <svg width="20" height="26" viewBox="0 0 20 26" aria-hidden="true" className="text-copper">
        <path d="M7 2H2v22h5M13 2h5v22h-5" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <rect x="8.2" y="11.5" width="3.6" height="3" fill="currentColor" />
      </svg>
      <span className="text-[15px] font-extrabold uppercase tracking-[0.22em]">{COMPANY}</span>
    </span>
  );
}
