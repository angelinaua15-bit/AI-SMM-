"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Fades content up when it scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "span";
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-visible");
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag
      ref={ref as never}
      className={cn("reveal", className)}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}

/** Infinite horizontal or vertical loop. Children are rendered twice for a seamless seam. */
export function Marquee({
  children,
  duration = 40,
  reverse = false,
  vertical = false,
  className,
  pauseOnHover = true,
}: {
  children: ReactNode;
  duration?: number;
  reverse?: boolean;
  vertical?: boolean;
  className?: string;
  pauseOnHover?: boolean;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden",
        vertical ? "marquee-mask-y h-full" : "marquee-mask-x",
        pauseOnHover && "pause-on-hover",
        className,
      )}
    >
      <div
        className={cn(
          "flex w-max",
          vertical ? "h-max w-full flex-col animate-marquee-y" : "animate-marquee",
        )}
        style={
          {
            "--marquee-duration": `${duration}s`,
            animationDirection: reverse ? "reverse" : "normal",
          } as CSSProperties
        }
      >
        <div className={cn("flex shrink-0", vertical ? "flex-col" : "flex-row")}>{children}</div>
        <div className={cn("flex shrink-0", vertical ? "flex-col" : "flex-row")} aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
