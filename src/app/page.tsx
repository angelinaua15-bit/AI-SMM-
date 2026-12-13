import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Clapperboard,
  ImageIcon,
  LineChart,
  MessageSquareText,
  PenLine,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { APP_NAME } from "@/lib/utils";

const FEATURES = [
  { icon: Target, title: "Стратегія під ваш бізнес", text: "AI вивчає нішу, аудиторію й конкурентів і будує позиціонування та тон бренду." },
  { icon: CalendarDays, title: "Контент-план за хвилину", text: "План на тиждень чи місяць: формати, теми, хуки й цілі кожної публікації." },
  { icon: PenLine, title: "Пости, що продають", text: "Підписи, хештеги та заклики до дії у вашому стилі — готові до копіювання." },
  { icon: ImageIcon, title: "Фото й графіка", text: "Генерація зображень для стрічки, каруселей і Stories у кольорах вашого бренду." },
  { icon: Clapperboard, title: "Відео для Reels", text: "Кінематографічні відео через Kling AI — з тексту або оживлення вашого фото." },
  { icon: LineChart, title: "Аналіз і поради", text: "Розбір ваших постів і конкурентів з конкретними кроками, що покращити." },
];

const STEPS = [
  { n: "01", title: "Реєстрація", text: "Email і пароль — 30 секунд." },
  { n: "02", title: "Розкажіть про бізнес", text: "Ніша, аудиторія, цілі та ваші соцмережі." },
  { n: "03", title: "Працюйте в чаті", text: "AI пише першим і пропонує план. Ви кажете, що зробити, — він робить." },
];

