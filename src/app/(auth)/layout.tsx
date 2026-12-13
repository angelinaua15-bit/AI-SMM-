import { Sparkles } from "lucide-react";
import { Logo } from "@/components/ui/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative grid min-h-screen bg-aurora lg:grid-cols-[1.05fr_1fr]">
      <div className="pointer-events-none absolute inset-0 bg-grid" />

      {/* Brand side */}
      <aside className="relative hidden overflow-hidden border-r border-white/5 p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -left-24 top-1/3 size-[480px] rounded-full bg-glow-blue/25 blur-[120px] animate-float" />
        <div className="pointer-events-none absolute bottom-0 right-0 size-[380px] rounded-full bg-glow-violet/20 blur-[120px] animate-float [animation-delay:-3s]" />
        <Logo className="relative" />
        <div className="relative max-w-md">
          <h2 className="font-display text-4xl font-medium leading-tight tracking-tight">
            <span className="text-gradient">Контент, що працює,</span>
            <br />
            <span className="text-white">поки ви займаєтесь бізнесом</span>
          </h2>
          <div className="mt-10 space-y-3">
            {[
              "Стратегія і контент-план під вашу нішу",
              "Пости, фото й відео для Reels за хвилини",
              "AI пам'ятає ваш бренд і тон",
            ].map((t) => (
              <div key={t} className="glass-soft flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] text-white/75">
                <Sparkles className="size-4 shrink-0 text-champagne" />
                {t}
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-sm text-white/35">Захищено шифруванням. Ваші дані бачите лише ви.</p>
      </aside>

      {/* Form side */}
      <section className="relative flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-[420px]">
          <Logo className="mb-10 lg:hidden" />
          {children}
        </div>
      </section>
    </main>
  );
}
