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
  emptyProfile,
} from "@/components/profile-fields";
import type { ProfileInput } from "@/lib/profile";
import { cn } from "@/lib/utils";

const STEPS = [
  { title: "Ваш бізнес", sub: "Розкажіть, чим ви займаєтесь — AI вивчить це першим." },
  { title: "Аудиторія і цілі", sub: "Для кого ми створюємо контент і чого хочемо досягти." },
  { title: "Ваші соцмережі", sub: "Вкажіть акаунти — AI врахує їх у стратегії. Можна пропустити." },
  { title: "Стиль бренду", sub: "Як звучить ваш бренд. Це можна змінити будь-коли." },
];

export function OnboardingWizard({ name }: { name: string }) {
  const [step, setStep] = useState(0);
  const [value, setValue] = useState<ProfileInput>({ ...emptyProfile(), full_name: name });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const router = useRouter();

  const canNext =
    step === 0 ? value.business_name.trim().length > 1 && value.niche.trim().length > 1 : true;

  async function finish() {
    setError(null);
    setPending(true);
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: value, complete: true }),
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
    <main className="relative min-h-screen bg-aurora">
      <div className="pointer-events-none absolute inset-0 bg-grid" />
      <div className="pointer-events-none absolute left-1/2 top-0 size-[600px] -translate-x-1/2 rounded-full bg-glow-blue/15 blur-[140px]" />

      <header className="relative mx-auto flex max-w-3xl items-center justify-between px-6 py-6">
        <Logo href="/onboarding" />
        <span className="text-sm text-white/45">
          Крок {step + 1} з {STEPS.length}
        </span>
      </header>

      <div className="relative mx-auto max-w-3xl px-6 pb-20">
        {/* progress */}
        <div className="mb-10 grid grid-cols-4 gap-2">
          {STEPS.map((s, i) => (
            <div key={s.title} className="space-y-2">
              <div className="h-1 overflow-hidden rounded-full bg-white/8">
                <div
                  className={cn(
                    "h-full rounded-full bg-gradient-to-r from-glow-blue to-glow-violet transition-all duration-500",
                    i <= step ? "w-full" : "w-0",
                  )}
                />
              </div>
              <div className={cn("hidden text-xs sm:block", i <= step ? "text-white/80" : "text-white/30")}>
                {i < step && <Check className="mr-1 inline size-3 text-glow-cyan" />}
                {s.title}
              </div>
            </div>
          ))}
        </div>

        <div key={step} className="glass ring-gradient animate-fade-up rounded-[28px] p-7 md:p-10">
          {step === 0 && name && (
            <div className="mb-2 text-sm font-semibold text-champagne">Привіт, {name}!</div>
          )}
          <h1 className="font-display text-2xl font-medium tracking-tight text-white md:text-3xl">
            {STEPS[step].title}
          </h1>
          <p className="mt-2 text-white/55">{STEPS[step].sub}</p>
          <div className="mt-8">
            <Fields value={value} onChange={setValue} />
          </div>

          {error && (
            <div className="mt-6 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</div>
          )}

          <div className="mt-10 flex items-center justify-between gap-3">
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
                <Button size="lg" onClick={finish} loading={pending}>
                  <Sparkles className="size-4" /> Запустити AI-менеджера
                </Button>
              ) : (
                <Button size="lg" onClick={() => setStep((s) => s + 1)} disabled={!canNext}>
                  Далі <ArrowRight className="size-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