export default function Landing() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-aurora">
      <div className="pointer-events-none absolute inset-0 bg-grid" />
      <div className="pointer-events-none absolute -left-40 top-40 size-[520px] rounded-full bg-glow-blue/20 blur-[120px] animate-float" />
      <div className="pointer-events-none absolute -right-40 top-10 size-[460px] rounded-full bg-glow-violet/20 blur-[120px] animate-float [animation-delay:-4s]" />

      {/* Nav */}
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Logo />
        <nav className="hidden items-center gap-8 text-sm text-white/60 md:flex">
          <a href="#features" className="hover:text-white">Можливості</a>
          <a href="#how" className="hover:text-white">Як це працює</a>
          <a href="#pricing" className="hover:text-white">Тарифи</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login" className="rounded-xl px-4 py-2 text-sm font-semibold text-white/75 hover:text-white">
            Увійти
          </Link>
          <Link href="/register" className="btn-primary rounded-xl px-4 py-2 text-sm font-semibold text-white">
            Почати безкоштовно
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-24 pt-14 md:pt-24">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mx-auto mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-[13px] text-white/70 backdrop-blur">
            <Sparkles className="size-3.5 text-champagne" />
            AI SMM-менеджер, який працює 24/7
          </div>
          <h1 className="font-display text-4xl font-medium leading-[1.08] tracking-tight md:text-7xl">
            <span className="text-gradient">Ваш маркетинг</span>
            <br />
            <span className="text-white">в одному чаті</span>
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-white/60">
            Стратегія, контент-план, пости, фото й відео для Instagram, Facebook і TikTok. Просто напишіть, що
            потрібно, — {APP_NAME} зробить це у стилі вашого бренду.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="btn-primary group inline-flex h-13 items-center gap-2 rounded-2xl px-8 text-[15px] font-semibold text-white"
            >
              Створити акаунт
              <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </Link>
            <a
              href="#how"
              className="inline-flex h-13 items-center rounded-2xl border border-white/12 bg-white/[0.03] px-8 text-[15px] font-semibold text-white/85 hover:bg-white/[0.06]"
            >
              Як це працює
            </a>
          </div>
        </div>

        {/* Chat preview */}
        <div className="relative mx-auto mt-20 max-w-4xl">
          <div className="absolute -inset-x-10 -inset-y-6 rounded-[40px] bg-gradient-to-b from-glow-blue/25 via-glow-violet/10 to-transparent blur-3xl" />
          <div className="glass ring-gradient relative overflow-hidden rounded-[28px] p-2">
            <div className="flex items-center gap-2 border-b border-white/5 px-4 py-3">
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="ml-3 text-xs text-white/40">Новий чат · Кав&apos;ярня «Зерно»</span>
            </div>
            <div className="space-y-5 p-6 md:p-8">
              <div className="flex gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg btn-primary">
                  <Sparkles className="size-4 text-white" />
                </span>
                <div className="max-w-xl text-[15px] leading-relaxed text-white/85">
                  Привіт! Я вивчив ваш профіль: затишна кав&apos;ярня для студентів і фрилансерів у центрі Львова.
                  Пропоную почати з трьох ідей на тиждень:{" "}
                  <span className="text-white">рубрика «кава дня»</span>,{" "}
                  <span className="text-white">Reels про обсмажування</span> і{" "}
                  <span className="text-white">знижка для тих, хто працює з ноутбуком</span>. З чого почнемо?
                </div>
              </div>
              <div className="flex justify-end">
                <div className="max-w-md rounded-2xl rounded-tr-md bg-gradient-to-br from-ink-600 to-ink-700 px-4 py-3 text-[15px] text-white ring-1 ring-white/10">
                  Зроби пост про нову зимову каву і фото до нього
                </div>
              </div>
              <div className="flex gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg btn-primary">
                  <Sparkles className="size-4 text-white" />
                </span>
                <div className="grid flex-1 gap-3 sm:grid-cols-[180px_1fr]">
                  <div className="aspect-[4/5] rounded-2xl bg-gradient-to-br from-[#3a2a1f] via-[#7a4a2a] to-[#d9a46b] ring-1 ring-white/10" />
                  <div className="glass-soft rounded-2xl p-4 text-sm leading-relaxed text-white/75">
                    <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-champagne">Пост · Instagram</div>
                    Зима прийшла — і принесла з собою пряний латте з апельсином ☕🍊 Тепло, яке хочеться тримати в
                    долонях. Заходь сьогодні до 12:00 — другий напій у подарунок…
                    <div className="mt-2 text-glow-blue/90">#кавальвів #зимовакава #зерно</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 mx-auto max-w-7xl px-6 py-24">
        <div className="mb-14 max-w-2xl">
          <div className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-champagne">Можливості</div>
          <h2 className="font-display text-3xl font-medium tracking-tight text-white md:text-5xl">
            Усе, що робить SMM-агенція. <span className="text-white/45">Без агенції.</span>
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="glass group rounded-3xl p-7 transition hover:-translate-y-0.5 hover:border-white/15">
              <span className="mb-6 grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-glow-blue/25 to-glow-violet/20 ring-1 ring-white/10">
                <Icon className="size-5 text-white" />
              </span>
              <h3 className="mb-2 text-lg font-bold text-white">{title}</h3>
              <p className="text-[15px] leading-relaxed text-white/55">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How */}
      <section id="how" className="relative z-10 mx-auto max-w-7xl px-6 py-24">
        <div className="glass ring-gradient overflow-hidden rounded-[32px] p-8 md:p-14">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <div className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-champagne">Як це працює</div>
              <h2 className="font-display text-3xl font-medium tracking-tight text-white md:text-4xl">
                Три кроки до контенту на місяць вперед
              </h2>
              <p className="mt-5 text-white/55">
                Ніяких складних налаштувань. Інтерфейс — звичайний чат: пишете своїми словами, AI виконує.
              </p>
            </div>
            <div className="grid gap-4">
              {STEPS.map((s) => (
                <div key={s.n} className="glass-soft flex items-center gap-6 rounded-2xl p-6">
                  <span className="font-display text-3xl text-gradient">{s.n}</span>
                  <div>
                    <div className="text-lg font-bold text-white">{s.title}</div>
                    <div className="text-white/55">{s.text}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="relative z-10 mx-auto max-w-7xl px-6 py-24">
        <div className="mb-14 text-center">
          <div className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-champagne">Тарифи</div>
          <h2 className="font-display text-3xl font-medium tracking-tight text-white md:text-5xl">Почніть безкоштовно</h2>
        </div>
        <div className="mx-auto grid max-w-5xl gap-4 md:grid-cols-3">
          {[
            { name: "Start", price: "0", note: "на етапі запуску", items: ["1 бізнес", "Чат з AI-менеджером", "Фото та пости", "Контент-плани"] },
            { name: "Pro", price: "—", note: "скоро", items: ["Усе зі Start", "Відео Kling AI", "Збільшені ліміти", "Пріоритетна генерація"], featured: true },
            { name: "Agency", price: "—", note: "скоро", items: ["Кілька бізнесів", "Командний доступ", "Звіти для клієнтів", "Максимальні ліміти"] },
          ].map((p) => (
            <div
              key={p.name}
              className={`glass rounded-3xl p-8 ${p.featured ? "ring-gradient md:-translate-y-3" : ""}`}
            >
              <div className="flex items-center justify-between">
                <div className="font-display text-lg text-white">{p.name}</div>
                {p.featured && (
                  <span className="rounded-full bg-champagne/15 px-3 py-1 text-xs font-semibold text-champagne">Популярний</span>
                )}
              </div>
              <div className="mt-6 flex items-baseline gap-2">
                <span className="font-display text-4xl text-white">{p.price === "—" ? "Скоро" : `$${p.price}`}</span>
                {p.price !== "—" && <span className="text-sm text-white/40">{p.note}</span>}
              </div>
              <ul className="mt-6 space-y-3 text-[15px] text-white/70">
                {p.items.map((i) => (
                  <li key={i} className="flex items-center gap-2.5">
                    <ShieldCheck className="size-4 text-glow-blue" /> {i}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-24">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-ink-700 via-ink-800 to-ink-900 p-10 text-center ring-1 ring-white/10 md:p-16">
          <div className="pointer-events-none absolute -top-24 left-1/2 size-[420px] -translate-x-1/2 rounded-full bg-glow-violet/30 blur-[100px]" />
          <MessageSquareText className="relative mx-auto mb-6 size-10 text-champagne" />
          <h2 className="relative font-display text-3xl font-medium tracking-tight text-white md:text-5xl">
            Перший контент-план — <span className="text-champagne-gradient">сьогодні</span>
          </h2>
          <Link
            href="/register"
            className="btn-primary relative mt-10 inline-flex h-13 items-center gap-2 rounded-2xl px-8 text-[15px] font-semibold text-white"
          >
            Почати безкоштовно <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-white/40 md:flex-row">
          <Logo />
          <span>© {new Date().getFullYear()} {APP_NAME}. Усі права захищено.</span>
        </div>
      </footer>
    </main>
  );
}
