"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/primitives";
import {
  AudienceFields,
  BusinessFields,
  SocialFields,
  StyleFields,
} from "@/components/profile-fields";
import { emptyBusiness } from "@/lib/profile";
import type { ProfileInput } from "@/lib/profile";
import { cn } from "@/lib/utils";
import { photo, type PhotoKey } from "@/lib/photos";

const STEPS: { title: string; sub: string; image: PhotoKey; quote: string }[] = [
  { title: "Ваш бізнес", sub: "Розкажіть, чим ви займаєтесь — AI вивчить це першим.", image: "baristaShop", quote: "Кожен бренд має свою історію" },
  { title: "Аудиторія і цілі", sub: "Для кого ми створюємо контент і чого хочемо досягти.", image: "cafeDesk", quote: "Контент для тих, хто справді купує" },
  { title: "Ваші соцмережі", sub: "Вкажіть акаунти — AI врахує їх у стратегії. Можна пропустити.", image: "creatorTripod", quote: "Усі канали — в одній стратегії" },
  { title: "Стиль бренду", sub: "Як звучить ваш бренд. Це можна змінити будь-коли.", image: "fashionMono", quote: "Ваш голос. Ваш стиль. Щодня" },
];

export function OnboardingWizard({ name, mode = "first" }: { name: string; mode?: "first" | "add" }) {
  const [step, setStep] = useState(0);
  const [value, setValue] = useState<ProfileInput>(emptyBusiness());
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const router = useRouter();

  const canNext =
    step === 0 ? value.name.trim().length > 1 && value.niche.trim().length > 1 : true;

  async function finish() {
    setError(null);
    setPending(true);
    try {
      const res = await fetch("/api/businesses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ business: value, fullName: name }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Не вдалося зберегти профіль");
      router.replace(json.redirect || "/app");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Помилка з'єднання");
      setPending(false);
    }
  }

  const Fields = [BusinessFields, AudienceFields, SocialFields, StyleFields][step];
  const last = step === STEPS.length - 1;

  return (
    <main className="relative grid min-h-screen bg-ink-950 lg:grid-cols-[0.85fr_1.15fr]">
      {/* living photo, changes with every step */}
      <aside className="grain sticky top-0 hidden h-screen overflow-hidden lg:block">
        {STEPS.map((s, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={s.image}
            src={photo(s.image, 1200)}
            alt=""
            className={cn(
              "absolute inset-0 size-full animate-kenburns object-cover transition-opacity duration-1000",
              i === step ? "opacity-100" : "opacity-0",
            )}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/30 to-ink-950/50" />
        <div className="absolute left-10 top-9">
          <Logo href="/onboarding" />
        </div>
        <div className="absolute inset-x-10 bottom-12">
          <div className="text-sm font-medium text-white/50">
            {String(step + 1).padStart(2, "0")} / {String(STEPS.length).padStart(2, "0")}
          </div>
          <p key={step} className="animate-fade-up mt-3 max-w-md text-4xl leading-tight text-white">
            <span className="font-serif-italic">{STEPS[step].quote}</span>
          </p>
        </div>
      </aside>

      <section className="relative bg-aurora">
        <header className="mx-auto flex max-w-2xl items-center justify-between px-6 py-7">
          {mode === "add" ? (
            <a href="/app" className="text-sm font-medium text-white/60 hover:text-white">
              ← Повернутися
            </a>
          ) : (
            <Logo href="/onboarding" className="lg:invisible" />
          )}
          <span className="text-sm text-white/45">
            Крок {step + 1} з {STEPS.length}
          </span>
        </header>

        <div className="mx-auto max-w-2xl px-6 pb-20">
          {/* progress */}
          <div className="mb-10 grid grid-cols-4 gap-2">
            {STEPS.map((s, i) => (
              <div key={s.title} className="space-y-2">
                <div className="h-[3px] overflow-hidden rounded-full bg-white/10">
                  <div className={cn("h-full rounded-full bg-white transition-all duration-700", i <= step ? "w-full" : "w-0")} />
                </div>
                <div className={cn("hidden text-xs sm:block", i <= step ? "text-white/80" : "text-white/30")}>
                  {i < step && <Check className="mr-1 inline size-3" />}
                  {s.title}
                </div>
              </div>
            ))}
          </div>

          <div key={step} className="animate-fade-up">
            {step === 0 && mode === "first" && name && <div className="mb-2 text-sm font-semibold text-champagne">Привіт, {name}!</div>}
            {step === 0 && mode === "add" && <div className="mb-2 text-sm font-semibold text-champagne">Новий бізнес</div>}
            <h1 className="text-4xl font-semibold tracking-[-0.035em] text-white md:text-5xl">{STEPS[step].title}</h1>
            <p className="mt-3 text-white/55">{STEPS[step].sub}</p>
            <div className="mt-9">
              <Fields value={value} onChange={setValue} />
            </div>

            {error && (
              <div className="mt-6 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200 light:text-red-700">{error}</div>
            )}

            <div className="mt-10 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-6">
              <Button variant="ghost" onClick={() => setStep((s) => s - 1)} disabled={step === 0 || pending}>
                <ArrowLeft className="size-4" /> Назад
              </Button>
              <div className="flex items-center gap-2">
                {step === 2 && (
                  <Button variant="ghost" onClick={() => setStep(3)}>
                    Пропустити
                  </Button>
                )}
                {last ? (
                  <Button size="lg" variant="light" className="rounded-2xl" onClick={finish} loading={pending}>
                    <Sparkles className="size-4" /> {mode === "add" ? "Додати бізнес" : "Запустити AI-менеджера"}
                  </Button>
                ) : (
                  <Button size="lg" variant="light" className="rounded-2xl" onClick={() => setStep((s) => s + 1)} disabled={!canNext}>
                    Далі <ArrowRight className="size-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
