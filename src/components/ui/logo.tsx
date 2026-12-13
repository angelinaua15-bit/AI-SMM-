import Link from "next/link";
import { APP_NAME, cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-grid size-9 place-items-center rounded-xl btn-primary ring-1 ring-white/20",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden>
        <path
          d="M12 2.5l1.9 5.2a3 3 0 001.8 1.8l5.2 1.9-5.2 1.9a3 3 0 00-1.8 1.8L12 20.3l-1.9-5.2a3 3 0 00-1.8-1.8L3.1 11.4l5.2-1.9a3 3 0 001.8-1.8L12 2.5z"
          fill="white"
        />
        <circle cx="19" cy="5" r="1.6" fill="#E9D3A6" />
      </svg>
    </span>
  );
}

export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  const [first, ...rest] = APP_NAME.split(" ");
  return (
    <Link href={href} className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="font-display text-[15px] font-medium tracking-tight text-white">
        {first} <span className="text-white/60">{rest.join(" ")}</span>
      </span>
    </Link>
  );
}
