import { COMPANY } from "@/lib/site";

export function Wordmark({
  className = "",
  size = "header",
}: {
  className?: string;
  size?: "header" | "footer";
}) {
  const badgeSize =
    size === "footer"
      ? "size-12 sm:size-14 rounded-xl"
      : "size-9 sm:size-10 md:size-11 rounded-lg sm:rounded-xl";

  return (
    <span className={`inline-flex items-center gap-2.5 sm:gap-3 text-ivory ${className}`} aria-label={COMPANY}>
      <span
        className={`relative shrink-0 overflow-hidden bg-[#f4efe4] ring-1 ring-copper/40 shadow-sm [.site-light_&]:bg-white [.site-light_&]:ring-copper/55 ${badgeSize}`}
      >
        <img
          src="/images/yekuneni-logo.jpg"
          alt="Yekuneni Import and Export PLC logo"
          className="h-full w-full scale-[1.28] object-contain mix-blend-multiply"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-extrabold uppercase tracking-[0.2em] ${
            size === "footer" ? "text-base sm:text-lg" : "text-sm sm:text-[15px]"
          }`}
        >
          {COMPANY}
        </span>
        <span
          className={`mt-1 hidden font-mono uppercase tracking-[0.14em] text-sage sm:block ${
            size === "footer" ? "text-[10px]" : "text-[9px]"
          }`}
        >
          Import &amp; Export PLC
        </span>
      </span>
    </span>
  );
}
