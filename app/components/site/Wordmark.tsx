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
  const heightCls = isFooter
    ? "h-16 sm:h-20 md:h-24 w-auto"
    : "h-12 sm:h-14 md:h-16 w-auto";

  return (
    <span className={`inline-flex items-center ${className}`} aria-label={COMPANY}>
      <img
        src="/images/yekuneni-logo-darkmode.png"
        alt="Yekuneni Import and Export P.L.C"
        className={`${heightCls} object-contain [.site-light_&]:hidden`}
      />
      <img
        src="/images/yekuneni-logo-transparent.png"
        alt="Yekuneni Import and Export P.L.C"
        className={`hidden ${heightCls} object-contain [.site-light_&]:block`}
      />
    </span>
  );
}
