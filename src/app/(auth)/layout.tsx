import { Logo } from "@/components/ui/logo";
import { ModeToggle } from "@/components/ui/theme-switcher";
import { Marquee } from "@/components/ui/motion";
import { photo, type PhotoKey } from "@/lib/photos";

/* eslint-disable @next/next/no-img-element */

const COLS: PhotoKey[][] = [
  ["coffeePour", "fashionMono", "serumDropper", "flowersTable"],
  ["creatorTripod", "chefSauce", "fashionYellow", "pinkCosmetics"],
  ["gymWoman", "bouquetShelf", "laptopStudy", "fashionRedBlazer"],
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative grid min-h-screen bg-ink-950 lg:grid-cols-[1.1fr_1fr]">
      {/* Photo side */}
      <aside className="grain relative hidden overflow-hidden lg:block">
        <div className="absolute inset-0 flex gap-4 p-4 opacity-80">
          {COLS.map((col, i) => (
            <div key={i} className={`h-full flex-1 ${i === 1 ? "mt-16" : ""}`}>
              <Marquee vertical duration={50 + i * 12} reverse={i === 1} pauseOnHover={false}>
                {col.map((k) => (
                  <div key={k} className="mb-4 aspect-[3/4] overflow-hidden rounded-[24px] bg-ink-800">
                    <img src={photo(k, 600)} alt="" className="size-full object-cover" />
                  </div>
                ))}
              </Marquee>
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/50 to-ink-950/40" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-ink-950" />
        <div className="absolute left-10 top-10">
          <Logo />
        </div>
        <div className="absolute inset-x-10 bottom-12 max-w-lg">
          <h2 className="text-5xl font-semibold leading-[1.02] tracking-[-0.04em] text-white">
            Контент, що працює,
            <br />
            <span className="font-serif-italic font-normal text-accent">поки ви займаєтесь бізнесом</span>
          </h2>
          <p className="mt-5 text-white/60">Стратегія, пости, фото й відео для Reels — в одному чаті.</p>
        </div>
      </aside>

      {/* Form side */}
      <section className="relative flex items-center justify-center bg-aurora px-6 py-16">
        <ModeToggle className="absolute right-5 top-5" />
        <div className="w-full max-w-[420px]">
          <Logo className="mb-12 lg:hidden" />
          {children}
        </div>
      </section>
    </main>
  );
}
