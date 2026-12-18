import Link from "next/link";
import { useId } from "react";
import { APP_NAME, cn } from "@/lib/utils";

/**
 * Brand mark: an "A" with a beam of light passing through it, like a prism.
 * A for AI, the light for "lux". The tile takes the foreground colour, so it
 * inverts cleanly between the dark and light modes; the beam takes the theme accent.
 */
export function LogoMark({ className, animated = false }: { className?: string; animated?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <span className={cn("relative inline-grid size-9 shrink-0 place-items-center", className)}>
      <svg viewBox="0 0 40 40" className="size-full overflow-visible" fill="none" aria-hidden>
        <defs>
          <linearGradient id={`tile-${id}`} x1="20" y1="0" x2="20" y2="40" gradientUnits="userSpaceOnUse">
            <stop style={{ stopColor: "var(--fg)" }} />
            <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--fg) 82%, var(--ink-950))" }} />
          </linearGradient>
          <linearGradient id={`beam-${id}`} x1="4" y1="24" x2="36" y2="20" gradientUnits="userSpaceOnUse">
            <stop style={{ stopColor: "var(--mark-1)", stopOpacity: 0 }} />
            <stop offset="0.35" style={{ stopColor: "var(--mark-1)" }} />
            <stop offset="1" style={{ stopColor: "var(--mark-2)" }} />
          </linearGradient>
          <clipPath id={`clip-${id}`}>
            <rect width="40" height="40" rx="12" />
          </clipPath>
        </defs>
        <rect width="40" height="40" rx="12" fill={`url(#tile-${id})`} />
        <g clipPath={`url(#clip-${id})`}>
          <path d="M11.8 30.6 20 9.4l8.2 21.2" stroke="var(--ink-950)" strokeWidth="3.7" strokeLinecap="round" strokeLinejoin="round" />
          <path
            d="M3 24.4 37 20.6"
            stroke={`url(#beam-${id})`}
            strokeWidth="2.6"
            strokeLinecap="round"
            className={animated ? "logo-beam" : undefined}
          />
        </g>
        <path
          d="M31 6.2c.3 1.9 1.3 2.9 3.2 3.2-1.9.3-2.9 1.3-3.2 3.2-.3-1.9-1.3-2.9-3.2-3.2 1.9-.3 2.9-1.3 3.2-3.2z"
          style={{ fill: "var(--mark-2)" }}
          className={animated ? "logo-spark" : undefined}
        />
      </svg>
    </span>
  );
}

/** Wordmark: "AI" inside the name is set apart in the accent, the rest in the foreground. */
export function Wordmark({ className }: { className?: string }) {
  const at = APP_NAME.indexOf("AI");
  if (at < 0) return <span className={cn("font-semibold tracking-tight", className)}>{APP_NAME}</span>;
  return (
    <span className={cn("inline-flex items-baseline text-[19px] leading-none tracking-[-0.035em] text-white", className)}>
      <span className="font-medium">{APP_NAME.slice(0, at)}</span>
      <span className="logo-ai mx-[0.04em] font-extrabold tracking-[-0.02em]">AI</span>
      <span className="font-serif-italic text-[1.08em] text-white/80">{APP_NAME.slice(at + 2)}</span>
    </span>
  );
}

export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={cn("group flex items-center gap-2.5", className)} aria-label={APP_NAME}>
      <LogoMark className="size-8 transition-transform duration-500 group-hover:-rotate-6" />
      <Wordmark />
    </Link>
  );
}
