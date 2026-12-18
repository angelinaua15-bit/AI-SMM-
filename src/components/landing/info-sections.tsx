import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Clapperboard,
  HelpCircle,
  ImageIcon,
  LayoutGrid,
  PenLine,
  Plus,
  Target,
} from "lucide-react";
import { Reveal } from "@/components/ui/motion";

/* Text-first landing sections: what it does, how it works, who it's for, comparison, FAQ, CTA. */

const FEATURES = [
  { icon: Target, title: "Стратегія", text: "Під вашу нішу й аудиторію." },
  { icon: CalendarDays, title: "Контент-план", text: "З датами — одразу в календар." },
  { icon: PenLine, title: "Готові пости", text: "Текст, хештеги, час публікації." },
  { icon: ImageIcon, title: "Фото", text: "З вашим реальним продуктом." },
  { icon: Clapperboard, title: "Відео", text: "Reels і TikTok через Kling AI." },
  { icon: LayoutGrid, title: "Аналіз і сітка", text: "Розбір сторінки та план стрічки." },
];

const STEPS = [
  { title: "Реєстрація", text: "Email і пароль." },
  { title: "Про бізнес", text: "4 короткі кроки." },
  { title: "AI пише першим", text: "З ідеями на тиждень." },
  { title: "Ви кажете — він робить", text: "Пости, фото, відео." },
];



const FAQ = [
  { q: "Потрібно розумітися на SMM?", a: "Ні. Пишете звичайними словами — AI робить решту." },
  { q: "Які соцмережі?", a: "Instagram, Facebook, TikTok, Telegram, YouTube Shorts, LinkedIn." },
  { q: "Чи можна використати мої фото?", a: "Так, завантажте їх у «Матеріали» — AI сам їх підбере." },
  { q: "Публікує автоматично?", a: "Поки ні: копіюєте текст і завантажуєте файли в один клік." },
];

function SectionTitle({ eyebrow, title, accent, sub }: { eyebrow: string; title: string; accent: string; sub?: string }) {
  return (
    <Reveal className="mb-12 max-w-3xl md:mb-16">
      <div className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-white/40">{eyebrow}</div>
      <h2 className="text-4xl font-semibold leading-[1.04] tracking-[-0.04em] md:text-6xl">
        {title} <span className="font-serif-italic font-normal text-white/75">{accent}</span>
      </h2>
      {sub && <p className="mt-5 text-lg leading-relaxed text-white/55">{sub}</p>}
    </Reveal>
  );
}

export function FeaturesSection() {
  return (
    <section id="features" className="mx-auto max-w-[1400px] px-5 pt-28 md:px-8 md:pt-36">
      <SectionTitle
        eyebrow="Можливості"
        title="Увесь SMM"
        accent="в одному чаті"
      />
      <div className="grid gap-px overflow-hidden rounded-[28px] border border-white/[0.07] bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={(i % 3) * 80} className="bg-ink-950">
            <div className="group h-full p-6 transition hover:bg-white/[0.025] md:p-7">
              <span className="grid size-11 place-items-center rounded-xl bg-white/[0.06] ring-1 ring-white/10 transition group-hover:bg-white group-hover:text-ink-950">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-6 text-lg font-semibold tracking-tight text-white">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-white/55">{text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function HowSection() {
  return (
    <section id="how" className="mx-auto max-w-[1400px] px-5 pb-28 md:px-8 md:pb-36">
      <SectionTitle eyebrow="Як це працює" title="Перший пост" accent="за 5 хвилин" />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s, i) => (
          <Reveal key={s.title} delay={i * 100}>
            <div className="relative h-full rounded-[28px] border border-white/[0.07] bg-white/[0.02] p-6 md:p-7">
              <div className="font-serif-italic text-6xl leading-none text-white/20">{i + 1}</div>
              <h3 className="mt-6 text-xl font-semibold tracking-tight text-white">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-white/55">{s.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}




export function FaqSection() {
  return (
    <section id="faq" className="mx-auto max-w-4xl px-5 pb-28 md:px-8 md:pb-36">
      <Reveal>
        <div className="mb-12 flex items-center justify-center gap-3 text-center">
          <HelpCircle className="size-6 text-white/40" />
          <h2 className="text-4xl font-semibold tracking-[-0.04em] md:text-6xl">
            Часті <span className="font-serif-italic font-normal text-white/80">питання</span>
          </h2>
        </div>
      </Reveal>
      <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
        {FAQ.map((f) => (
          <details key={f.q} className="group py-6 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-medium text-white/90 md:text-xl">
              {f.q}
              <span className="grid size-9 shrink-0 place-items-center rounded-full border border-white/12 transition duration-300 group-open:rotate-45 group-open:bg-white group-open:text-ink-950">
                <Plus className="size-4" />
              </span>
            </summary>
            <p className="mt-4 max-w-3xl text-[15.5px] leading-relaxed text-white/55">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function CtaSection() {
  return (
    <section className="mx-auto max-w-[1400px] px-5 pb-16 md:px-8">
      <Reveal>
        <div className="grain relative overflow-hidden rounded-[36px] border border-white/[0.08] bg-gradient-to-b from-ink-800 to-ink-950 px-6 py-20 text-center md:py-28">
          <h2 className="mx-auto max-w-3xl text-4xl font-semibold leading-[1.02] tracking-[-0.045em] md:text-7xl">
            Ваш наступний пост <span className="font-serif-italic font-normal text-accent">уже чекає</span>
          </h2>
          <p className="mx-auto mt-6 max-w-lg text-lg text-white/60">
            Розкажіть про бізнес — AI напише першим.
          </p>
          <Link
            href="/register"
            className="btn-light group mt-10 inline-flex h-14 items-center gap-2 rounded-full px-8 text-[15px] font-semibold"
          >
            Почати безкоштовно <ArrowRight className="size-4 transition group-hover:translate-x-1" />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
