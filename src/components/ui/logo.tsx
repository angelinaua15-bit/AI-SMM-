import Link from "next/link";
import { useId } from "react";
import { APP_NAME, cn } from "@/lib/utils";

/**
 * Brand mark: a "story ring" (the circle around a post that hasn't been seen yet)
 * wrapped around a spark — content that is about to happen.
 */
export function LogoMark({ className, animated = false }: { className?: string; animated?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <span className={cn("relative inline-grid size-9 shrink-0 place-items-center", className)}>
      <svg viewBox="0 0 40 40" className="size-full" fill="none" aria-hidden>
        <defs>
          <linearGradient id={`ring-${id}`} x1="6" y1="34" x2="34" y2="6" gradientUnits="userSpaceOnUse">
            <stop style={{ stopColor: "var(--accent-3)" }} />
            <stop offset="0.55" style={{ stopColor: "var(--accent-soft)" }} />
            <stop offset="1" stopColor="#ffffff" />
          </linearGradient>
          <radialGradient id={`bg-${id}`} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(20 8) rotate(90) scale(32)">
            <stop style={{ stopColor: "var(--ink-700)" }} />
            <stop offset="1" style={{ stopColor: "var(--ink-950)" }} />
          </radialGradient>
        </defs>
        <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="11" fill={`url(#bg-${id})`} stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" />
        <g className={animated ? "origin-center animate-spin-slow" : undefined} style={{ transformBox: "fill-box" }}>
          <circle
            cx="20"
            cy="20"
            r="11.5"
            stroke={`url(#ring-${id})`}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray="56 16.3"
            transform="rotate(-50 20 20)"
          />
        </g>
        <path
          d="M20 13.2c.5 3.2 2.4 5.6 5.8 6.8-3.4 1.2-5.3 3.6-5.8 6.8-.5-3.2-2.4-5.6-5.8-6.8 3.4-1.2 5.3-3.6 5.8-6.8z"
          fill="#fff"
        />
      </svg>
    </span>
  );
}

export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  const words = APP_NAME.split(" ");
  const last = words.length > 1 ? words.pop() : undefined;
  return (
    <Link href={href} className={cn("group flex items-center gap-2.5", className)} aria-label={APP_NAME}>
      <LogoMark className="transition-transform duration-500 group-hover:rotate-[8deg]" />
      <span className="text-[17px] leading-none tracking-tight text-white">
        <span className="font-semibold">{words.join(" ")}</span>
        {last && <span className="font-serif-italic ml-1 text-[19px] text-white/75">{last}</span>}
      </span>
    </Link>
  );
}
