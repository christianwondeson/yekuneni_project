import { COMPANY } from "@/lib/site";

export function YekuneniMark({ className = "size-11" }: { className?: string }) {
  return (
    <span className={`relative inline-block ${className}`} aria-hidden="true">
      <img
        src="/images/yekuneni-mark-darkmode.png"
        alt=""
        className="h-full w-full object-contain [.site-light_&]:hidden"
      />
      <img
        src="/images/yekuneni-mark-transparent.png"
        alt=""
        className="hidden h-full w-full object-contain [.site-light_&]:block"
      />
    </span>
  );
}

export function Wordmark({
  className = "",
  size = "header",
}: {
  className?: string;
  size?: "header" | "footer";
}) {
  const isFooter = size === "footer";
  const heightCls = isFooter ? "h-14 sm:h-16 md:h-20 w-auto" : "h-8 sm:h-10 md:h-11 w-auto";
  return (
    <span className={`inline-flex items-center ${className}`} aria-label={COMPANY}>
      <img
        src="/images/yekuneni-logo-darkmode.png"
        alt="Yekuneni import and export P.L.C"
        className={`${heightCls} object-contain [.site-light_&]:hidden`}
      />
      <img
        src="/images/yekuneni-logo-transparent.png"
        alt="Yekuneni import and export P.L.C"
        className={`hidden ${heightCls} object-contain [.site-light_&]:block`}
      />
    </span>
  );
}
