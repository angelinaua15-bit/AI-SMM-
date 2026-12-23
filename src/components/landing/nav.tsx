"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/logo";
import { ModeToggle } from "@/components/ui/theme-switcher";
import { cn } from "@/lib/utils";

export function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        scrolled ? "border-b border-white/[0.06] bg-ink-950/70 backdrop-blur-xl" : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-18 max-w-[1400px] items-center justify-between px-5 md:px-8">
        <Logo />
        <nav className="hidden items-center gap-9 text-[14px] font-medium text-white/60 md:flex">
          <Link href="/#features" className="transition hover:text-white">Можливості</Link>
          <Link href="/#how" className="transition hover:text-white">Як це працює</Link>
          <Link href="/#faq" className="transition hover:text-white">Питання</Link>
        </nav>
        <div className="flex items-center gap-2">
          <ModeToggle />
          <Link href="/login" className="hidden rounded-full px-4 py-2 text-[14px] font-medium text-white/75 transition hover:text-white sm:block">
            Увійти
          </Link>
          <Link href="/register" className="btn-light rounded-full px-5 py-2.5 text-[14px] font-semibold transition">
            Спробувати
          </Link>
        </div>
      </div>
    </header>
  );
}
