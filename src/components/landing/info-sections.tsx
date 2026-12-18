import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Brain,
  Building2,
  CalendarDays,
  Check,
  Clapperboard,
  FolderOpen,
  Globe,
  HelpCircle,
  ImageIcon,
  LayoutGrid,
  MessageSquare,
  PenLine,
  Plus,
  Target,
  X,
} from "lucide-react";
import { Reveal } from "@/components/ui/motion";

/* Text-first landing sections: what it does, how it works, who it's for, comparison, FAQ, CTA. */

const FEATURES = [
  {
    icon: Target,
    title: "Стратегія під ваш бізнес",
    text: "AI вивчає нішу, аудиторію, цілі й конкурентів, підбирає тон бренду і рубрики. Пам'ятає це в кожній відповіді.",
  },
  {
    icon: CalendarDays,
    title: "Контент-план і календар",
    text: "План на тиждень чи місяць з датами, форматами й хуками. Одним кліком — у календар зі статусами «Заплановано / Готово / Опубліковано».",
  },
  {
    icon: PenLine,
    title: "Готові пости",
    text: "Підпис із сильним першим реченням, заклик до дії, хештеги, ідея візуалу і найкращий час публікації. Копіюєте — і публікуєте.",
  },
  {
    icon: ImageIcon,
    title: "Фото з вашим продуктом",
    text: "AI бере ваші реальні фото з «Матеріалів» і створює нові сцени для стрічки й Stories, зберігаючи продукт упізнаваним.",
  },
  {
    icon: Clapperboard,
    title: "Відео для Reels і TikTok",
    text: "Кінематографічні відео 9:16 через Kling AI — з опису або оживлення вашого фото. Готові за 1–5 хвилин.",
  },
  {
    icon: Globe,
    title: "Аналіз сторінки й сайту",
    text: "Розбирає ваш сайт, публічний профіль або скріншоти: шапку, сітку, рубрики, хуки, CTA — і дає конкретний план покращень.",
  },
  {
    icon: LayoutGrid,
    title: "Сітка профілю Instagram",
    text: "Візуалізація 9–12 постів у порядку стрічки з вашими фото, щоб профіль виглядав цілісно ще до публікації.",
  },
  {
    icon: Building2,
    title: "Кілька бізнесів і аналітика",
    text: "Скільки завгодно брендів в одному акаунті: окремі чати, матеріали, медіатека, календар і статистика для кожного.",
  },
];

const STEPS = [
  { title: "Реєстрація за 30 секунд", text: "Email і пароль. Без карток і складних налаштувань." },
  {
    title: "Розкажіть про бізнес",
    text: "Ніша, продукт, аудиторія, цілі, тон і ваші соцмережі — 4 короткі кроки. Додайте свої фото й тексти в «Матеріали».",
  },
  {
    title: "AI пише першим",
    text: "Показує, як зрозумів ваш бренд, і пропонує 3 ідеї на тиждень. Якщо чогось бракує — ставить уточнюючі питання з варіантами.",
  },
  {
    title: "Ви кажете — він робить",
    text: "Пости, фото, відео, сітка, план. Ви переглядаєте, додаєте в календар і публікуєте.",
  },
];

const AUDIENCE = [
  { name: "Малий і локальний бізнес", text: "Кав'ярні, салони, студії, магазини — регулярний контент без окремого SMM-ника." },
  { name: "SMM-фрилансери", text: "Ведіть кілька клієнтів в одному акаунті й готуйте план та пости в рази швидше." },
  { name: "Маркетингові агенції", text: "Окремий простір для кожного клієнта: матеріали, чати, календар і аналітика." },
  { name: "Експерти й блогери", text: "Ідеї для Reels, рубрики, тексти у вашому голосі та сітка профілю." },
  { name: "Онлайн-школи й курси", text: "Прогріви перед запуском, пости про набір, Stories з інтерактивами." },
  { name: "E-commerce і бренди", text: "Візуали з реальним товаром, каруселі колекцій, сезонні кампанії." },
];

const COMPARE: { label: string; us: string | boolean; agency: string | boolean; freelance: string | boolean }[] = [
  { label: "Контент-план на тиждень", us: "За хвилину", agency: "Зазвичай кілька днів", freelance: "Зазвичай 1–2 дні" },
  { label: "Доступність", us: "24/7", agency: "У робочий час", freelance: "Залежить від графіка" },
  { label: "Пам'ятає ваш бренд і факти", us: true, agency: true, freelance: true },
  { label: "Фото й відео в тому ж місці", us: true, agency: "Окремий підрядник", freelance: "Рідко" },
  { label: "Кілька бізнесів в одному акаунті", us: true, agency: true, freelance: false },
  { label: "Правки без очікування", us: true, agency: false, freelance: false },
];

