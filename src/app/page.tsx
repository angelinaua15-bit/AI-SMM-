import Link from "next/link";
import { ArrowUpRight, Check, Play, Sparkles } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Marquee, Reveal } from "@/components/ui/motion";
import { LandingNav } from "@/components/landing/nav";
import { PromptBar } from "@/components/landing/prompt-bar";
import { photo, type PhotoKey } from "@/lib/photos";
import { APP_NAME } from "@/lib/utils";

/* eslint-disable @next/next/no-img-element */

const HERO_COLUMNS: PhotoKey[][] = [
  ["fashionMono", "coffeePour", "serumDropper", "gymWoman"],
  ["creatorTripod", "flowersTable", "chefSauce", "fashionYellow"],
  ["pinkCosmetics", "baristaShop", "fashionSilhouette", "bouquetShelf"],
  ["laptopStudy", "blackBottle", "saucePour", "cityNightWalk"],
  ["fashionRedBlazer", "creamTexture", "barbell", "cafeDesk"],
];

type Showcase = { img: PhotoKey; format: string; ratio: string; prompt: string };

const SHOWCASE_TOP: Showcase[] = [
  { img: "coffeePour", format: "Reels", ratio: "aspect-[9/16]", prompt: "Повільне наливання кави, тепле ранкове світло" },
  { img: "fashionYellow", format: "Пост", ratio: "aspect-[4/5]", prompt: "Весняний образ на тлі неба, кінематографічно" },
  { img: "serumDropper", format: "Stories", ratio: "aspect-[9/16]", prompt: "Сироватка на подіумі, тіні від пальмового листя" },
  { img: "chefSauce", format: "Reels", ratio: "aspect-[9/16]", prompt: "Шеф поливає стейк соусом, крупний план" },
  { img: "flowersTable", format: "Пост", ratio: "aspect-[4/5]", prompt: "Ніжний букет, пастельні тони, м'яке світло" },
  { img: "gymWoman", format: "Карусель", ratio: "aspect-[4/5]", prompt: "Мотиваційна серія для фітнес-студії" },
];
const SHOWCASE_BOTTOM: Showcase[] = [
  { img: "creatorTripod", format: "Reels", ratio: "aspect-[9/16]", prompt: "Бекстейдж зйомки для блогу" },
  { img: "pinkCosmetics", format: "Пост", ratio: "aspect-[4/5]", prompt: "Флетлей косметики в рожевій гамі" },
  { img: "fashionMono", format: "Stories", ratio: "aspect-[9/16]", prompt: "Чорно-біла фешн-історія" },
  { img: "laptopStudy", format: "Пост", ratio: "aspect-[4/5]", prompt: "Старт набору на онлайн-курс" },
  { img: "saucePour", format: "Reels", ratio: "aspect-[9/16]", prompt: "Подача страви дня у slow motion" },
  { img: "bouquetShelf", format: "Карусель", ratio: "aspect-[4/5]", prompt: "Топ-5 букетів тижня" },
];

const PLATFORMS = ["Instagram", "Reels", "Stories", "TikTok", "Facebook", "Telegram", "YouTube Shorts", "LinkedIn"];


function ShowcaseCard({ img, format, ratio, prompt }: Showcase) {
  const moving = format === "Reels" || format === "Stories";
  return (
    <figure className={`group relative mr-4 w-[220px] shrink-0 overflow-hidden rounded-3xl bg-ink-800 md:w-[260px] ${ratio}`}>
      <img src={photo(img)} alt={prompt} loading="lazy" className="absolute inset-0 size-full object-cover transition duration-[1.2s] group-hover:scale-110" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/20" />
      <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
        {moving ? <Play className="size-3 fill-white" /> : <Sparkles className="size-3" />}
        {format}
      </div>
      <figcaption className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/10 p-3 text-[12.5px] leading-snug text-white/90 backdrop-blur-md">
        «{prompt}»
      </figcaption>
    </figure>
  );
}