const FAQ = [
  {
    q: "Мені потрібно розумітися на SMM?",
    a: "Ні. Ви пишете звичайними словами, що потрібно, — AI сам складає стратегію, план, тексти, фото й відео. Якщо задача неоднозначна, він поставить 1–3 уточнюючі питання з готовими варіантами відповіді.",
  },
  {
    q: "Для яких соцмереж підходить контент?",
    a: "Instagram (пости, каруселі, Stories, Reels), Facebook, TikTok, Telegram, YouTube Shorts і LinkedIn. Формати й пропорції підбираються під кожну платформу.",
  },
  {
    q: "Чи може AI використовувати мої фото й тексти?",
    a: "Так. Завантажте їх у «Матеріали»: AI сам опише кожне фото і візьме найдоречніше для поста чи сітки, а факти — ціни, послуги, кейси — братиме з ваших текстів замість вигадування.",
  },
  {
    q: "Як створюються фото й відео?",
    a: "Фото — моделлю OpenAI GPT Image, з нуля або на основі ваших реальних фото. Відео — через Kling AI, з тексту або оживленням фото. Відео зазвичай готове за 1–5 хвилин.",
  },
  {
    q: "Платформа публікує пости автоматично?",
    a: "Поки що ні: ви завантажуєте готові фото й відео та копіюєте текст у соцмережі в один клік, а в календарі позначаєте, що вже вийшло. Автопублікацію в Instagram і Facebook додаємо наступним кроком.",
  },
  {
    q: "Кому належить створений контент і чи захищені мої дані?",
    a: "Контент належить вам і зберігається у вашій медіатеці. Дані кожного бізнесу ізольовані, доступ має лише власник акаунта, а ключі сервісів зберігаються тільки на сервері.",
  },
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
        title="Усе, що робить SMM-менеджер,"
        accent="в одному чаті"
        sub="Від стратегії до готових постів, фото й відео. AI знає ваш бізнес, використовує ваші матеріали і не вигадує фактів."
      />
      <div className="grid gap-px overflow-hidden rounded-[28px] border border-white/[0.07] bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={(i % 4) * 80} className="bg-ink-950">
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
      <SectionTitle eyebrow="Як це працює" title="Від реєстрації до першого поста —" accent="за 5 хвилин" />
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
      <Reveal delay={200}>
        <div className="mt-4 flex flex-col gap-5 rounded-[28px] border border-white/[0.07] bg-white/[0.02] p-6 md:flex-row md:items-center md:p-8">
          <div className="flex -space-x-2">
            {[MessageSquare, FolderOpen, Brain, BarChart3].map((Icon, i) => (
              <span key={i} className="grid size-11 place-items-center rounded-full bg-ink-800 ring-2 ring-ink-950">
                <Icon className="size-[18px] text-white/80" />
              </span>
            ))}
          </div>
          <p className="flex-1 text-[15px] leading-relaxed text-white/60">
            Під рукою завжди: <b className="text-white">чати</b> для кожного бізнесу,{" "}
            <b className="text-white">«Матеріали»</b> з вашими фото й текстами, режим{" "}
            <b className="text-white">«Думати довше»</b> для глибокого аналізу і{" "}
            <b className="text-white">аналітика</b> по кожному бренду.
          </p>
        </div>
      </Reveal>
    </section>
  );
}

export function AudienceSection() {
  return (
    <section id="who" className="mx-auto max-w-[1400px] px-5 pb-28 md:px-8 md:pb-36">
      <SectionTitle eyebrow="Для кого" title="Створено для тих, кому потрібен" accent="контент щодня" />
      <div className="grid gap-x-10 gap-y-2 md:grid-cols-2">
        {AUDIENCE.map((a, i) => (
          <Reveal key={a.name} delay={(i % 2) * 100}>
            <div className="flex gap-5 border-t border-white/[0.08] py-6">
              <span className="font-serif-italic w-8 shrink-0 text-2xl text-white/25">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="text-xl font-semibold tracking-tight text-white">{a.name}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-white/55">{a.text}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Cell({ v, strong }: { v: string | boolean; strong?: boolean }) {
  if (v === true) return <Check className={strong ? "size-5 text-white" : "size-5 text-white/50"} />;
  if (v === false) return <X className="size-5 text-white/20" />;
  return <span className={strong ? "font-semibold text-white" : "text-white/50"}>{v}</span>;
}

export function CompareSection() {
  return (
    <section className="mx-auto max-w-[1400px] px-5 pb-28 md:px-8 md:pb-36">
      <SectionTitle eyebrow="Порівняння" title="Замість агенції чи фрилансера —" accent="або разом з ними" />
      <Reveal>
        <div className="overflow-x-auto rounded-[28px] border border-white/[0.07]">
          <table className="w-full min-w-[640px] text-left text-[15px]">
            <thead>
              <tr className="border-b border-white/[0.07]">
                <th className="px-6 py-5 font-medium text-white/40" />
                <th className="bg-white/[0.04] px-6 py-5 font-semibold text-white">AI SMM Studio</th>
                <th className="px-6 py-5 font-medium text-white/50">SMM-агенція</th>
                <th className="px-6 py-5 font-medium text-white/50">Фрилансер</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map((r) => (
                <tr key={r.label} className="border-b border-white/[0.05] last:border-0">
                  <td className="px-6 py-4 text-white/75">{r.label}</td>
                  <td className="bg-white/[0.04] px-6 py-4">
                    <Cell v={r.us} strong />
                  </td>
                  <td className="px-6 py-4">
                    <Cell v={r.agency} />
                  </td>
                  <td className="px-6 py-4">
                    <Cell v={r.freelance} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-white/35">
          Порівняння типових сценаріїв роботи. Агенції й фрилансери можуть використовувати AI SMM Studio як свій робочий інструмент.
        </p>
      </Reveal>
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
            Зареєструйтеся, розкажіть про бізнес — і AI-менеджер напише вам першим з ідеями на тиждень.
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