export default function Landing() {
  return (
    <main className="relative overflow-x-clip bg-ink-950 text-white">
      <LandingNav />

      {/* ───────────── HERO ───────────── */}
      <section className="grain relative flex min-h-[100svh] items-center justify-center overflow-hidden pb-16 pt-28">
        {/* living photo wall */}
        <div className="absolute inset-0 flex justify-center gap-4 opacity-60 [transform:perspective(1400px)_rotateX(12deg)_scale(1.18)]">
          {HERO_COLUMNS.map((col, ci) => (
            <div
              key={ci}
              className={`h-[150vh] w-[44vw] shrink-0 sm:w-[30vw] md:w-[19vw] ${ci > 2 ? "hidden md:block" : ""} ${ci % 2 ? "mt-10" : "-mt-20"}`}
            >
              <Marquee vertical duration={48 + ci * 9} reverse={ci % 2 === 1} pauseOnHover={false}>
                {col.map((k) => (
                  <div key={k} className="mb-4 aspect-[3/4] w-full overflow-hidden rounded-[22px] bg-ink-800">
                    <img src={photo(k)} alt="" className="size-full object-cover" />
                  </div>
                ))}
              </Marquee>
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_62%_58%_at_50%_46%,rgba(4,5,10,0.94)_0%,rgba(4,5,10,0.78)_45%,rgba(4,5,10,0.35)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-ink-950 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink-950 to-transparent" />

        <div className="relative z-10 mx-auto w-full max-w-5xl px-5 text-center">
          <div className="animate-fade-up mx-auto mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] py-1.5 pl-1.5 pr-4 text-[13px] text-white/75 backdrop-blur-md">
            <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-ink-950">Нове</span>
            Відео для Reels з Kling AI
          </div>
          <h1 className="animate-fade-up text-[46px] font-semibold leading-[0.98] tracking-[-0.045em] [animation-delay:80ms] sm:text-7xl md:text-[104px]">
            Контент, який
            <br />
            <span className="font-serif-italic font-normal text-accent">зупиняє скрол</span>
          </h1>
          <p className="animate-fade-up mx-auto mt-7 max-w-xl text-[17px] leading-relaxed text-white/60 [animation-delay:160ms] md:text-lg">
            Ваш особистий AI SMM-менеджер. Пишете, що потрібно, — отримуєте стратегію, пости, фото й відео у
            стилі вашого бренду.
          </p>
          <div className="animate-fade-up mt-10 [animation-delay:240ms]">
            <PromptBar />
          </div>
          <div className="animate-fade-up mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13px] text-white/45 [animation-delay:320ms]">
            {["Без навичок SMM", "Українською та іншими мовами", "Перший план — за 2 хвилини"].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <Check className="size-3.5 text-glow-cyan" /> {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── PLATFORMS ───────────── */}
      <section className="border-y border-white/[0.06] py-7">
        <Marquee duration={36}>
          {PLATFORMS.map((p) => (
            <span key={p} className="mx-8 flex items-center gap-8 text-2xl font-semibold tracking-tight text-white/30 md:text-3xl">
              {p}
              <Sparkles className="size-5 text-white/20" />
            </span>
          ))}
        </Marquee>
      </section>

      {/* ───────────── SHOWCASE ───────────── */}
      <section id="showcase" className="py-28 md:py-36">
        <Reveal className="mx-auto mb-16 max-w-[1400px] px-5 md:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 className="max-w-3xl text-4xl font-semibold leading-[1.02] tracking-[-0.04em] md:text-7xl">
              Один запит —
              <br />
              <span className="font-serif-italic font-normal text-white/80">готова публікація</span>
            </h2>
            <p className="max-w-sm text-white/55 md:text-lg">
              Пости, каруселі, Stories і Reels у правильних форматах. AI пам&apos;ятає ваш бренд, тож кожна
              публікація — у вашому стилі.
            </p>
          </div>
        </Reveal>
        <div className="space-y-4">
          <Marquee duration={60}>
            {SHOWCASE_TOP.map((c) => (
              <ShowcaseCard key={c.prompt} {...c} />
            ))}
          </Marquee>
          <Marquee duration={70} reverse>
            {SHOWCASE_BOTTOM.map((c) => (
              <ShowcaseCard key={c.prompt} {...c} />
            ))}
          </Marquee>
        </div>
      </section>

      {/* ───────────── BENTO ───────────── */}
      <section className="mx-auto max-w-[1400px] px-5 pb-28 md:px-8 md:pb-36">
        <div className="grid gap-4 md:grid-cols-6">
          {/* Video */}
          <Reveal className="md:col-span-4">
            <div className="group relative h-full min-h-[460px] overflow-hidden rounded-[32px] bg-ink-800">
              <img src={photo("chefSauce", 1400)} alt="Відео для Reels" className="absolute inset-0 size-full animate-kenburns object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/10" />
              <div className="absolute left-6 top-6 flex items-center gap-2 rounded-full bg-black/40 px-3 py-1.5 text-xs font-semibold backdrop-blur-md">
                <span className="size-1.5 animate-pulse rounded-full bg-red-500" /> Kling AI · 9:16 · 5 с
              </div>
              <span className="absolute left-1/2 top-[42%] grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/15 ring-1 ring-white/30 backdrop-blur-md transition duration-500 group-hover:scale-110">
                <Play className="ml-1 size-8 fill-white text-white" />
              </span>
              <div className="absolute inset-x-0 bottom-0 p-7 md:p-9">
                <h3 className="text-3xl font-semibold tracking-tight md:text-4xl">
                  Відео для Reels <span className="font-serif-italic font-normal text-white/70">за хвилини</span>
                </h3>
                <p className="mt-3 max-w-md text-white/65">
                  Опишіть сцену або завантажте фото — Kling AI перетворить його на кінематографічне відео.
                </p>
                <div className="mt-6 h-1 overflow-hidden rounded-full bg-white/15">
                  <div className="h-full w-full origin-left animate-progress rounded-full bg-white" />
                </div>
              </div>
            </div>
          </Reveal>

          {/* Photos */}
          <Reveal delay={100} className="md:col-span-2">
            <div className="h-full rounded-[32px] border border-white/[0.07] bg-ink-900 p-6">
              <div className="grid grid-cols-2 gap-2">
                {(["serumDropper", "fashionYellow", "flowersTable", "coffeePour"] as PhotoKey[]).map((k, i) => (
                  <div key={k} className="aspect-square overflow-hidden rounded-2xl bg-ink-800" style={{ animation: `float 7s ease-in-out ${i * 0.6}s infinite` }}>
                    <img src={photo(k, 500)} alt="" loading="lazy" className="size-full object-cover" />
                  </div>
                ))}
              </div>
              <h3 className="mt-6 text-xl font-semibold tracking-tight">Фото у стилі бренду</h3>
              <p className="mt-1.5 text-[15px] text-white/55">Для стрічки, каруселей і Stories — у ваших кольорах.</p>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-6 px-5 py-12 text-sm text-white/40 md:flex-row md:px-8">
        <Logo />
        <div className="flex gap-6">
          <a href="#showcase" className="hover:text-white">Можливості</a>
          <Link href="/login" className="inline-flex items-center gap-1 hover:text-white">
            Увійти <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
        <span>
          © {new Date().getFullYear()} {APP_NAME}
        </span>
      </footer>
    </main>
  );
}
